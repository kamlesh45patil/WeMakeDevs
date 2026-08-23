'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { MonitorEvent, Monitor } from '@/lib/types';
import { StatusBadge } from '@/components/StatusBadge';
import { JsonDiffViewer } from '@/components/JsonDiffViewer';
import { ArrowLeft, Sparkles, Clock, ShieldCheck, Terminal, AlertTriangle, FileCode } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';

export default function EventDetailPage() {
  const params = useParams();
  const monitorId = params.id as string;
  const eventId = params.eventId as string;

  const [event, setEvent] = useState<MonitorEvent | null>(null);
  const [monitor, setMonitor] = useState<Monitor | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEventData = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/monitors/${monitorId}`);
        const data = await res.json();
        setMonitor(data.monitor);
        const found = (data.events || []).find((e: MonitorEvent) => e.id === eventId);
        setEvent(found || null);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    if (monitorId && eventId) fetchEventData();
  }, [monitorId, eventId]);

  if (isLoading) {
    return (
      <div className="py-24 text-center text-slate-500">
        <Sparkles className="w-8 h-8 animate-spin mx-auto mb-3 text-emerald-400" />
        <span>Loading incident report...</span>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Event Not Found</h2>
        <Link href={`/monitors/${monitorId}`} className="text-sm text-emerald-400 hover:underline">
          Return to Monitor Timeline
        </Link>
      </div>
    );
  }

  const isHeal = event.type === 'healed';
  const isBreak = event.type === 'structural_break';
  const formattedTime = format(new Date(event.created_at), 'MMMM d, yyyy • HH:mm:ss (z)');
  const timeAgo = formatDistanceToNow(new Date(event.created_at), { addSuffix: true });

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button */}
      <div>
        <Link
          href={`/monitors/${monitorId}`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Monitor Timeline</span>
        </Link>
      </div>

      {/* Main Incident Report Card */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#0d1117]/90 border border-slate-800 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <StatusBadge status={event.type} size="md" />
              <span className="text-xs font-mono text-slate-400">
                Event ID: {event.id}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {isHeal
                ? 'Autonomous Repair & Selector Synthesis Incident'
                : isBreak
                ? 'DOM Structural Anomaly Incident'
                : 'Schema Baseline & Value Evolution Record'}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Target: <span className="text-slate-200 font-semibold">{monitor?.name}</span> ({monitor?.url})
            </p>
          </div>

          <div className="text-left sm:text-right text-xs font-mono text-slate-400 space-y-1">
            <div className="flex items-center sm:justify-end gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>{timeAgo}</span>
            </div>
            <div className="text-[11px] text-slate-500">{formattedTime}</div>
          </div>
        </div>

        {/* AI Plain-English Incident Post-Mortem */}
        <div className="p-5 rounded-xl bg-purple-950/20 border border-purple-500/30 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-purple-300 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span>Claude 3.5 Sonnet Plain-English Incident Report</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono">
              AI-Generated Post-Mortem
            </span>
          </div>
          <p className="text-sm leading-relaxed text-slate-200 font-sans">
            {event.summary_text}
          </p>
        </div>

        {/* Diagnostic Breakdown */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
              Classification
            </span>
            <span className="text-xs font-mono font-bold text-white uppercase">
              {event.type}
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
              Collector Engine
            </span>
            <span className="text-xs font-mono text-emerald-300">
              Bright Data Scraper Studio
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800">
            <span className="text-[10px] uppercase font-semibold text-slate-400 block mb-1">
              Auto-Healing Status
            </span>
            <span className="text-xs font-mono text-amber-300 font-bold">
              {isHeal ? 'Resolved (100% Recovery)' : isBreak ? 'Triggered (In Progress)' : 'Nominal'}
            </span>
          </div>
        </div>

        {/* Deep Structural Schema Diff */}
        <div>
          <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2">
            <FileCode className="w-4 h-4 text-emerald-400" />
            <span>Structured Extraction Diff & Selector Diagnostics</span>
          </h3>
          <JsonDiffViewer diff={event.diff_json} />
        </div>
      </div>
    </div>
  );
}
