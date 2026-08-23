import React, { useState } from 'react';
import Link from 'next/link';
import { MonitorEvent } from '@/lib/types';
import { StatusBadge } from './StatusBadge';
import { JsonDiffViewer } from './JsonDiffViewer';
import { Sparkles, ChevronDown, ChevronUp, Clock, ExternalLink, ShieldAlert, Cpu } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

interface EventCardProps {
  event: MonitorEvent;
  monitorId: string;
  defaultExpanded?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  monitorId,
  defaultExpanded = false
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const formattedDate = format(new Date(event.created_at), 'MMM d, yyyy • HH:mm:ss');
  const relativeDate = formatDistanceToNow(new Date(event.created_at), { addSuffix: true });

  const isHeal = event.type === 'healed';
  const isBreak = event.type === 'structural_break';

  return (
    <div
      className={`rounded-xl border transition-all ${
        isBreak
          ? 'bg-rose-950/20 border-rose-500/40 hover:border-rose-500/60'
          : isHeal
          ? 'bg-amber-950/20 border-amber-500/40 hover:border-amber-500/60'
          : 'bg-[#0d1117]/80 border-slate-800/80 hover:border-slate-700'
      }`}
    >
      {/* Header */}
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <StatusBadge status={event.type} size="sm" />
            <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              {relativeDate}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-500 hidden sm:inline font-mono">
              {formattedDate}
            </span>
            <Link
              href={`/monitors/${monitorId}/events/${event.id}`}
              className="text-xs text-slate-400 hover:text-emerald-300 flex items-center gap-1 px-2 py-1 rounded bg-slate-900/60 border border-slate-800"
              title="Open full incident report"
            >
              <span>Inspect</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* AI Incident Explanation Box */}
        {event.summary_text && (
          <div
            className={`p-3.5 rounded-xl border mb-3 flex items-start gap-3 ${
              isHeal
                ? 'bg-amber-950/30 border-amber-500/30 text-amber-200'
                : isBreak
                ? 'bg-rose-950/30 border-rose-500/30 text-rose-200'
                : 'bg-slate-900/90 border-slate-800 text-slate-200'
            }`}
          >
            <div className="w-6 h-6 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                  Claude AI Incident Report
                </span>
                {isHeal && (
                  <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-mono">
                    Scraper Studio Auto-Repair
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-300">
                {event.summary_text}
              </p>
            </div>
          </div>
        )}

        {/* Toggle Details button */}
        {event.diff_json && (
          <div className="flex items-center justify-between pt-1">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
            >
              {isExpanded ? (
                <>
                  <span>Hide Structural Diff</span>
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>View Structural Diff & Selectors</span>
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>

            {event.diff_json.brokenFields && event.diff_json.brokenFields.length > 0 && (
              <span className="text-xs text-rose-400 font-mono">
                {event.diff_json.brokenFields.length} field(s) affected
              </span>
            )}
          </div>
        )}
      </div>

      {/* Expanded Diff Viewer */}
      {isExpanded && event.diff_json && (
        <div className="px-4 pb-4 sm:px-5 sm:pb-5 pt-1 border-t border-slate-800/80">
          <JsonDiffViewer diff={event.diff_json} />
        </div>
      )}
    </div>
  );
};
