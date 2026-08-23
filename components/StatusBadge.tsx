import React from 'react';
import { MonitorStatus, EventType } from '@/lib/types';
import { ShieldCheck, ShieldAlert, Sparkles, RefreshCw, Activity, ArrowRightLeft } from 'lucide-react';

interface StatusBadgeProps {
  status: MonitorStatus | EventType;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
  className = ''
}) => {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5 font-medium',
    lg: 'px-3 py-1.5 text-sm gap-2 font-medium'
  }[size];

  switch (status) {
    case 'healthy':
      return (
        <span className={`inline-flex items-center rounded-full bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 ${sizeClasses} ${className}`}>
          {showIcon && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse glow-emerald" />}
          {showIcon && <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />}
          Healthy
        </span>
      );

    case 'healed':
      return (
        <span className={`inline-flex items-center rounded-full bg-amber-950/70 border border-amber-500/40 text-amber-300 ${sizeClasses} ${className}`}>
          {showIcon && <span className="w-2 h-2 rounded-full bg-amber-400 glow-amber" />}
          {showIcon && <Sparkles className="w-3.5 h-3.5 text-amber-400" />}
          Auto-Healed
        </span>
      );

    case 'broken':
    case 'structural_break':
      return (
        <span className={`inline-flex items-center rounded-full bg-rose-950/70 border border-rose-500/50 text-rose-300 ${sizeClasses} ${className}`}>
          {showIcon && <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping glow-rose" />}
          {showIcon && <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />}
          {status === 'structural_break' ? 'Structural Break' : 'Broken'}
        </span>
      );

    case 'value_change':
      return (
        <span className={`inline-flex items-center rounded-full bg-blue-950/70 border border-blue-500/40 text-blue-300 ${sizeClasses} ${className}`}>
          {showIcon && <ArrowRightLeft className="w-3.5 h-3.5 text-blue-400" />}
          Value Update
        </span>
      );

    case 'scraping':
      return (
        <span className={`inline-flex items-center rounded-full bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 ${sizeClasses} ${className}`}>
          {showIcon && <RefreshCw className="w-3.5 h-3.5 text-cyan-400 animate-spin" />}
          Scraping...
        </span>
      );

    case 'initial_run':
      return (
        <span className={`inline-flex items-center rounded-full bg-slate-800/80 border border-slate-600 text-slate-300 ${sizeClasses} ${className}`}>
          {showIcon && <Activity className="w-3.5 h-3.5 text-slate-400" />}
          Baseline Run
        </span>
      );

    default:
      return (
        <span className={`inline-flex items-center rounded-full bg-slate-800 text-slate-300 ${sizeClasses} ${className}`}>
          {status}
        </span>
      );
  }
};
