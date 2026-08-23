'use client';

import React from 'react';
import Link from 'next/link';
import { AddMonitorForm } from '@/components/AddMonitorForm';
import { ArrowLeft, Shield } from 'lucide-react';

export default function NewMonitorPage() {
  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      {/* Header */}
      <div className="max-w-3xl mx-auto text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
          <Shield className="w-3.5 h-3.5" />
          <span>Bright Data Scraper Studio</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Register New Monitored Target
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
          Enter your target URL and define schema fields. ScrapeGuard will create a dedicated collector and monitor for structural shifts.
        </p>
      </div>

      {/* Form */}
      <AddMonitorForm />
    </div>
  );
}
