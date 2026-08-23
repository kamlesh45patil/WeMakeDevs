'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Monitor, SystemStats } from '@/lib/types';
import { StatsOverview } from '@/components/StatsOverview';
import { MonitorCard } from '@/components/MonitorCard';
import { GuidedDemoTour } from '@/components/GuidedDemoTour';
import { Plus, Search, Filter, PlayCircle, Sparkles, RefreshCw, ShieldCheck, Activity } from 'lucide-react';

export default function DashboardPage() {
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [monRes, statsRes] = await Promise.all([
        fetch('/api/monitors'),
        fetch('/api/stats')
      ]);
      const monData = await monRes.json();
      const statsData = await statsRes.json();
      setMonitors(monData.monitors || []);
      setStats(statsData);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredMonitors = monitors.filter(m => {
    const matchesSearch = 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.collector_id.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = 
      statusFilter === 'all' || m.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-8">
      {/* Hero Banner with Demo Lab Callout */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-emerald-950/40 via-slate-900/90 to-cyan-950/30 border border-emerald-500/20 shadow-2xl relative overflow-hidden">
        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse glow-emerald" />
            Bright Data Hackathon • Best UI Track
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Self-Healing Web Scrapers with Plain-English Explanations
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            ScrapeGuard monitors websites on a schedule, detects structural markup breaks, automatically synthesizes repairs using Bright Data Scraper Studio, and writes plain-English incident post-mortems powered by Google Gemini AI.
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-3">
            <Link
              href="/demo-target"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs tracking-wide shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Launch Live Break & Heal Demo Lab</span>
            </Link>

            <Link
              href="/monitors/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Register New Monitor</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Guided Judge Demo Tour Bar */}
      <GuidedDemoTour />

      {/* Global Stats Overview */}
      {stats && <StatsOverview stats={stats} />}

      {/* Monitors Grid Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              Active Monitored Targets
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Live schema health, extraction logs, and automatic repair timelines
            </p>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search monitors or URLs..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center bg-slate-900 rounded-xl p-1 border border-slate-800 text-xs">
              {['all', 'healthy', 'healed', 'broken'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-2.5 py-1 rounded-lg capitalize font-medium transition-colors ${
                    statusFilter === status
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {status === 'all' ? 'All' : status}
                </button>
              ))}
            </div>

            <button
              onClick={fetchData}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
              title="Refresh dashboard data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Monitors Cards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 rounded-xl bg-slate-900/60 border border-slate-800 animate-pulse" />
            ))}
          </div>
        ) : filteredMonitors.length === 0 ? (
          <div className="p-12 rounded-2xl bg-[#0d1117]/80 border border-slate-800 text-center space-y-3">
            <ShieldCheck className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-base font-bold text-slate-300">No monitors match your criteria</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your search query or status filter, or register a new scraper monitor.
            </p>
            <div className="pt-2">
              <Link
                href="/monitors/new"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register Monitor</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMonitors.map((monitor) => (
              <MonitorCard
                key={monitor.id}
                monitor={monitor}
                onRefresh={fetchData}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
