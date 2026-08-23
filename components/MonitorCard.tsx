import React, { useState } from 'react';
import Link from 'next/link';
import { Monitor } from '@/lib/types';
import { StatusBadge } from './StatusBadge';
import { Play, Sparkles, Clock, Globe, ArrowUpRight, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface MonitorCardProps {
  monitor: Monitor;
  onRefresh?: () => void;
}

export const MonitorCard: React.FC<MonitorCardProps> = ({ monitor, onRefresh }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isHealing, setIsHealing] = useState(false);
  const [lastActionResult, setLastActionResult] = useState<string | null>(null);

  const handleTriggerRun = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      setIsRunning(true);
      setLastActionResult(null);
      const res = await fetch(`/api/monitors/${monitor.id}/run`, { method: 'POST' });
      const data = await res.json();
      if (data.autoHealTriggered) {
        setLastActionResult('⚡ Structural break detected & auto-healed!');
      } else if (data.diffClassification === 'value_change') {
        setLastActionResult('📊 Tracked values updated');
      } else {
        setLastActionResult('✅ Healthy run completed');
      }
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsRunning(false);
    }
  };

  const handleForceHeal = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      setIsHealing(true);
      setLastActionResult(null);
      const res = await fetch(`/api/monitors/${monitor.id}/heal`, { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setLastActionResult(`✨ Repaired in ${(data.healDurationMs / 1000).toFixed(1)}s`);
      }
      if (onRefresh) onRefresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsHealing(false);
    }
  };

  const timeAgo = monitor.last_run 
    ? formatDistanceToNow(new Date(monitor.last_run), { addSuffix: true })
    : 'Never run';

  return (
    <div className="rounded-xl bg-[#0d1117]/90 border border-slate-800/80 hover:border-emerald-500/40 p-5 transition-all flex flex-col justify-between group relative overflow-hidden shadow-lg shadow-black/40">
      {/* Top Accent line based on status */}
      <div 
        className={`absolute top-0 left-0 right-0 h-[2px] transition-colors ${
          monitor.status === 'healthy' 
            ? 'bg-gradient-to-r from-emerald-500 to-teal-500' 
            : monitor.status === 'healed'
            ? 'bg-gradient-to-r from-amber-500 to-orange-500'
            : monitor.status === 'broken'
            ? 'bg-gradient-to-r from-rose-500 to-red-600 animate-pulse'
            : 'bg-gradient-to-r from-cyan-500 to-blue-500'
        }`} 
      />

      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h3 className="font-semibold text-white group-hover:text-emerald-300 transition-colors line-clamp-1 text-base">
              {monitor.name}
            </h3>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
              <Globe className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="truncate max-w-[200px]">{monitor.url}</span>
            </div>
          </div>
          <StatusBadge status={monitor.status} size="sm" />
        </div>

        {/* Collector info and schedule */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 my-3">
          <span className="font-mono bg-slate-900/90 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
            {monitor.collector_id}
          </span>
          <span className="flex items-center gap-1 bg-slate-900/60 px-2 py-0.5 rounded border border-slate-800/80">
            <Clock className="w-3 h-3 text-slate-400" />
            Every {monitor.schedule_hours}h
          </span>
          <span className="text-slate-500 text-[11px]">
            Run {timeAgo}
          </span>
        </div>

        {/* Tracked fields tags */}
        <div className="my-3">
          <p className="text-[11px] font-medium text-slate-400 mb-1.5">Tracked Schema Fields:</p>
          <div className="flex flex-wrap gap-1.5">
            {monitor.fields.slice(0, 4).map((f) => (
              <span
                key={f}
                className="px-2 py-0.5 text-[11px] rounded-md bg-slate-900/90 text-emerald-300/90 border border-slate-800"
              >
                {f}
              </span>
            ))}
            {monitor.fields.length > 4 && (
              <span className="px-1.5 py-0.5 text-[10px] rounded-md bg-slate-800 text-slate-400">
                +{monitor.fields.length - 4} more
              </span>
            )}
          </div>
        </div>

        {/* Flash action message */}
        {lastActionResult && (
          <div className="mb-3 p-2 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5 animate-fadeIn">
            <span>{lastActionResult}</span>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleTriggerRun}
            disabled={isRunning || isHealing}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors disabled:opacity-50"
            title="Trigger scrape run now"
          >
            {isRunning ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-400" />
            )}
            <span>{isRunning ? 'Scraping...' : 'Run'}</span>
          </button>

          <button
            onClick={handleForceHeal}
            disabled={isRunning || isHealing}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-950/50 hover:bg-amber-900/60 border border-amber-500/30 text-amber-300 text-xs font-medium transition-colors disabled:opacity-50"
            title="Force self-heal on Scraper Studio"
          >
            {isHealing ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>{isHealing ? 'Healing...' : 'Heal'}</span>
          </button>
        </div>

        <Link
          href={`/monitors/${monitor.id}`}
          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-emerald-300 font-medium transition-colors py-1 px-2 rounded-lg hover:bg-slate-800/40"
        >
          <span>Timeline</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
