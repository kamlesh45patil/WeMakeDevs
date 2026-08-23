import React from 'react';
import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';
import { Shield, Sparkles, Plus, PlayCircle, Terminal } from 'lucide-react';

export const Navbar: React.FC = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 p-[1px] flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-all">
              <div className="w-full h-full bg-[#090d16] rounded-[11px] flex items-center justify-center">
                <Shield className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-lg tracking-tight text-white group-hover:text-emerald-300 transition-colors">
                  ScrapeGuard
                </span>
                <span className="px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                  v1.0
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Self-Healing Web Data Monitor</p>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            <Link
              href="/"
              className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/demo-target"
              className="px-3 py-2 rounded-lg text-slate-300 hover:text-emerald-300 hover:bg-emerald-950/40 border border-transparent hover:border-emerald-500/30 transition-all flex items-center gap-1.5"
            >
              <PlayCircle className="w-4 h-4 text-emerald-400 animate-pulse" />
              <span>Live Break & Heal Lab</span>
            </Link>
            <Link
              href="/monitors/new"
              className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
            >
              Register Monitor
            </Link>
            <Link
              href="/settings"
              className="px-3 py-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors flex items-center gap-1.5"
            >
              <Terminal className="w-4 h-4 text-slate-400" />
              <span>Setup & Schema</span>
            </Link>
          </nav>
        </div>

        {/* Right side badges, Theme Toggle & CTA */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Gemini AI Explained</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 glow-emerald" />
          </div>

          <ThemeToggle />

          <Link
            href="/monitors/new"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-semibold text-xs shadow-md shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Monitor</span>
          </Link>
        </div>
      </div>
    </header>
  );
};
