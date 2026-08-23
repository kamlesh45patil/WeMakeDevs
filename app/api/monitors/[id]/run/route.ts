import { NextResponse } from 'next/server';
import { getMonitorById, updateMonitor, getSnapshots, createSnapshot, createEvent } from '@/lib/db';
import { triggerScraperRun, healScraperStudio } from '@/lib/brightdata';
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

    let simulateAction: string | null = null;
    try {
      const body = await request.json();
      simulateAction = body.simulate_action || null;
    } catch {}

    // Mark status as scraping
    await updateMonitor(params.id, { status: 'scraping', last_run: new Date().toISOString() });

    // Fetch previous latest snapshot
    const previousSnapshots = await getSnapshots(params.id, 1);
    const previousSnapshot = previousSnapshots[0] || null;

    // 1. Run live scraper extraction
    const scrape = await triggerScraperRun(monitor.collector_id, monitor.url, monitor.fields);
    
    // Apply simulation mutation if requested by user for interactive demo
    if (simulateAction === 'price_drop') {
      // Modify price field to simulate a real-world price drop
      monitor.fields.forEach(field => {
        const f = field.toLowerCase();
        if (f.includes('price') || f.includes('cost') || f.includes('rate')) {
          const currentVal = String(scrape.data[field] || '$29.99');
          if (currentVal.includes('$')) {
            const num = parseFloat(currentVal.replace(/[^0-9.]/g, ''));
            const newPrice = Math.max(5, Math.round((num * 0.7) * 100) / 100);
            scrape.data[field] = `$${newPrice.toFixed(2)}`;
          } else {
            scrape.data[field] = `${currentVal} (Discounted -30%)`;
          }
        }
      });
    } else if (simulateAction === 'break_selector') {
      // Set price or stock field to null to simulate DOM breakage
      const targetField = monitor.fields.find(f => f.toLowerCase().includes('price') || f.toLowerCase().includes('cost')) || monitor.fields[0];
      if (targetField) {
        scrape.data[targetField] = null;
      }
    }

    // Save current snapshot
    const currentSnapshot = await createSnapshot({
      monitor_id: monitor.id,
      raw_json: scrape.data,
      execution_time_ms: scrape.executionTimeMs
    });

    // 2. Run Diff Engine
    const diff = compareSnapshots(
      previousSnapshot ? previousSnapshot.raw_json : null,
      scrape.data,
      monitor.fields
    );

    let eventResult = null;
    let finalStatus: typeof monitor.status = 'healthy';
    let autoHealTriggered = false;
    let healDetails = null;

    if (diff.classifiedType === 'structural_break') {
      // 3. STRUCTURAL BREAK DETECTED -> Log Break Event
      finalStatus = 'broken';
      const breakSummary = await generateAiSummary(
        'structural_break',
        diff.diffJson,
        monitor.name,
        monitor.url
      );

      const breakEvent = await createEvent({
        monitor_id: monitor.id,
        type: 'structural_break',
        summary_text: breakSummary,
        diff_json: diff.diffJson
      });

      // Update monitor to broken
      await updateMonitor(monitor.id, { status: 'broken' });

      // 4. AUTO-HEAL PROTOCOL: Automatically initiate Scraper Studio Heal
      autoHealTriggered = true;
      const healRes = await healScraperStudio(
        monitor.collector_id,
        monitor.url,
        diff.brokenFields,
        monitor.fields
      );

      if (healRes.success) {
        // Save healed snapshot
        const healedSnapshot = await createSnapshot({
          monitor_id: monitor.id,
          raw_json: healRes.healedData,
          execution_time_ms: healRes.healDurationMs
        });

        // Run healed diff
        const healedDiff = compareSnapshots(
          scrape.data,
          healRes.healedData,
          monitor.fields,
          true
        );

        healedDiff.diffJson.metadata = {
          collectorId: monitor.collector_id,
          healDurationMs: healRes.healDurationMs,
          repairedSelectors: healRes.repairedSelectors
        };

        const healedSummary = await generateAiSummary(
          'healed',
          healedDiff.diffJson,
          monitor.name,
          monitor.url
        );

        eventResult = await createEvent({
          monitor_id: monitor.id,
          type: 'healed',
          summary_text: healedSummary,
          diff_json: healedDiff.diffJson
        });

        finalStatus = 'healed';
        healDetails = {
          breakEvent,
          healedEvent: eventResult,
          healedSnapshot,
          repairedSelectors: healRes.repairedSelectors
        };

        await updateMonitor(monitor.id, { status: 'healed' });
      }
    } else if (diff.classifiedType === 'value_change') {
      // VALUE CHANGE DETECTED -> Log Value Change Event
      finalStatus = 'healthy';
      const summary = await generateAiSummary(
        'value_change',
        diff.diffJson,
        monitor.name,
        monitor.url
      );

      eventResult = await createEvent({
        monitor_id: monitor.id,
        type: 'value_change',
        summary_text: summary,
        diff_json: diff.diffJson
      });

      await updateMonitor(monitor.id, { status: 'healthy' });
    } else {
      // No change
      finalStatus = monitor.status === 'broken' ? 'broken' : 'healthy';
      await updateMonitor(monitor.id, { status: finalStatus });
    }

    return NextResponse.json({
      success: true,
      diffClassification: diff.classifiedType,
      snapshot: currentSnapshot,
      event: eventResult,
      status: finalStatus,
      autoHealTriggered,
      healDetails
    });
  } catch (err: any) {
    console.error('Error running monitor scrape:', err);
    return NextResponse.json({ error: err.message || 'Scrape execution failed' }, { status: 500 });
  }
}
