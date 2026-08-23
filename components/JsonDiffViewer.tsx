import React, { useState } from 'react';
import { EventDiffJson, DiffDetail } from '@/lib/types';
import { ArrowRight, CheckCircle2, AlertOctagon, Code, Sparkles, RefreshCw } from 'lucide-react';

interface JsonDiffViewerProps {
  diff: EventDiffJson;
}

export const JsonDiffViewer: React.FC<JsonDiffViewerProps> = ({ diff }) => {
  const [activeTab, setActiveTab] = useState<'visual' | 'raw' | 'selectors'>('visual');

  const fieldDiffs = diff.fieldDiffs || {};
  const entries = Object.entries(fieldDiffs);
  const repairedSelectors = diff.metadata?.repairedSelectors || {};
  const hasRepairedSelectors = Object.keys(repairedSelectors).length > 0;

  return (
    <div className="rounded-xl bg-[#090d16] border border-slate-800/90 overflow-hidden">
      {/* Sub-tabs */}
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900/90 border-b border-slate-800 text-xs">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setActiveTab('visual')}
            className={`px-3 py-1 rounded-md font-medium transition-colors ${
              activeTab === 'visual'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Visual Schema Diff
          </button>
          {hasRepairedSelectors && (
            <button
              onClick={() => setActiveTab('selectors')}
              className={`px-3 py-1 rounded-md font-medium flex items-center gap-1 transition-colors ${
                activeTab === 'selectors'
                  ? 'bg-amber-950/70 border border-amber-500/40 text-amber-300'
                  : 'text-amber-400/70 hover:text-amber-300'
              }`}
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Selector Repairs ({Object.keys(repairedSelectors).length})</span>
            </button>
          )}
          <button
            onClick={() => setActiveTab('raw')}
            className={`px-3 py-1 rounded-md font-medium transition-colors ${
              activeTab === 'raw'
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Raw JSON Snapshots
          </button>
        </div>

        <div className="text-[11px] text-slate-500 font-mono">
          Type: <span className="text-slate-300">{diff.classifiedType}</span>
        </div>
      </div>

      {/* Visual Schema Diff View */}
      {activeTab === 'visual' && (
        <div className="p-4 space-y-2.5">
          {entries.length === 0 ? (
            <div className="text-center py-6 text-xs text-slate-500">
              No schema changes detected in this run.
            </div>
          ) : (
            entries.map(([fieldName, detail]: [string, DiffDetail]) => {
              const isMissing = detail.status === 'missing';
              const isHealed = detail.status === 'healed';
              const isModified = detail.status === 'modified';

              return (
                <div
                  key={fieldName}
                  className={`p-3 rounded-lg border text-xs font-mono transition-all ${
                    isMissing
                      ? 'bg-rose-950/30 border-rose-500/40 text-rose-300'
                      : isHealed
                      ? 'bg-amber-950/30 border-amber-500/40 text-amber-300'
                      : isModified
                      ? 'bg-blue-950/30 border-blue-500/40 text-blue-300'
                      : 'bg-slate-900/40 border-slate-800/80 text-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-xs">{fieldName}</span>
                      <span
                        className={`px-1.5 py-0.2 rounded text-[10px] uppercase font-semibold tracking-wider ${
                          isMissing
                            ? 'bg-rose-500/20 text-rose-400'
                            : isHealed
                            ? 'bg-amber-500/20 text-amber-400'
                            : isModified
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {detail.status}
                      </span>
                    </div>

                    {detail.message && (
                      <span className="text-[11px] text-slate-400 truncate max-w-[280px]">
                        {detail.message}
                      </span>
                    )}
                  </div>

                  {/* Value comparison */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-800/60 font-mono text-[11px]">
                    <div className="p-2 rounded bg-black/40 border border-slate-800/50">
                      <span className="text-slate-500 block text-[10px] uppercase">Before:</span>
                      <span className="text-slate-300 break-all">
                        {detail.previousValue !== undefined && detail.previousValue !== null
                          ? JSON.stringify(detail.previousValue)
                          : '<null / empty>'}
                      </span>
                    </div>
                    <div className="p-2 rounded bg-black/40 border border-slate-800/50">
                      <span className="text-slate-500 block text-[10px] uppercase">After:</span>
                      <span className={`break-all font-semibold ${isMissing ? 'text-rose-400' : 'text-emerald-300'}`}>
                        {detail.currentValue !== undefined && detail.currentValue !== null
                          ? JSON.stringify(detail.currentValue)
                          : '<null / empty>'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Repaired Selectors Tab */}
      {activeTab === 'selectors' && (
        <div className="p-4 space-y-3">
          <div className="text-xs text-slate-400 mb-2">
            Bright Data Scraper Studio automatically re-synthesized the following CSS/XPath selectors:
          </div>
          {Object.entries(repairedSelectors).map(([field, delta]: [string, any]) => (
            <div key={field} className="p-3 rounded-lg bg-slate-900 border border-slate-800 font-mono text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300">{field}</span>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded border border-amber-500/30 font-sans">
                  DOM Resynthesized
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="p-2 rounded bg-rose-950/20 border border-rose-500/30">
                  <span className="text-[10px] text-rose-400 block font-sans">Broken Selector:</span>
                  <code className="text-rose-300 text-[11px] break-all">{delta.from}</code>
                </div>
                <div className="p-2 rounded bg-emerald-950/20 border border-emerald-500/30">
                  <span className="text-[10px] text-emerald-400 block font-sans">Healed Selector:</span>
                  <code className="text-emerald-300 text-[11px] break-all">{delta.to}</code>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Raw JSON Snapshots Tab */}
      {activeTab === 'raw' && (
        <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <div className="text-xs font-semibold text-slate-400 mb-1.5 flex items-center justify-between">
              <span>Previous Snapshot</span>
            </div>
            <pre className="p-3 rounded-lg bg-black/60 border border-slate-800 text-[11px] text-slate-300 font-mono overflow-auto max-h-64">
              {JSON.stringify(diff.previousSnapshot || {}, null, 2)}
            </pre>
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-400 mb-1.5 flex items-center justify-between">
              <span>Current Snapshot</span>
            </div>
            <pre className="p-3 rounded-lg bg-black/60 border border-slate-800 text-[11px] text-emerald-300 font-mono overflow-auto max-h-64">
              {JSON.stringify(diff.currentSnapshot || {}, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
