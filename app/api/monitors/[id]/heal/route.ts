import { NextResponse } from 'next/server';
import { getMonitorById, updateMonitor, getSnapshots, createSnapshot, createEvent } from '@/lib/db';
import { healScraperStudio } from '@/lib/brightdata';
import { compareSnapshots } from '@/lib/diff-engine';
import { generateAiSummary } from '@/lib/ai-summarizer';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const monitor = await getMonitorById(params.id);
    if (!monitor) {
      return NextResponse.json({ error: 'Monitor not found' }, { status: 404 });
    }

    const previousSnapshots = await getSnapshots(params.id, 1);
    const previousData = previousSnapshots[0] ? previousSnapshots[0].raw_json : {};

    // 1. Trigger Scraper Studio Self-Healing
    const healRes = await healScraperStudio(
      monitor.collector_id,
      monitor.url,
      ['price', 'stock', 'title'],
      monitor.fields
    );

    if (!healRes.success) {
      return NextResponse.json({ error: 'Heal process failed' }, { status: 500 });
    }

    // 2. Save healed snapshot
    const snapshot = await createSnapshot({
      monitor_id: monitor.id,
      raw_json: healRes.healedData,
      execution_time_ms: healRes.healDurationMs
    });

    // 3. Compare with previous and construct healed diff
    const diff = compareSnapshots(
      previousData,
      healRes.healedData,
      monitor.fields,
      true
    );

    diff.diffJson.metadata = {
      collectorId: monitor.collector_id,
      healDurationMs: healRes.healDurationMs,
      repairedSelectors: healRes.repairedSelectors
    };

    // 4. Generate Claude AI Explanation
    const summary = await generateAiSummary(
      'healed',
      diff.diffJson,
      monitor.name,
      monitor.url
    );

    // 5. Store healed event
    const event = await createEvent({
      monitor_id: monitor.id,
      type: 'healed',
      summary_text: summary,
      diff_json: diff.diffJson
    });

    // Update status
    const updatedMonitor = await updateMonitor(monitor.id, {
      status: 'healed',
      last_run: new Date().toISOString()
    });

    return NextResponse.json({
      success: true,
      message: 'Scraper healed successfully',
      event,
      snapshot,
      monitor: updatedMonitor,
      repairedSelectors: healRes.repairedSelectors,
      healDurationMs: healRes.healDurationMs
    });
  } catch (err: any) {
    console.error('Error during scraper heal:', err);
    return NextResponse.json({ error: err.message || 'Heal failed' }, { status: 500 });
  }
}
