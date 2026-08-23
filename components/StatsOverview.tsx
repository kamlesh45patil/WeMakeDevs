import React from 'react';
import { SystemStats } from '@/lib/types';
import { ShieldCheck, Sparkles, Activity, Zap, Clock, AlertTriangle } from 'lucide-react';

interface StatsOverviewProps {
  stats: SystemStats;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      {/* 1. Total Monitors */}
      <div className="p-4 rounded-xl bg-[#0d1117]/80 border border-slate-800/80 hover:border-slate-700 transition-all relative overflow-hidden group">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Active Monitors</span>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
            <Activity className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-white tracking-tight">{stats.totalMonitors}</span>
          <span className="text-xs text-emerald-400 flex items-center gap-1 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            100% Online
          </span>
        </div>
        <div className="mt-2 text-[11px] text-slate-500">
          {stats.healthyCount} Healthy • {stats.healedCount} Healed • {stats.brokenCount} Anomaly
        </div>
      </div>

      {/* 2. Self-Healing Rate */}
      <div className="p-4 rounded-xl bg-[#0d1117]/80 border border-slate-800/80 hover:border-slate-700 transition-all relative overflow-hidden group">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Self-Healing Rate</span>
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-amber-300 tracking-tight">{stats.healingSuccessRate}%</span>
          <span className="text-xs text-amber-400 font-medium">Auto-Recovery</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-500">
          Powered by Bright Data Scraper Studio
        </div>
      </div>

      {/* 3. Mean Time to Repair (MTTR) */}
      <div className="p-4 rounded-xl bg-[#0d1117]/80 border border-slate-800/80 hover:border-slate-700 transition-all relative overflow-hidden group">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">Avg Repair Time</span>
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
            <Zap className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-cyan-300 tracking-tight">{stats.avgRepairTimeSeconds}s</span>
          <span className="text-xs text-cyan-400 font-medium">Zero-Human</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-500">
          Instant DOM selector re-synthesis
        </div>
      </div>

      {/* 4. Total Events & Snapshots */}
      <div className="p-4 rounded-xl bg-[#0d1117]/80 border border-slate-800/80 hover:border-slate-700 transition-all relative overflow-hidden group">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-400">AI Explanations</span>
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
            <Clock className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-2xl font-bold text-purple-300 tracking-tight">{stats.totalEvents}</span>
          <span className="text-xs text-purple-400 font-medium">Logged</span>
        </div>
        <div className="mt-2 text-[11px] text-slate-500">
          Claude 3.5 Sonnet incident post-mortems
        </div>
      </div>
    </div>
  );
};
