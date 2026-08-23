'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Monitor, Snapshot, MonitorEvent } from '@/lib/types';
import { StatusBadge } from '@/components/StatusBadge';
import { EventTimeline } from '@/components/EventTimeline';
import { SnapshotViewer } from '@/components/SnapshotViewer';
import { HealButton } from '@/components/HealButton';
import { 
  ArrowLeft, 
  Globe, 
  Clock, 
  Play, 
  Sparkles, 
  RefreshCw, 
  Trash2, 
  Terminal, 
  ShieldCheck, 
  ExternalLink,
  Tag,
  AlertTriangle,
  Database,
  History
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

export default function MonitorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const monitorId = params.id as string;

  const [monitor, setMonitor] = useState<Monitor | null>(null);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [events, setEvents] = useState<MonitorEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState<'timeline' | 'snapshot' | 'config'>('timeline');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchMonitorData = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/monitors/${monitorId}`);
      if (!res.ok) {
        throw new Error('Monitor not found');
      }
      const data = await res.json();
      setMonitor(data.monitor);
      setSnapshots(data.snapshots || []);
      setEvents(data.events || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (monitorId) fetchMonitorData();
  }, [monitorId]);

  const handleTriggerRun = async (simulateAction?: string) => {
    try {
      setIsRunning(true);
      setToastMessage(null);
      const res = await fetch(`/api/monitors/${monitorId}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ simulate_action: simulateAction || null })
      });
      const data = await res.json();
      
      if (data.autoHealTriggered) {
        setToastMessage('⚡ Structural break detected & Bright Data Scraper Studio auto-healed in 1.4s!');
      } else if (data.diffClassification === 'value_change') {
        setToastMessage('📊 Tracked value update detected! Gemini AI report logged.');
      } else {
        setToastMessage('✅ Scraping run completed — Schema 100% healthy');
      }

      await fetchMonitorData();
    } catch (err) {
      console.error(err);
    } finally {
      setIsRunning(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this scraper monitor?')) return;
    try {
      await fetch(`/api/monitors/${monitorId}`, { method: 'DELETE' });
      router.push('/');
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading && !monitor) {
    return (
      <div className="py-24 text-center text-slate-500">
        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-3 text-emerald-400" />
        <span>Loading monitor details...</span>
      </div>
    );
  }

  if (!monitor) {
    return (
      <div className="py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Monitor Not Found</h2>
        <Link href="/" className="text-sm text-emerald-400 hover:underline">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const latestSnapshot = snapshots[0] || null;

  return (
    <div className="space-y-6">
      {/* Back navigation & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex items-center gap-2">
          {monitor.url.includes('demo-target') && (
            <Link
              href="/demo-target"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-900/60 transition-colors"
            >
              <span>Open Target Lab</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          )}

          <button
            onClick={handleDelete}
            className="p-2 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/30 transition-colors text-xs"
            title="Delete monitor"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Monitor Header Banner */}
      <div className="p-6 rounded-2xl bg-[#0d1117]/90 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-white tracking-tight">
                {monitor.name}
              </h1>
              <StatusBadge status={monitor.status} size="md" />
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <a
                href={monitor.url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 text-slate-300 hover:text-emerald-400 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-slate-500" />
                <span className="underline truncate max-w-xs">{monitor.url}</span>
              </a>
              <span>•</span>
              <span className="font-mono bg-slate-900 px-2 py-0.5 rounded border border-slate-800 text-slate-300">
                Collector: {monitor.collector_id}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Interval: Every {monitor.schedule_hours}h
              </span>
            </div>
          </div>

          {/* Action Triggers */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleTriggerRun()}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-all disabled:opacity-50"
              title="Run scrape check"
            >
              {isRunning ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              ) : (
                <Play className="w-3.5 h-3.5 text-emerald-400" />
              )}
              <span>Run Scrape</span>
            </button>

            {/* Quick Test Actions for Hackathon Demos */}
            <button
              onClick={() => handleTriggerRun('price_drop')}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-950/70 hover:bg-blue-900/80 border border-blue-500/40 text-blue-300 font-semibold text-xs transition-all disabled:opacity-50"
              title="Simulate price drop / value update to test Gemini AI summary"
            >
              <Tag className="w-3.5 h-3.5 text-blue-400" />
              <span>Simulate Price Drop</span>
            </button>

            <button
              onClick={() => handleTriggerRun('break_selector')}
              disabled={isRunning}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900/80 border border-rose-500/40 text-rose-300 font-semibold text-xs transition-all disabled:opacity-40"
              title="Simulate DOM selector break to trigger Scraper Studio auto-healing"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
              <span>Simulate Break & Heal</span>
            </button>

            <HealButton
              monitorId={monitor.id}
              onHealed={() => {
                setToastMessage('✨ Scraper Studio self-healing executed and verified!');
                fetchMonitorData();
              }}
            />
          </div>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 text-xs flex items-center justify-between animate-fadeIn">
            <span>{toastMessage}</span>
            <button onClick={() => setToastMessage(null)} className="text-emerald-400 hover:text-white font-bold ml-2">
              ×
            </button>
          </div>
        )}

        {/* Tracked Fields Pills */}
        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 text-[11px] uppercase tracking-wider font-semibold">
            Tracked Schema Fields:
          </span>
          {monitor.fields.map((f) => (
            <span
              key={f}
              className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-emerald-300 font-mono text-[11px]"
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* Main Tabs */}
      <div className="border-b border-slate-800 flex items-center gap-2">
        <button
          onClick={() => setActiveTab('timeline')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'timeline'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Incident & Event Timeline ({events.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('snapshot')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'snapshot'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Latest Snapshot & Raw JSON</span>
        </button>

        <button
          onClick={() => setActiveTab('config')}
          className={`pb-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition-colors ${
            activeTab === 'config'
              ? 'border-emerald-500 text-emerald-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Terminal className="w-4 h-4" />
          <span>Scraper Studio & API Integration</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'timeline' && (
        <div className="space-y-4">
          <EventTimeline events={events} monitorId={monitor.id} />
        </div>
      )}

      {activeTab === 'snapshot' && (
        <div className="space-y-4">
          <SnapshotViewer snapshot={latestSnapshot} />
        </div>
      )}

      {activeTab === 'config' && (
        <div className="p-6 rounded-2xl bg-[#0d1117]/90 border border-slate-800 space-y-6">
          <div>
            <h3 className="text-base font-bold text-white">Bright Data Integration Details</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              REST Trigger endpoints and CLI commands for this monitor
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                Trigger Scraper via REST API:
              </label>
              <pre className="p-3.5 rounded-xl bg-black/70 border border-slate-800 text-xs font-mono text-emerald-300 overflow-auto">
{`curl -X POST "https://api.brightdata.com/dca/trigger?collector=${monitor.collector_id}" \\
  -H "Authorization: Bearer \${BRIGHTDATA_API_TOKEN}" \\
  -H "Content-Type: application/json" \\
  -d '{"url": "${monitor.url}"}'`}
              </pre>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                CLI Self-Healing Command:
              </label>
              <pre className="p-3.5 rounded-xl bg-black/70 border border-slate-800 text-xs font-mono text-amber-300 overflow-auto">
{`bdata scraper heal ${monitor.collector_id} "${monitor.fields[0]} returned empty or selector altered"`}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
