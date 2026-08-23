import { NextResponse } from 'next/server';
import { getMonitors, createMonitor, createSnapshot, createEvent } from '@/lib/db';
import { createScraperCollector, triggerScraperRun } from '@/lib/brightdata';
import { generateAiSummary } from '@/lib/ai-summarizer';

export async function GET() {
  try {
    const monitors = await getMonitors();
    return NextResponse.json({ monitors });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to fetch monitors' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, url, fields, schedule_hours = 6, target_type = 'ecommerce' } = body;

    if (!name || !url || !fields || !Array.isArray(fields) || fields.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: name, url, and a non-empty fields array are required.' },
        { status: 400 }
      );
    }

    // 1. Create Collector in Bright Data Scraper Studio
    const collector = await createScraperCollector(name, url, fields);

    // 2. Save Monitor in database
    const monitor = await createMonitor({
      name,
      url,
      fields,
      collector_id: collector.collector_id,
      schedule_hours: Number(schedule_hours),
      status: 'healthy',
      target_type
    });

    // 3. Trigger initial baseline scrape run
    const scrape = await triggerScraperRun(monitor.collector_id, monitor.url, monitor.fields);
    const snapshot = await createSnapshot({
      monitor_id: monitor.id,
      raw_json: scrape.data,
      execution_time_ms: scrape.executionTimeMs
    });

    // 4. Record baseline initialization event
    const summary = await generateAiSummary('initial_run', {
      classifiedType: 'initial_run',
      currentSnapshot: scrape.data
    }, monitor.name, monitor.url);

    await createEvent({
      monitor_id: monitor.id,
      type: 'initial_run',
      summary_text: summary,
      diff_json: {
        classifiedType: 'initial_run',
        currentSnapshot: scrape.data,
        metadata: { collectorId: monitor.collector_id }
      }
    });

    return NextResponse.json({
      monitor,
      initialSnapshot: snapshot,
      isSimulated: collector.isSimulated
    }, { status: 201 });
  } catch (err: any) {
    console.error('Error creating monitor:', err);
    return NextResponse.json({ error: err.message || 'Failed to create monitor' }, { status: 500 });
  }
}
