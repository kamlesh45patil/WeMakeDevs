import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X, Sparkles, Globe, Shield, Clock, Check, ArrowRight, Layers } from 'lucide-react';

const PRESETS = [
  {
    name: 'E-Commerce Product',
    url: 'http://localhost:3000/demo-target',
    fields: ['product_name', 'price', 'original_price', 'stock_status', 'seller_rating', 'specifications'],
    target_type: 'ecommerce'
  },
  {
    name: 'SaaS Pricing Tier',
    url: 'https://example-saas.com/pricing',
    fields: ['tier_name', 'monthly_price', 'seat_allowance', 'storage_limit', 'api_rate_limit', 'sla_guarantee'],
    target_type: 'saas_pricing'
  },
  {
    name: 'Real Estate Listing',
    url: 'https://realty-mock.internal/homes/bay-area-unit-4',
    fields: ['property_title', 'listing_price', 'bedrooms', 'bathrooms', 'square_feet', 'status'],
    target_type: 'real_estate'
  }
];

export const AddMonitorForm: React.FC = () => {
  const router = useRouter();
  const [name, setName] = useState('UltraWidget X-1000 Gaming Mouse');
  const [url, setUrl] = useState('http://localhost:3000/demo-target');
  const [fields, setFields] = useState<string[]>([
    'product_name',
    'price',
    'original_price',
    'stock_status',
    'seller_rating'
  ]);
  const [inputField, setInputField] = useState('');
  const [scheduleHours, setScheduleHours] = useState(6);
  const [targetType, setTargetType] = useState('ecommerce');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddField = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ('key' in e && e.key !== 'Enter' && e.key !== ',') return;
    e.preventDefault();
    const clean = inputField.trim().replace(/,/g, '');
    if (clean && !fields.includes(clean)) {
      setFields([...fields, clean]);
      setInputField('');
    }
  };

  const handleRemoveField = (fieldToRemove: string) => {
    setFields(fields.filter(f => f !== fieldToRemove));
  };

  const applyPreset = (preset: typeof PRESETS[0]) => {
    setName(preset.name);
    setUrl(preset.url);
    setFields(preset.fields);
    setTargetType(preset.target_type);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !url.trim() || fields.length === 0) {
      setError('Please provide a monitor name, target URL, and at least one tracked field.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch('/api/monitors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          url: url.trim(),
          fields,
          schedule_hours: scheduleHours,
          target_type: targetType
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create monitor');
      }

      router.push(`/monitors/${data.monitor.id}`);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      {/* Preset Quick Selectors */}
      <div className="mb-6">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5">
          Quick Start Template Presets:
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => applyPreset(preset)}
              className="text-left p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 hover:bg-slate-800/60 transition-all group"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-white group-hover:text-emerald-300">
                <span>{preset.name}</span>
                <Sparkles className="w-3.5 h-3.5 text-emerald-400 opacity-60 group-hover:opacity-100" />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {preset.fields.length} tracked schema fields
              </p>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-2xl bg-[#0d1117]/90 border border-slate-800/90 shadow-2xl shadow-black space-y-6">
        {error && (
          <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-sm">
            {error}
          </div>
        )}

        {/* Name */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Monitor Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Competitor Gaming Mouse Monitor"
            className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors text-sm"
            required
          />
        </div>

        {/* URL */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
              Target Web URL
            </label>
            <button
              type="button"
              onClick={() => setUrl('http://localhost:3000/demo-target')}
              className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1"
            >
              Use Built-In Demo Target (Recommended for Testing)
            </button>
          </div>
          <div className="relative">
            <Globe className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/product/123 or http://localhost:3000/demo-target"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors text-sm font-mono"
              required
            />
          </div>
        </div>

        {/* Tracked Fields (Tag Input) */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Tracked Schema Fields (Tag-Style Multi-Input)
          </label>
          <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 focus-within:border-emerald-500 transition-colors">
            <div className="flex flex-wrap gap-2 mb-2">
              {fields.map((field) => (
                <span
                  key={field}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-medium animate-fadeIn"
                >
                  <span>{field}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveField(field)}
                    className="text-emerald-400 hover:text-rose-300 ml-1"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={inputField}
                onChange={(e) => setInputField(e.target.value)}
                onKeyDown={handleAddField}
                placeholder="Type field name (e.g. price, stock_status) and press Enter"
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none py-1 font-mono"
              />
              <button
                type="button"
                onClick={handleAddField}
                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium"
              >
                Add Field
              </button>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5">
            Press Enter or comma to add each field. Scraper Studio will dynamically generate selectors for each field.
          </p>
        </div>

        {/* Schedule */}
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Execution Frequency (Cron Interval)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[1, 3, 6, 12, 24].map((hours) => (
              <button
                key={hours}
                type="button"
                onClick={() => setScheduleHours(hours)}
                className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 transition-all ${
                  scheduleHours === hours
                    ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300 glow-emerald'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Every {hours}h</span>
              </button>
            ))}
          </div>
        </div>

        {/* Info Card */}
        <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-start gap-3 text-xs text-slate-400">
          <Shield className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-slate-200">Self-Healing Enabled by Default:</span> If target markup changes or selectors break, ScrapeGuard will automatically invoke Bright Data Scraper Studio heal, restore data flow, and generate a Claude AI incident report.
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="px-4 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-white text-sm font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-semibold text-sm shadow-lg shadow-emerald-500/25 transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Initializing Scraper Studio...</span>
              </>
            ) : (
              <>
                <span>Launch & Monitor</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
