'use client';

import React, { useState, useEffect } from 'react';
import { MockProductState } from '@/lib/mock-service';
import { StatusBadge } from './StatusBadge';
import { JsonDiffViewer } from './JsonDiffViewer';
import { 
  Play, 
  Sparkles, 
  AlertTriangle, 
  RefreshCw, 
  ShieldCheck, 
  Code, 
  CheckCircle2, 
  Zap, 
  Tag, 
  ShoppingCart, 
  Star,
  Layers,
  ArrowRight,
  Flame
} from 'lucide-react';

export const MockStoreDemo: React.FC = () => {
  const [storeState, setStoreState] = useState<MockProductState | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [lastScrapeResult, setLastScrapeResult] = useState<any>(null);
  const [activeStep, setActiveStep] = useState<number>(1);

  const fetchStoreState = async () => {
    try {
      const res = await fetch('/api/demo/mock-store');
      const data = await res.json();
      setStoreState(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStoreState();
  }, []);

  const handleBreakSelector = async (field = 'price') => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/demo/mock-store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'break', field })
      });
      const data = await res.json();
      setStoreState(data.state);
      setActiveStep(2);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDiscountPrice = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/demo/mock-store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'update_price', price: '$59.99', originalPrice: '$129.99' })
      });
      const data = await res.json();
      setStoreState(data.state);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/demo/mock-store', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' })
      });
      const data = await res.json();
      setStoreState(data.state);
      setLastScrapeResult(null);
      setActiveStep(1);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunVerification = async () => {
    try {
      setIsVerifying(true);
      const res = await fetch('/api/monitors/demo-target-1/run', { method: 'POST' });
      const data = await res.json();
      setLastScrapeResult(data);
      await fetchStoreState();
      setActiveStep(3);
    } catch (err) {
      console.error(err);
    } finally {
      setIsVerifying(false);
    }
  };

  if (!storeState) {
    return (
      <div className="p-12 text-center text-slate-500">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-emerald-400" />
        <span>Initializing Controlled Mock Target...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Demo Workflow Stepper */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className={`p-4 rounded-xl border transition-all ${
          activeStep === 1 
            ? 'bg-slate-900 border-emerald-500/50 glow-emerald' 
            : 'bg-slate-900/40 border-slate-800'
        }`}>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center">1</span>
            <span className="text-xs font-semibold text-white">Target Site Online</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Target e-commerce product page running normally with standard CSS classes.
          </p>
        </div>

        <div className={`p-4 rounded-xl border transition-all ${
          activeStep === 2 
            ? 'bg-rose-950/30 border-rose-500/60 glow-rose' 
            : 'bg-slate-900/40 border-slate-800'
        }`}>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-400 font-bold text-xs flex items-center justify-center">2</span>
            <span className="text-xs font-semibold text-rose-300">Simulate Target DOM Break</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Target web page renames CSS classes (e.g. <code>.product-price</code> → <code>.price-v2-shifted</code>).
          </p>
        </div>

        <div className={`p-4 rounded-xl border transition-all ${
          activeStep === 3 
            ? 'bg-amber-950/30 border-amber-500/60 glow-amber' 
            : 'bg-slate-900/40 border-slate-800'
        }`}>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-400 font-bold text-xs flex items-center justify-center">3</span>
            <span className="text-xs font-semibold text-amber-300">ScrapeGuard Auto-Heal & Explain</span>
          </div>
          <p className="text-[11px] text-slate-400">
            ScrapeGuard detects extraction failure, triggers Scraper Studio heal, and logs Claude AI summary.
          </p>
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Mock Product Web Page (Controlled Target) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="p-1 rounded-2xl bg-gradient-to-b from-slate-700/40 to-slate-900/80 p-px">
            <div className="rounded-2xl bg-[#090d16] border border-slate-800 overflow-hidden shadow-2xl">
              {/* Browser Chrome simulation */}
              <div className="px-4 py-2.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <span className="text-[11px] text-slate-400 font-mono ml-2 px-3 py-1 rounded bg-black/50 border border-slate-800">
                    https://scrapeguard-demo.internal/store/ultra-widget-x1000
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {storeState.isBroken ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-500/40 animate-pulse flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-rose-400" />
                      DOM Altered (Break Simulated)
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      Standard DOM Structure
                    </span>
                  )}
                </div>
              </div>

              {/* Product Store Preview */}
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                  {/* Product Visual */}
                  <div className="sm:col-span-5 aspect-square rounded-xl bg-gradient-to-tr from-slate-900 to-slate-800 border border-slate-700/60 p-6 flex flex-col items-center justify-center relative group overflow-hidden">
                    <div className="w-24 h-24 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <ShoppingCart className="w-12 h-12 text-emerald-400" />
                    </div>
                    <span className="mt-3 text-xs font-semibold text-slate-300">UltraWidget Series</span>
                    <span className="text-[10px] text-slate-500">SKU: UW-X1000-BLK</span>
                  </div>

                  {/* Product Details & Selectors */}
                  <div className="sm:col-span-7 space-y-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-amber-400 mb-1">
                        <div className="flex items-center">
                          {[1, 2, 3, 4, 5].map((i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
                          ))}
                        </div>
                        <span className="text-slate-400 text-[11px] font-mono">
                          {storeState.rating}
                        </span>
                      </div>

                      <h2 className="text-xl font-bold text-white tracking-tight">
                        {storeState.productName}
                      </h2>
                      <p className="text-xs text-slate-400 mt-1">
                        Ultra-lightweight 63g wireless gaming mouse with 26K optical sensor.
                      </p>
                    </div>

                    {/* Price section with live selector inspection */}
                    <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 relative space-y-2">
                      <div className="flex items-baseline gap-3">
                        {/* Dynamic DOM Class Element */}
                        <div className={storeState.activeSelectorClass.price}>
                          <span className="text-2xl font-black text-emerald-400">
                            {storeState.price}
                          </span>
                        </div>
                        <span className="text-xs line-through text-slate-500">
                          {storeState.originalPrice}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-semibold">
                          SAVE 38%
                        </span>
                      </div>

                      <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono">
                        <span className="text-slate-400">Live DOM Class:</span>
                        <code className={`px-2 py-0.5 rounded ${
                          storeState.isBroken 
                            ? 'bg-rose-950/80 text-rose-300 border border-rose-500/40 font-bold' 
                            : 'bg-black/60 text-slate-300 border border-slate-800'
                        }`}>
                          .{storeState.activeSelectorClass.price}
                        </code>
                      </div>
                    </div>

                    {/* Stock status */}
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Inventory Status:</span>
                      <span className="px-2.5 py-1 rounded-md bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 font-semibold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {storeState.stockStatus}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Target Controls Toolbar */}
                <div className="pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleBreakSelector('price')}
                      disabled={isLoading || storeState.isBroken}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/40 text-rose-300 text-xs font-semibold transition-all disabled:opacity-40 active:scale-95"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                      <span>Break Price Selector (.product-price)</span>
                    </button>

                    <button
                      onClick={handleDiscountPrice}
                      disabled={isLoading}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-950/80 hover:bg-blue-900 border border-blue-500/40 text-blue-300 text-xs font-semibold transition-all disabled:opacity-40 active:scale-95"
                    >
                      <Tag className="w-3.5 h-3.5 text-blue-400" />
                      <span>Drop Price to $59.99</span>
                    </button>
                  </div>

                  <button
                    onClick={handleReset}
                    disabled={isLoading}
                    className="text-xs text-slate-400 hover:text-white transition-colors"
                  >
                    Reset Target
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: ScrapeGuard Live Execution Engine */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-[#0d1117]/90 border border-slate-800 shadow-xl space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-white text-base">ScrapeGuard Monitor Engine</h3>
                <p className="text-xs text-slate-400">Bright Data Scraper Studio + Claude AI</p>
              </div>
              <StatusBadge status={storeState.isBroken && !lastScrapeResult?.healDetails ? 'broken' : 'healthy'} size="sm" />
            </div>

            {/* Big Trigger Button */}
            <div>
              <button
                onClick={handleRunVerification}
                disabled={isVerifying}
                className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-sm shadow-xl shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 active:scale-98 disabled:opacity-50"
              >
                {isVerifying ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                    <span>Scraping & Synthesizing Self-Heal...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 text-slate-950 fill-slate-950" />
                    <span>Run ScrapeGuard Verification</span>
                  </>
                )}
              </button>
              <p className="text-[11px] text-slate-500 text-center mt-2">
                Simulates scheduled cron execution against this target page.
              </p>
            </div>

            {/* Results Callout */}
            {lastScrapeResult && (
              <div className="space-y-3 pt-2 border-t border-slate-800 animate-fadeIn">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-semibold">Verification Result:</span>
                  <StatusBadge status={lastScrapeResult.status} size="sm" />
                </div>

                {lastScrapeResult.autoHealTriggered ? (
                  <div className="p-3.5 rounded-xl bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs space-y-2">
                    <div className="flex items-center gap-1.5 font-bold text-amber-300">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Auto-Heal Protocol Succeeded (1.4s)</span>
                    </div>
                    <p className="leading-relaxed text-[11px]">
                      {lastScrapeResult.event?.summary_text || 
                        "Scraper Studio re-synthesized selectors to bypass DOM alteration. Data integrity 100% restored."}
                    </p>
                  </div>
                ) : lastScrapeResult.diffClassification === 'value_change' ? (
                  <div className="p-3.5 rounded-xl bg-blue-950/40 border border-blue-500/40 text-blue-200 text-xs space-y-1">
                    <span className="font-bold text-blue-300 block">Value Shift Detected</span>
                    <p className="leading-relaxed text-[11px]">
                      {lastScrapeResult.event?.summary_text || "Price value updated successfully."}
                    </p>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-200 text-xs">
                    <span className="font-bold text-emerald-300">All Tracked Fields Healthy</span>
                    <p className="text-[11px] mt-1 text-slate-300">
                      Schema baseline matches and all selectors resolved in {lastScrapeResult.snapshot?.execution_time_ms || 420}ms.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
