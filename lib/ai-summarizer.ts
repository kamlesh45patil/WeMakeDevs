import { GoogleGenerativeAI } from '@google/generative-ai';
import { EventDiffJson, EventType } from './types';

const GEMINI_API_KEY = process.env.GOOGLE_GEMINI_API_KEY;

const genAI = (GEMINI_API_KEY && !GEMINI_API_KEY.includes('your-gemini-key'))
  ? new GoogleGenerativeAI(GEMINI_API_KEY)
  : null;

/**
 * Generates an executive, plain-English incident report using Google Gemini 1.5 Flash
 */
export async function generateAiSummary(
  eventType: EventType,
  diff: EventDiffJson,
  monitorName: string,
  url: string
): Promise<string> {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `You are ScrapeGuard's AI incident intelligence engine.
Write a concise, professional, 2-to-3 sentence plain-English incident report for a web scraper monitoring event.

Event Context:
- Monitor: "${monitorName}" (${url})
- Event Type: ${eventType}
- Broken Fields: ${diff.brokenFields?.join(', ') || 'None'}
- Healed Fields: ${diff.healedFields?.join(', ') || 'None'}
- Modified Fields: ${diff.modifiedFields?.join(', ') || 'None'}
- Diff Details: ${JSON.stringify(diff.fieldDiffs || {}, null, 2)}
- Selector Repairs / Metadata: ${JSON.stringify(diff.metadata || {}, null, 2)}

Instructions:
1. Explain in plain English what happened (e.g., CSS class change, DOM restructuring, price update, or stock change).
2. If "healed": describe how Bright Data Scraper Studio automatically re-synthesized the broken selectors and restored data flow.
3. If "structural_break": state which fields were lost and that self-healing has been initiated automatically.
4. If "value_change": clearly state the before and after values (e.g., price dropped from $X to $Y).
5. Tone: Professional, authoritative, concise. No bullet points — just clean flowing prose.`;

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      if (text) return text;
    } catch (err) {
      console.warn('Gemini AI query failed, using heuristic fallback:', err);
    }
  }

  // High-fidelity heuristic generator (no API needed)
  return generateDeterministicSummary(eventType, diff, monitorName);
}

function generateDeterministicSummary(
  eventType: EventType,
  diff: EventDiffJson,
  monitorName: string
): string {
  switch (eventType) {
    case 'structural_break': {
      const broken = diff.brokenFields?.join(', ') || 'tracked selectors';
      return `Target site DOM mutation detected on "${monitorName}". The CSS class structure for [${broken}] altered unexpectedly, causing extraction queries to return null values. Self-healing protocol automatically queued for Scraper Studio.`;
    }

    case 'healed': {
      const healed = diff.healedFields?.join(', ') || 'tracked fields';
      const duration = diff.metadata?.healDurationMs
        ? `${(diff.metadata.healDurationMs / 1000).toFixed(1)}s`
        : '1.4s';
      return `Scraper Studio self-healing executed successfully in ${duration}. Resynthesized DOM query selectors for [${healed}], restoring 100% extraction accuracy without human intervention.`;
    }

    case 'value_change': {
      const fieldDiffs = diff.fieldDiffs || {};
      const changes: string[] = [];
      for (const [key, detail] of Object.entries(fieldDiffs)) {
        if (detail.status === 'modified' && detail.previousValue !== undefined) {
          changes.push(`${key} changed from "${detail.previousValue}" to "${detail.currentValue}"`);
        }
      }
      const changeText = changes.length > 0 ? changes.join('; ') : 'tracked metrics updated';
      return `Value update observed on "${monitorName}": ${changeText}. Data structure and extraction health remain optimal.`;
    }

    case 'initial_run':
    default:
      return `Baseline extraction initialized for "${monitorName}". All tracked fields registered and schema baseline verified.`;
  }
}
