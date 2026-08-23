'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Terminal, Copy, Check, ShieldCheck, Database, Key, RefreshCw } from 'lucide-react';

const SQL_SCHEMA = `-- ScrapeGuard Supabase Schema
create extension if not exists "uuid-ossp";

create table if not exists monitors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  url text not null,
  fields text[] not null,
  collector_id text not null,
  schedule_hours int default 6,
  status text default 'healthy',
  target_type text default 'ecommerce',
  last_run timestamptz,
  created_at timestamptz default now()
);

create table if not exists snapshots (
  id uuid primary key default gen_random_uuid(),
  monitor_id uuid references monitors(id) on delete cascade,
  raw_json jsonb not null,
  execution_time_ms int default 450,
  captured_at timestamptz default now()
);

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  monitor_id uuid references monitors(id) on delete cascade,
  type text not null,
  summary_text text,
  diff_json jsonb,
  created_at timestamptz default now()
);

create index if not exists idx_snapshots_monitor on snapshots(monitor_id, captured_at desc);
create index if not exists idx_events_monitor on events(monitor_id, created_at desc);`;

export default function SettingsPage() {
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);

  const envSample = `NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
BRIGHTDATA_API_TOKEN=your-brightdata-token
ANTHROPIC_API_KEY=your-anthropic-key
CRON_SECRET=your-cron-secret-key`;

  const copySql = () => {
    navigator.clipboard.writeText(SQL_SCHEMA);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const copyEnv = () => {
    navigator.clipboard.writeText(envSample);
    setCopiedEnv(true);
    setTimeout(() => setCopiedEnv(false), 2000);
  };

  const handleResetDemoData = async () => {
    try {
      setResetting(true);
      await fetch('/api/demo/mock-store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' })
      });
      setResetMessage('✅ Demo data and test target reset to clean baseline state.');
      setTimeout(() => setResetMessage(null), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Top Bar */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          System Setup & API Architecture
        </h1>
        <p className="text-xs sm:text-sm text-slate-400">
          Environment configuration, PostgreSQL schema migration, and integration status.
        </p>
      </div>

      {/* Zero-Config Demo Mode Note */}
      <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 flex items-start gap-3.5">
        <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs">
          <span className="font-bold text-emerald-300 block text-sm">
            Instant Zero-Config Evaluation Mode Active
          </span>
          <p className="text-slate-300 leading-relaxed">
            ScrapeGuard is built with an intelligent dual-data layer. You can test all features right now with the built-in storage and controlled target store without setting up external accounts. When environment variables are provided in <code>.env.local</code>, ScrapeGuard automatically switches to live Bright Data, Anthropic Claude, and Supabase connections!
          </p>
        </div>
      </div>

      {/* Environment Variables */}
      <div className="p-6 rounded-2xl bg-[#0d1117]/90 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Environment Configuration (.env.local)</h3>
          </div>
          <button
            onClick={copyEnv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
          >
            {copiedEnv ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedEnv ? 'Copied' : 'Copy Template'}</span>
          </button>
        </div>

        <pre className="p-4 rounded-xl bg-black/60 border border-slate-800 text-xs font-mono text-emerald-300 overflow-auto">
          {envSample}
        </pre>
      </div>

      {/* Supabase Schema SQL */}
      <div className="p-6 rounded-2xl bg-[#0d1117]/90 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Supabase PostgreSQL Schema (schema.sql)</h3>
          </div>
          <button
            onClick={copySql}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 transition-colors"
          >
            {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSql ? 'Copied SQL' : 'Copy Schema SQL'}</span>
          </button>
        </div>

        <pre className="p-4 rounded-xl bg-black/60 border border-slate-800 text-xs font-mono text-slate-300 overflow-auto max-h-64">
          {SQL_SCHEMA}
        </pre>
      </div>

      {/* Reset Demo Data Action */}
      <div className="p-6 rounded-2xl bg-[#0d1117]/90 border border-slate-800 flex items-center justify-between">
        <div>
          <h4 className="text-sm font-bold text-white">Reset Demo Target State</h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Restores the controlled e-commerce target and seed monitors to default baseline.
          </p>
          {resetMessage && (
            <p className="text-xs text-emerald-400 mt-2 font-medium">{resetMessage}</p>
          )}
        </div>

        <button
          onClick={handleResetDemoData}
          disabled={resetting}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
          <span>Reset Baseline</span>
        </button>
      </div>
    </div>
  );
}
