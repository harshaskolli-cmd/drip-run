import React from 'react';
import { motion } from 'framer-motion';
import { Crown, Sparkles, Volume2, VolumeX, Zap } from 'lucide-react';
import { type RankInfo, type ThemeId } from '../data/gameData';
import { Odometer } from './Odometer';
import { ThemeSwitcher } from './ThemeSwitcher';

interface FloatingHUDProps {
  cash: number;
  aura: number;
  energy: number;
  maxEnergy: number;
  rank: RankInfo;
  theme: ThemeId;
  customAccent: string | null;
  soundEnabled: boolean;
  payoutBoost: number;
  walletRef?: React.RefObject<HTMLDivElement | null>;
  onThemeChange: (theme: ThemeId) => void;
  onCustomAccentChange: (hex: string | null) => void;
  onToggleSound: () => void;
  onLogoClick: () => void;
  onRankClick: () => void;
}

export const FloatingHUD: React.FC<FloatingHUDProps> = ({
  cash,
  aura,
  energy,
  maxEnergy,
  rank,
  theme,
  customAccent,
  soundEnabled,
  payoutBoost,
  walletRef,
  onThemeChange,
  onCustomAccentChange,
  onToggleSound,
  onLogoClick,
  onRankClick,
}) => {
  const energyPct = Math.max(0, Math.min(100, Math.round((energy / maxEnergy) * 100)));

  return (
    <header className="sticky top-2.5 z-40 px-3 sm:px-5 max-w-6xl mx-auto w-full">
      <div className="glass-strong rounded-[26px] px-3 py-2 sm:px-4 sm:py-2.5 flex flex-col gap-2">
        {/* Top Row */}
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={onLogoClick}
            className="flex items-center gap-2 group shrink-0"
            title="Return to Cinematic Hub"
          >
            <motion.div
              whileTap={{ scale: 0.9 }}
              className="w-8 h-8 rounded-xl flex items-center justify-center font-syne font-extrabold text-xs shadow-md"
              style={{
                background: 'var(--chrome)',
                color: theme === 'editorial' || theme === 'matcha' ? '#FFFFFF' : '#08080C',
              }}
            >
              D/
            </motion.div>
            <div className="text-left">
              <span className="font-syne font-extrabold text-sm sm:text-base tracking-tight block leading-none">
                DRIP//RUN
              </span>
              <span className="text-[9px] font-mono-num uppercase tracking-[0.2em] hidden sm:block mt-0.5" style={{ color: 'var(--text-muted)' }}>
                EDITION 2.0
              </span>
            </div>
          </button>

          <div className="flex items-center gap-1.5">
            <motion.button
              whileTap={{ scale: 0.88 }}
              onClick={onToggleSound}
              className="glass-card w-8 h-8 rounded-full flex items-center justify-center"
              style={{ color: soundEnabled ? 'var(--text)' : 'var(--text-muted)' }}
              aria-label="Toggle Sound"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </motion.button>
            <ThemeSwitcher
              theme={theme}
              customAccent={customAccent}
              onChange={onThemeChange}
              onCustomAccentChange={onCustomAccentChange}
            />
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {/* Cash */}
          <div
            ref={walletRef}
            className="rounded-2xl px-2 py-1.5 sm:px-3 sm:py-2 flex flex-col justify-center"
            style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[8px] sm:text-[9px] font-bold tracking-[0.14em] uppercase" style={{ color: 'var(--text-muted)' }}>
                Cash
              </span>
              {payoutBoost > 0 && (
                <span className="text-[8px] sm:text-[9px] font-mono-num font-bold hidden xs:inline" style={{ color: 'var(--success)' }}>
                  +{Math.round(payoutBoost * 100)}%
                </span>
              )}
            </div>
            <div className="text-xs sm:text-base font-extrabold leading-tight truncate">
              <Odometer value={cash} prefix="₹" format="inr" />
            </div>
          </div>

          {/* Aura */}
          <div
            className="rounded-2xl px-2 py-1.5 sm:px-3 sm:py-2 flex flex-col justify-center"
            style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}
          >
            <span className="text-[8px] sm:text-[9px] font-bold tracking-[0.14em] uppercase flex items-center gap-0.5" style={{ color: 'var(--text-muted)' }}>
              <Sparkles className="w-2.5 h-2.5" style={{ color: 'var(--accent)' }} />
              Aura
            </span>
            <div className="text-xs sm:text-base font-extrabold leading-tight truncate" style={{ color: 'var(--accent)' }}>
              <Odometer value={aura} prefix="+" format="inr" />
            </div>
          </div>

          {/* Energy */}
          <div
            className="rounded-2xl px-2 py-1.5 sm:px-3 sm:py-2 flex flex-col justify-center"
            style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}
          >
            <span className="text-[8px] sm:text-[9px] font-bold tracking-[0.14em] uppercase flex items-center gap-0.5" style={{ color: 'var(--text-muted)' }}>
              <Zap className="w-2.5 h-2.5" style={{ color: energyPct < 25 ? 'var(--danger)' : 'var(--accent-2)' }} />
              NRG
            </span>
            <div className="flex items-center gap-1.5">
              <Odometer value={energyPct} suffix="%" className="text-xs sm:text-base font-extrabold leading-tight" />
              <div className="flex-1 h-1.5 rounded-full overflow-hidden hidden sm:block" style={{ background: 'var(--border)' }}>
                <motion.div
                  animate={{ width: `${energyPct}%` }}
                  transition={{ type: 'spring', stiffness: 160, damping: 22 }}
                  className="h-full rounded-full"
                  style={{
                    background:
                      energyPct < 25
                        ? 'var(--danger)'
                        : 'linear-gradient(90deg, var(--accent), var(--accent-2))',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Status Rank */}
          <button
            onClick={onRankClick}
            className="rounded-2xl px-2 py-1.5 sm:px-3 sm:py-2 flex flex-col justify-center text-left transition-transform active:scale-95"
            style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-[8px] sm:text-[9px] font-bold tracking-[0.14em] uppercase flex items-center gap-0.5" style={{ color: 'var(--text-muted)' }}>
                <Crown className="w-2.5 h-2.5" style={{ color: 'var(--gold)' }} />
                Rank
              </span>
              <span className="text-[8px] font-mono-num hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
                {rank.progress}%
              </span>
            </div>
            <div className="text-xs sm:text-base font-extrabold leading-tight truncate text-chrome">
              {rank.name}
            </div>
          </button>
        </div>
      </div>
    </header>
  );
};
