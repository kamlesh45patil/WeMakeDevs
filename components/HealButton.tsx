import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Sparkles, RefreshCw, CheckCircle2 } from 'lucide-react';

interface HealButtonProps {
  monitorId: string;
  onHealed?: (data: any) => void;
  className?: string;
}

export const HealButton: React.FC<HealButtonProps> = ({
  monitorId,
  onHealed,
  className = ''
}) => {
  const [isHealing, setIsHealing] = useState(false);
  const [healSuccess, setHealSuccess] = useState(false);

  const triggerConfetti = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#00e08f', '#fbbf24', '#38bdf8', '#a855f7']
      });
    } catch {}
  };

  const handleHeal = async () => {
    try {
      setIsHealing(true);
      setHealSuccess(false);
      const res = await fetch(`/api/monitors/${monitorId}/heal`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success) {
        setHealSuccess(true);
        triggerConfetti();
        if (onHealed) onHealed(data);
        setTimeout(() => setHealSuccess(false), 4000);
      }
    } catch (err) {
      console.error('Heal request failed:', err);
    } finally {
      setIsHealing(false);
    }
  };

  return (
    <button
      onClick={handleHeal}
      disabled={isHealing}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs tracking-wide shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 transition-all active:scale-95 disabled:opacity-50 ${className}`}
      title="Trigger Bright Data Scraper Studio heal sequence"
    >
      {isHealing ? (
        <>
          <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
          <span>Synthesizing Selectors...</span>
        </>
      ) : healSuccess ? (
        <>
          <CheckCircle2 className="w-4 h-4 text-slate-950 animate-bounce" />
          <span>Scraper Studio Healed!</span>
        </>
      ) : (
        <>
          <Sparkles className="w-4 h-4 text-slate-950" />
          <span>Force Self-Heal</span>
        </>
      )}
    </button>
  );
};
