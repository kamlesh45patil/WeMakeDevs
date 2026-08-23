import { NextResponse } from 'next/server';
import { getMonitors, updateMonitor, getSnapshots, createSnapshot, createEvent } from '@/lib/db';
import { triggerScraperRun, healScraperStudio } from '@/lib/brightdata';
import { compareSnapshots } from '@/lib/diff-engine';
import { generateAiSummary } from '@/lib/ai-summarizer';

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      // If CRON_SECRET is set, ensure valid authorization header
      return NextResponse.json({ error: 'Unauthorized cron request' }, { status: 401 });
    }

    const monitors = await getMonitors();
    const results = [];

    for (const monitor of monitors) {
      try {
        const previousSnapshots = await getSnapshots(monitor.id, 1);
        const previousSnapshot = previousSnapshots[0] || null;

        const scrape = await triggerScraperRun(monitor.collector_id, monitor.url, monitor.fields);
        const currentSnapshot = await createSnapshot({
          monitor_id: monitor.id,
          raw_json: scrape.data,
          execution_time_ms: scrape.executionTimeMs
        });

        const diff = compareSnapshots(
          previousSnapshot ? previousSnapshot.raw_json : null,
          scrape.data,
          monitor.fields
        );

        let finalStatus = monitor.status;
        let eventCreated = null;

        if (diff.classifiedType === 'structural_break') {
          // Break detected -> Auto-heal
          const breakSummary = await generateAiSummary(
            'structural_break',
            diff.diffJson,
            monitor.name,
            monitor.url
          );
          await createEvent({
            monitor_id: monitor.id,
            type: 'structural_break',
            summary_text: breakSummary,
            diff_json: diff.diffJson
          });

          // Heal
          const healRes = await healScraperStudio(
            monitor.collector_id,
            monitor.url,
            diff.brokenFields,
            monitor.fields
          );

          if (healRes.success) {
            await createSnapshot({
              monitor_id: monitor.id,
              raw_json: healRes.healedData,
              execution_time_ms: healRes.healDurationMs
            });

            const healedDiff = compareSnapshots(
              scrape.data,
              healRes.healedData,
              monitor.fields,
              true
            );

            const healedSummary = await generateAiSummary(
              'healed',
              healedDiff.diffJson,
              monitor.name,
              monitor.url
            );

            eventCreated = await createEvent({
              monitor_id: monitor.id,
              type: 'healed',
              summary_text: healedSummary,
              diff_json: healedDiff.diffJson
            });

            finalStatus = 'healed';
          } else {
            finalStatus = 'broken';
          }
        } else if (diff.classifiedType === 'value_change') {
          const summary = await generateAiSummary(
            'value_change',
            diff.diffJson,
            monitor.name,
            monitor.url
          );
          eventCreated = await createEvent({
            monitor_id: monitor.id,
            type: 'value_change',
            summary_text: summary,
            diff_json: diff.diffJson
          });
          finalStatus = 'healthy';
        }

        await updateMonitor(monitor.id, {
          status: finalStatus,
          last_run: new Date().toISOString()
        });

        results.push({
          id: monitor.id,
          name: monitor.name,
          status: finalStatus,
          diffClassification: diff.classifiedType,
          eventLogged: Boolean(eventCreated)
        });
      } catch (monErr: any) {
        console.error(`Error processing monitor ${monitor.id}:`, monErr);
        results.push({ id: monitor.id, error: monErr.message });
      }
    }

    return NextResponse.json({
      success: true,
      processedCount: monitors.length,
      timestamp: new Date().toISOString(),
      results
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Cron execution failed' }, { status: 500 });
  }
}
