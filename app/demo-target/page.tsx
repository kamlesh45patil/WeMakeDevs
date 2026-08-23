'use client';

import React from 'react';
import Link from 'next/link';
import { MockStoreDemo } from '@/components/MockStoreDemo';
import { ArrowLeft, PlayCircle, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';

export default function DemoTargetPage() {
  return (
    <div className="space-y-6">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-300 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Interactive Hackathon Test Environment</span>
        </div>
      </div>

      {/* Intro Header */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
          <PlayCircle className="w-3.5 h-3.5" />
          <span>Live Break → Auto-Heal → Explain Interactive Demo</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Controlled Target Store & Scraper Studio Healing Lab
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
          Use this interactive lab to test ScrapeGuard live. Click <strong>"Break Price Selector"</strong> to simulate an unexpected target DOM update, then click <strong>"Run ScrapeGuard Verification"</strong> to witness Bright Data Scraper Studio detect the break, auto-heal the selectors, and generate a Claude AI post-mortem in under 2 seconds!
        </p>
      </div>

      {/* Interactive Mock Store & Live Verifier */}
      <MockStoreDemo />
    </div>
  );
}
