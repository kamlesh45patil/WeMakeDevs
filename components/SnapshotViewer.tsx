import React, { useState } from 'react';
import { Snapshot } from '@/lib/types';
import { Database, Clock, Copy, Check, Code, Eye } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

interface SnapshotViewerProps {
  snapshot: Snapshot | null;
}

export const SnapshotViewer: React.FC<SnapshotViewerProps> = ({ snapshot }) => {
  const [viewMode, setViewMode] = useState<'grid' | 'raw'>('grid');
  const [copied, setCopied] = useState(false);

  if (!snapshot) {
    return (
      <div className="p-8 rounded-2xl bg-[#0d1117]/60 border border-slate-800 text-center text-xs text-slate-500">
        No snapshot recorded yet. Trigger a scrape run to capture baseline data.
      </div>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(snapshot.raw_json, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const entries = Object.entries(snapshot.raw_json || {});
  const formattedTime = format(new Date(snapshot.captured_at), 'MMM d, yyyy • HH:mm:ss');
  const timeAgo = formatDistanceToNow(new Date(snapshot.captured_at), { addSuffix: true });

  return (
    <div className="rounded-2xl bg-[#0d1117]/90 border border-slate-800/90 overflow-hidden shadow-xl">
      {/* Header */}
      <div className="p-4 bg-slate-900/80 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-emerald-400" />
          <h4 className="text-sm font-semibold text-white">Latest Extracted Snapshot</h4>
          <span className="text-[11px] text-slate-400 font-mono">
            ({entries.length} fields)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {snapshot.execution_time_ms && (
            <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-emerald-300 font-mono border border-slate-700">
              ⚡ {snapshot.execution_time_ms}ms
            </span>
          )}

          <div className="flex items-center bg-slate-800/90 rounded-lg p-0.5 border border-slate-700">
            <button
              onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                viewMode === 'grid' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Inspector</span>
            </button>
            <button
              onClick={() => setViewMode('raw')}
              className={`px-2.5 py-1 rounded text-xs font-medium flex items-center gap-1 transition-colors ${
                viewMode === 'raw' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Code className="w-3 h-3" />
              <span>JSON</span>
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 transition-colors"
            title="Copy snapshot JSON"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'grid' ? (
        <div className="p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {entries.map(([key, val]) => {
            const isNull = val === null || val === undefined || val === '';
            return (
              <div
                key={key}
                className={`p-3 rounded-xl border text-xs transition-all ${
                  isNull
                    ? 'bg-rose-950/20 border-rose-500/40 text-rose-300'
                    : 'bg-slate-900/60 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono font-medium text-slate-400 text-[11px]">
                    {key}
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded uppercase font-semibold ${
                      isNull ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {isNull ? 'Missing' : 'Valid'}
                  </span>
                </div>
                <div className="font-mono text-sm font-semibold text-white break-words mt-1">
                  {isNull ? (
                    <span className="text-rose-400 italic">null</span>
                  ) : typeof val === 'object' ? (
                    JSON.stringify(val)
                  ) : (
                    String(val)
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-4 bg-black/60 font-mono text-xs text-emerald-300 overflow-auto max-h-96">
          <pre>{JSON.stringify(snapshot.raw_json, null, 2)}</pre>
        </div>
      )}

      {/* Footer */}
      <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3 text-slate-500" />
          Captured {timeAgo} ({formattedTime})
        </span>
        <span className="font-mono">ID: {snapshot.id}</span>
      </div>
    </div>
  );
};
