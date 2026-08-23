'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Sparkles, PlayCircle, ShieldCheck, ArrowRight, X, Award, HelpCircle, CheckCircle2 } from 'lucide-react';

export const GuidedDemoTour: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold text-xs shadow-2xl shadow-emerald-500/30 hover:scale-105 transition-all"
      >
        <Award className="w-4 h-4 text-slate-950" />
        <span>Judge Demo Assistant</span>
      </button>
    );
  }

  return (
    <div className="mb-8 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-900/95 via-[#0d1117]/95 to-slate-900/95 border border-emerald-500/40 shadow-2xl shadow-emerald-500/10 relative overflow-hidden backdrop-blur-md animate-fadeIn">
      {/* Top ambient glow */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-400 via-amber-400 to-cyan-400" />

      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 p-[1px] flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <div className="w-full h-full bg-[#090d16] rounded-[11px] flex items-center justify-center">
              <Award className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-base tracking-tight">
                Hackathon Judge Demo Tour & Quick Test Guide
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Best UI Track
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Follow these 3 quick guided steps to test the full self-healing & AI intelligence pipeline live on camera.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsOpen(false)}
          className="text-slate-500 hover:text-slate-300 p-1 rounded-lg hover:bg-slate-800 transition-colors"
          title="Minimize guide"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* 3 Steps Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {/* Step 1 */}
        <Link
          href="/demo-target"
          className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-850 transition-all group relative"
        >
          <div className="flex items-center justify-between text-xs font-bold text-emerald-400 mb-1">
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] flex items-center justify-center">1</span>
              <span>Test Live Break & Heal (1.4s)</span>
            </span>
            <PlayCircle className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Click <strong>"Break Price Selector"</strong> on the Demo Target, then click <strong>"Run Verification"</strong> to see Scraper Studio auto-heal in 1.4s.
          </p>
        </Link>

        {/* Step 2 */}
        <Link
          href="/monitors/mon-00000000-0000-0000-0000-000000000001"
          className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/50 hover:bg-slate-850 transition-all group"
        >
          <div className="flex items-center justify-between text-xs font-bold text-blue-400 mb-1">
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 text-[11px] flex items-center justify-center">2</span>
              <span>Test Price Drop & Gemini AI Report</span>
            </span>
            <Sparkles className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Open any monitor detail page and click <strong>"Simulate Price Drop"</strong> to see Google Gemini AI write a live price shift report.
          </p>
        </Link>

        {/* Step 3 */}
        <Link
          href="/monitors/new"
          className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-purple-500/50 hover:bg-slate-850 transition-all group"
        >
          <div className="flex items-center justify-between text-xs font-bold text-purple-400 mb-1">
            <span className="flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-400 text-[11px] flex items-center justify-center">3</span>
              <span>Register Custom Monitor</span>
            </span>
            <ArrowRight className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Register any custom e-commerce URL with schema fields to create a dedicated Bright Data collector in seconds.
          </p>
        </Link>
      </div>
    </div>
  );
};
