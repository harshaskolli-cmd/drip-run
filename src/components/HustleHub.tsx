import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Briefcase,
  Code2,
  Coffee,
  Dices,
  Dumbbell,
  Flame,
  Play,
  RefreshCcw,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  type GameState,
  HUSTLE_TASKS,
  type HustleTask,
  formatINR,
  getEquippedBoosts,
} from '../data/gameData';

interface HustleHubProps {
  mode: 'arena' | 'hustle';
  state: GameState;
  onBack: () => void;
  onStartTask: (task: HustleTask, actualEnergyCost: number) => void;
  onBuyRecovery: () => void;
  onFreeRest: () => void;
  onSneakerFlip: (stake: number) => { won: boolean; payout: number };
  onFlipTickSfx: (i: number) => void;
  onFlipResultSfx: (won: boolean) => void;
}

const FLIP_STAKES = [1000, 2500, 5000];

export const HustleHub: React.FC<HustleHubProps> = ({
  mode,
  state,
  onBack,
  onStartTask,
  onBuyRecovery,
  onFreeRest,
  onSneakerFlip,
  onFlipTickSfx,
  onFlipResultSfx,
}) => {
  const boosts = getEquippedBoosts(state.avatar);
  const [stake, setStake] = useState(2500);
  const [flipping, setFlipping] = useState(false);
  const [flipFace, setFlipFace] = useState<'READY' | 'COP' | 'DROP' | '3X WIN' | 'BRICK'>('READY');
  const [flipResult, setFlipResult] = useState<{ won: boolean; payout: number; stake: number } | null>(null);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, []);

  const restSecondsLeft = Math.max(0, Math.ceil((state.restCooldownUntil - now) / 1000));

  const renderIcon = (icon: HustleTask['icon']) => {
    switch (icon) {
      case 'dumbbell':
        return <Dumbbell className="w-5 h-5" />;
      case 'code':
        return <Code2 className="w-5 h-5" />;
      case 'briefcase':
        return <Briefcase className="w-5 h-5" />;
      default:
        return <Zap className="w-5 h-5" />;
    }
  };

  const handleFlip = () => {
    if (flipping || state.cash < stake || state.energy < 10) return;
    setFlipping(true);
    setFlipResult(null);

    let tick = 0;
    const interval = window.setInterval(() => {
      tick += 1;
      setFlipFace(tick % 2 === 0 ? 'COP' : 'DROP');
      onFlipTickSfx(tick);
      if (tick >= 11) {
        window.clearInterval(interval);
        const res = onSneakerFlip(stake);
        setFlipFace(res.won ? '3X WIN' : 'BRICK');
        setFlipResult({ ...res, stake });
        setFlipping(false);
        onFlipResultSfx(res.won);
      }
    }, 115);
  };

  const orderedTasks = [...HUSTLE_TASKS].sort((a, b) =>
    a.zone === mode && b.zone !== mode ? -1 : a.zone !== mode && b.zone === mode ? 1 : 0
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="px-3 sm:px-5 pt-3 pb-24 max-w-6xl mx-auto space-y-4"
    >
      {/* Zone Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onBack}
            className="glass-card w-10 h-10 rounded-full flex items-center justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
          </motion.button>
          <div>
            <div className="text-[10px] font-mono-num uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
              {mode === 'arena' ? 'ZONE 01 • STAMINA & GRIND' : 'ZONE 02 • CASH & ODDS'}
            </div>
            <h2 className="font-syne font-extrabold text-2xl sm:text-3xl leading-tight">
              {mode === 'arena' ? 'The Arena' : 'Hustle Hub'}
            </h2>
          </div>
        </div>
        {boosts.payoutBoost > 0 && (
          <div
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono-num font-bold"
            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            +{Math.round(boosts.payoutBoost * 100)}% PAY • -{Math.round(boosts.energySave * 100)}% NRG
          </div>
        )}
      </div>

      {/* Recovery Bento Strip (Featured first in The Arena) */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${mode === 'arena' ? 'order-first' : ''}`}>
        <div className="glass-card rounded-[26px] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 text-white"
              style={{ background: 'linear-gradient(135deg, #22C55E, #10B981)' }}
            >
              <Coffee className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm">Cold Brew & Recovery</div>
              <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                Restore +45% Energy instantly
              </div>
            </div>
          </div>
          <motion.button
            whileTap={{ scale: 0.94 }}
            disabled={state.cash < 180 || state.energy >= state.maxEnergy}
            onClick={onBuyRecovery}
            className="px-4 py-2 rounded-full font-mono-num font-bold text-xs shrink-0 disabled:opacity-40"
            style={{
              background: 'var(--text)',
              color: 'var(--bg)',
            }}
          >
            ₹180
          </motion.button>
        </div>

        <div className="glass-card rounded-[26px] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 text-white"
              style={{ background: 'linear-gradient(135deg, #38BDF8, #6366F1)' }}
            >
              <RefreshCcw className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm">Arena Stretch Break</div>
              <div className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                Free +30% Energy reset
              </div>
            </div>
          </div>
          <motion.button
            whileTap={{ scale: 0.94 }}
            disabled={restSecondsLeft > 0 || state.energy >= state.maxEnergy}
            onClick={onFreeRest}
            className="px-4 py-2 rounded-full font-mono-num font-bold text-xs shrink-0 disabled:opacity-45"
            style={{
              background: restSecondsLeft > 0 ? 'var(--surface-subtle)' : 'var(--accent)',
              color: restSecondsLeft > 0 ? 'var(--text-muted)' : 'var(--accent-ink)',
            }}
          >
            {restSecondsLeft > 0 ? `${restSecondsLeft}s` : 'FREE'}
          </motion.button>
        </div>
      </div>

      {/* Main Hustle Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {orderedTasks.map((task) => {
          const actualCost = Math.max(6, Math.round(task.energyCost * (1 - boosts.energySave)));
          const boostedBase = Math.round(task.basePayout * (1 + boosts.payoutBoost));
          const canRun = state.energy >= actualCost;

          return (
            <motion.div
              key={task.id}
              whileHover={{ y: -3 }}
              className="glass-strong rounded-[30px] p-5 flex flex-col justify-between gap-4 relative overflow-hidden"
            >
              <div
                className="absolute -right-8 -top-8 w-28 h-28 rounded-full pointer-events-none opacity-20"
                style={{ background: task.accent, filter: 'blur(24px)' }}
              />

              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-lg"
                    style={{ background: task.accent }}
                  >
                    {renderIcon(task.icon)}
                  </div>
                  <span
                    className="px-2.5 py-1 rounded-full text-[9px] font-mono-num font-bold uppercase tracking-wider"
                    style={{ background: 'var(--surface-subtle)', color: 'var(--text-muted)' }}
                  >
                    {task.tag}
                  </span>
                </div>

                <h3 className="font-syne font-extrabold text-xl leading-tight">{task.title}</h3>
                <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {task.subtitle}
                </p>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-2xl p-2.5" style={{ background: 'var(--surface-subtle)' }}>
                    <div className="text-[9px] uppercase font-bold" style={{ color: 'var(--text-muted)' }}>
                      Energy
                    </div>
                    <div className="font-mono-num font-bold text-sm flex items-center gap-1 mt-0.5">
                      <Zap className="w-3.5 h-3.5" style={{ color: task.accent }} />
                      -{actualCost}%
                    </div>
                  </div>
                  <div className="rounded-2xl p-2.5" style={{ background: 'var(--surface-subtle)' }}>
                    <div className="text-[9px] uppercase font-bold" style={{ color: 'var(--text-muted)' }}>
                      Est. Pay
                    </div>
                    <div className="font-mono-num font-bold text-sm mt-0.5" style={{ color: 'var(--success)' }}>
                      {formatINR(boostedBase)}+
                    </div>
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  disabled={!canRun}
                  onClick={() => onStartTask(task, actualCost)}
                  className="w-full py-3.5 rounded-full font-display font-bold text-sm flex items-center justify-center gap-2 relative overflow-hidden sheen-overlay disabled:opacity-40"
                  style={{
                    background: 'var(--accent)',
                    color: 'var(--accent-ink)',
                    boxShadow: canRun ? 'var(--accent-glow)' : undefined,
                  }}
                >
                  <Play className="w-4 h-4 fill-current" />
                  {canRun ? 'Run Hustle' : 'Need Energy'}
                </motion.button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* High-Risk Sneaker Flip Card */}
      <section className="glass-strong rounded-[32px] p-5 sm:p-6 relative overflow-hidden">
        <div
          className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full pointer-events-none opacity-25"
          style={{ background: '#F43F5E', filter: 'blur(34px)' }}
        />

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center relative z-10">
          <div className="md:col-span-7 space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[9px] font-mono-num font-bold uppercase text-white bg-rose-600">
                HIGH RISK • 40% ODDS
              </span>
              <span className="text-[10px] font-mono-num uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                -10% NRG
              </span>
            </div>

            <h3 className="font-syne font-extrabold text-2xl sm:text-3xl leading-tight">
              High-Risk Sneaker Flip
            </h3>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Buy a backdoor deadstock pair and flip it before the hype window closes.{' '}
              <strong style={{ color: 'var(--text)' }}>40% chance to 3× your stake</strong> — or take the brick.
            </p>

            {/* Stake selector */}
            <div className="flex flex-wrap gap-2 pt-1">
              {FLIP_STAKES.map((amt) => {
                const active = stake === amt;
                return (
                  <button
                    key={amt}
                    onClick={() => setStake(amt)}
                    disabled={flipping}
                    className="px-4 py-2 rounded-full font-mono-num font-bold text-xs transition-all"
                    style={{
                      background: active ? 'var(--text)' : 'var(--surface-subtle)',
                      color: active ? 'var(--bg)' : 'var(--text)',
                      border: `1px solid ${active ? 'var(--text)' : 'var(--border)'}`,
                    }}
                  >
                    {formatINR(amt)} → {formatINR(amt * 3)}
                  </button>
                );
              })}
            </div>

            <div className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
              Record: {state.flipsWon} Won / {state.flipsPlayed} Flips
            </div>
          </div>

          <div className="md:col-span-5 flex flex-col items-center gap-3">
            <motion.div
              animate={
                flipping
                  ? { rotateY: [0, 180, 360, 540, 720], scale: [1, 1.08, 1] }
                  : flipResult?.won
                    ? { scale: [0.95, 1.12, 1], rotate: [0, -4, 4, 0] }
                    : { scale: 1, rotateY: 0 }
              }
              transition={{ duration: flipping ? 1.25 : 0.45 }}
              className="w-full h-32 rounded-[26px] flex flex-col items-center justify-center border-2"
              style={{
                background:
                  flipFace === '3X WIN'
                    ? 'linear-gradient(135deg, rgba(16,185,129,0.28), rgba(52,211,153,0.12))'
                    : flipFace === 'BRICK'
                      ? 'linear-gradient(135deg, rgba(225,29,72,0.28), rgba(159,18,57,0.12))'
                      : 'var(--surface-subtle)',
                borderColor:
                  flipFace === '3X WIN'
                    ? '#34D399'
                    : flipFace === 'BRICK'
                      ? '#FB7185'
                      : 'var(--border-strong)',
              }}
            >
              <Dices className="w-7 h-7 mb-1.5" style={{ color: flipFace === '3X WIN' ? '#34D399' : flipFace === 'BRICK' ? '#FB7185' : 'var(--accent)' }} />
              <div className="font-syne font-extrabold text-2xl tracking-wider">{flipFace}</div>
              <AnimatePresence>
                {flipResult && !flipping && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-mono-num text-xs font-bold mt-0.5"
                    style={{ color: flipResult.won ? 'var(--success)' : 'var(--danger)' }}
                  >
                    {flipResult.won ? `+${formatINR(flipResult.payout)} PROFIT` : `-${formatINR(flipResult.stake)} LOST`}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            <motion.button
              whileTap={{ scale: 0.95 }}
              disabled={flipping || state.cash < stake || state.energy < 10}
              onClick={handleFlip}
              className="w-full py-3.5 rounded-full font-syne font-extrabold text-sm tracking-wide flex items-center justify-center gap-2 disabled:opacity-40"
              style={{
                background: 'linear-gradient(135deg, #F43F5E, #E11D48)',
                color: '#FFFFFF',
                boxShadow: '0 10px 28px -8px rgba(244,63,94,0.55)',
              }}
            >
              <Flame className="w-4 h-4" />
              {flipping
                ? 'Flipping Pair...'
                : state.cash < stake
                  ? 'Insufficient Cash'
                  : `Flip ${formatINR(stake)} for 3×`}
            </motion.button>
          </div>
        </div>
      </section>
    </motion.div>
  );
};
