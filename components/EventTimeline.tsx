import React, { useState } from 'react';
import { MonitorEvent } from '@/lib/types';
import { EventCard } from './EventCard';
import { Filter, Sparkles, ShieldAlert, ArrowRightLeft, Activity, ListFilter } from 'lucide-react';

interface EventTimelineProps {
  events: MonitorEvent[];
  monitorId: string;
}

export const EventTimeline: React.FC<EventTimelineProps> = ({ events, monitorId }) => {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  const filteredEvents = events.filter(evt => {
    if (selectedFilter === 'all') return true;
    if (selectedFilter === 'healed') return evt.type === 'healed';
    if (selectedFilter === 'break') return evt.type === 'structural_break';
    if (selectedFilter === 'value') return evt.type === 'value_change';
    return true;
  });

  return (
    <div className="space-y-4">
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80">
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <ListFilter className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold text-slate-300">Timeline Filter:</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
              selectedFilter === 'all'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All ({events.length})
          </button>
          <button
            onClick={() => setSelectedFilter('healed')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1 ${
              selectedFilter === 'healed'
                ? 'bg-amber-950/80 border border-amber-500/40 text-amber-300'
                : 'text-amber-400/80 hover:text-amber-300'
            }`}
          >
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Healed ({events.filter(e => e.type === 'healed').length})</span>
          </button>
          <button
            onClick={() => setSelectedFilter('break')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1 ${
              selectedFilter === 'break'
                ? 'bg-rose-950/80 border border-rose-500/40 text-rose-300'
                : 'text-rose-400/80 hover:text-rose-300'
            }`}
          >
            <ShieldAlert className="w-3 h-3 text-rose-400" />
            <span>Breaks ({events.filter(e => e.type === 'structural_break').length})</span>
          </button>
          <button
            onClick={() => setSelectedFilter('value')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-all flex items-center gap-1 ${
              selectedFilter === 'value'
                ? 'bg-blue-950/80 border border-blue-500/40 text-blue-300'
                : 'text-blue-400/80 hover:text-blue-300'
            }`}
          >
            <ArrowRightLeft className="w-3 h-3 text-blue-400" />
            <span>Value Shifts ({events.filter(e => e.type === 'value_change').length})</span>
          </button>
        </div>
      </div>

      {/* Events List */}
      {filteredEvents.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#0d1117]/60 border border-slate-800 text-center space-y-2">
          <Activity className="w-8 h-8 text-slate-600 mx-auto animate-pulse" />
          <h4 className="text-sm font-semibold text-slate-300">No events found for this filter</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            ScrapeGuard continuously monitors your target schema. As scheduled runs or DOM shifts happen, they will appear here.
          </p>
        </div>
      ) : (
        <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-800">
          {filteredEvents.map((event, index) => {
            const isHeal = event.type === 'healed';
            const isBreak = event.type === 'structural_break';

            return (
              <div key={event.id} className="relative group">
                {/* Timeline node icon */}
                <div
                  className={`absolute -left-6 top-4 w-4 h-4 rounded-full border-2 bg-[#090d16] flex items-center justify-center transition-all ${
                    isBreak
                      ? 'border-rose-500 bg-rose-500/20'
                      : isHeal
                      ? 'border-amber-500 bg-amber-500/20 glow-amber'
                      : 'border-emerald-500 bg-emerald-500/20'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isBreak ? 'bg-rose-400' : isHeal ? 'bg-amber-400' : 'bg-emerald-400'
                    }`}
                  />
                </div>

                <EventCard
                  event={event}
                  monitorId={monitorId}
                  defaultExpanded={index === 0}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
