import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Play, RotateCcw, Sparkles, Trophy, X, Zap } from 'lucide-react';
import { type AvatarConfig, type HustleTask, type ThemeId, formatINR } from '../data/gameData';
import { Avatar25D } from './Avatar25D';

interface FlyingParticle {
  id: number;
  label: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  color: string;
}

interface ReflexMiniGameProps {
  task: HustleTask;
  avatar: AvatarConfig;
  theme: ThemeId;
  payoutBoost: number;
  actualEnergyCost: number;
  walletRef?: React.RefObject<HTMLDivElement | null>;
  onFinish: (result: { earned: number; hits: number; perfects: number; maxCombo: number; task: HustleTask }) => void;
  onClose: () => void;
  onHitSfx: (combo: number, perfect: boolean) => void;
  onMissSfx: () => void;
  onWinSfx: () => void;
}

const GAME_DURATION = 10000; // 10 seconds

export const ReflexMiniGame: React.FC<ReflexMiniGameProps> = ({
  task,
  avatar,
  theme,
  payoutBoost,
  actualEnergyCost,
  walletRef,
  onFinish,
  onClose,
  onHitSfx,
  onMissSfx,
  onWinSfx,
}) => {
  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready');
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [cursor, setCursor] = useState(0); // 0..100
  const [targetCenter, setTargetCenter] = useState(62); // 0..100
  const [targetWidth, setTargetWidth] = useState(24);
  const [combo, setCombo] = useState(0);
  const [hits, setHits] = useState(0);
  const [earnedLive, setEarnedLive] = useState(0);
  const [callout, setCallout] = useState<{ id: number; text: string; color: string } | null>(null);
  const [avatarMood, setAvatarMood] = useState<'focus' | 'celebrate' | 'miss'>('focus');
  const [shakeKey, setShakeKey] = useState(0);
  const [particles, setParticles] = useState<FlyingParticle[]>([]);
  const [finalResult, setFinalResult] = useState<{
    earned: number;
    base: number;
    comboBonus: number;
    gearBonus: number;
    hits: number;
    perfects: number;
    maxCombo: number;
  } | null>(null);

  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef(0);
  const posRef = useRef(8);
  const dirRef = useRef(1);
  const lastFrameRef = useRef(0);
  const comboRef = useRef(0);
  const hitsRef = useRef(0);
  const perfectsRef = useRef(0);
  const maxComboRef = useRef(0);
  const earnedRef = useRef(0);
  const finishedRef = useRef(false);
  const particleIdRef = useRef(0);

  const getMultiplier = (c: number) => {
    if (c >= 7) return 4;
    if (c >= 5) return 3;
    if (c >= 3) return 2;
    if (c >= 1) return 1.5;
    return 1;
  };

  const spawnFlyingMoney = useCallback(
    (label: string, color: string) => {
      const trackRect = trackRef.current?.getBoundingClientRect();
      const walletRect = walletRef?.current?.getBoundingClientRect();
      const startX = trackRect ? trackRect.left + trackRect.width * (posRef.current / 100) : window.innerWidth / 2;
      const startY = trackRect ? trackRect.top : window.innerHeight * 0.55;
      const endX = walletRect ? walletRect.left + walletRect.width / 2 : window.innerWidth * 0.25;
      const endY = walletRect ? walletRect.top + walletRect.height / 2 : 52;
      const id = ++particleIdRef.current;
      setParticles((prev) => [...prev, { id, label, startX, startY, endX, endY, color }]);
      window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => p.id !== id));
      }, 780);
    },
    [walletRef]
  );

  const randomizeTarget = useCallback((currentCombo: number) => {
    const width = Math.max(13, 25 - Math.min(currentCombo, 7) * 1.6);
    const center = 18 + Math.random() * 64;
    setTargetWidth(width);
    setTargetCenter(center);
  }, []);

  const endGame = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const base = Math.round(task.basePayout * (0.35 + Math.min(hitsRef.current, 10) * 0.08));
    const comboRaw = earnedRef.current;
    const gearBonus = Math.round((base + comboRaw) * payoutBoost);
    const total = Math.round(base + comboRaw + gearBonus);

    setFinalResult({
      earned: total,
      base,
      comboBonus: comboRaw,
      gearBonus,
      hits: hitsRef.current,
      perfects: perfectsRef.current,
      maxCombo: maxComboRef.current,
    });
    setPhase('done');
    setAvatarMood(hitsRef.current > 0 ? 'celebrate' : 'miss');
    onWinSfx();
    onFinish({
      earned: total,
      hits: hitsRef.current,
      perfects: perfectsRef.current,
      maxCombo: maxComboRef.current,
      task,
    });
  }, [onFinish, onWinSfx, payoutBoost, task]);

  const startGame = () => {
    finishedRef.current = false;
    posRef.current = 6;
    dirRef.current = 1;
    comboRef.current = 0;
    hitsRef.current = 0;
    perfectsRef.current = 0;
    maxComboRef.current = 0;
    earnedRef.current = 0;
    setCursor(6);
    setCombo(0);
    setHits(0);
    setEarnedLive(0);
    setTimeLeft(GAME_DURATION);
    setFinalResult(null);
    setAvatarMood('focus');
    randomizeTarget(0);
    startTimeRef.current = performance.now();
    lastFrameRef.current = performance.now();
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;

    const loop = (now: number) => {
      const dt = Math.min(48, now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;
      const elapsed = now - startTimeRef.current;
      const remain = Math.max(0, GAME_DURATION - elapsed);
      setTimeLeft(remain);

      // Speed escalates smoothly with combo & difficulty
      const diffSpeed = task.difficulty === 'Pro' ? 88 : task.difficulty === 'Sharp' ? 76 : 64;
      const speed = diffSpeed + Math.min(comboRef.current, 7) * 9.5;
      let nextPos = posRef.current + dirRef.current * speed * dt;
      if (nextPos >= 98) {
        nextPos = 98;
        dirRef.current = -1;
      } else if (nextPos <= 2) {
        nextPos = 2;
        dirRef.current = 1;
      }
      posRef.current = nextPos;
      setCursor(nextPos);

      if (remain <= 0) {
        endGame();
        return;
      }
      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [endGame, phase, task.difficulty]);

  const handleTap = useCallback(() => {
    if (phase !== 'playing') return;
    const dist = Math.abs(posRef.current - targetCenter);
    const half = targetWidth / 2;
    const perfectHalf = Math.max(4.5, targetWidth * 0.24);

    if (dist <= half) {
      const isPerfect = dist <= perfectHalf;
      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      hitsRef.current += 1;
      if (isPerfect) perfectsRef.current += 1;
      if (nextCombo > maxComboRef.current) maxComboRef.current = nextCombo;

      const mult = getMultiplier(nextCombo);
      const gain = Math.round((isPerfect ? task.basePayout * 0.22 : task.basePayout * 0.13) * mult);
      earnedRef.current += gain;

      setCombo(nextCombo);
      setHits(hitsRef.current);
      setEarnedLive(earnedRef.current);
      setCallout({
        id: Date.now(),
        text: isPerfect ? `PERFECT! +₹${gain}` : `NICE! +₹${gain}`,
        color: isPerfect ? '#FBBF24' : '#34D399',
      });
      setAvatarMood('celebrate');
      window.setTimeout(() => setAvatarMood((m) => (m === 'celebrate' ? 'focus' : m)), 380);
      setShakeKey((k) => k + 1);
      onHitSfx(nextCombo, isPerfect);
      spawnFlyingMoney(`+₹${gain}`, isPerfect ? '#FBBF24' : '#34D399');
      randomizeTarget(nextCombo);
    } else {
      comboRef.current = 0;
      setCombo(0);
      setCallout({
        id: Date.now(),
        text: 'MISS!',
        color: '#FB7185',
      });
      setAvatarMood('miss');
      window.setTimeout(() => setAvatarMood((m) => (m === 'miss' ? 'focus' : m)), 320);
      setShakeKey((k) => k + 1);
      onMissSfx();
    }
  }, [onHitSfx, onMissSfx, phase, randomizeTarget, spawnFlyingMoney, targetCenter, targetWidth, task.basePayout]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (phase === 'ready') startGame();
        else if (phase === 'playing') handleTap();
      }
      if (e.code === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const multiplier = getMultiplier(combo);
  const timePct = (timeLeft / GAME_DURATION) * 100;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/60 backdrop-blur-md"
    >
      {/* Flying +₹ particles traveling to HUD Wallet */}
      <div className="fixed inset-0 pointer-events-none z-[70]">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            initial={{ x: p.startX, y: p.startY, scale: 1.25, opacity: 1 }}
            animate={{
              x: p.endX,
              y: p.endY,
              scale: 0.65,
              opacity: [1, 1, 0.2],
            }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="fixed -translate-x-1/2 -translate-y-1/2 font-mono-num font-extrabold text-sm sm:text-base drop-shadow-lg whitespace-nowrap"
            style={{ color: p.color }}
          >
            {p.label}
          </motion.div>
        ))}
      </div>

      <motion.div
        key={shakeKey > 0 ? 'shake' : 'normal'}
        animate={
          shakeKey > 0 && phase === 'playing'
            ? { x: [0, -5, 5, -3, 0], y: [0, -3, 2, 0] }
            : { x: 0, y: 0 }
        }
        transition={{ duration: 0.18 }}
        className="w-full max-w-lg glass-strong rounded-[34px] p-5 sm:p-6 relative overflow-hidden"
        style={{ borderColor: 'var(--border-strong)' }}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 glass-card w-9 h-9 rounded-full flex items-center justify-center z-20"
          aria-label="Close Mini-Game"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="mb-3 pr-10">
          <div className="text-[10px] font-mono-num uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
            {task.tag} • 10S REFLEX RUN
          </div>
          <h3 className="font-syne font-extrabold text-2xl leading-tight">{task.title}</h3>
        </div>

        {/* Avatar Reaction Stage */}
        <div className="relative flex items-center justify-between gap-3 rounded-[26px] p-3 mb-4 overflow-hidden" style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}>
          <div className="flex flex-col gap-1 z-10">
            <div className="text-[10px] font-mono-num uppercase" style={{ color: 'var(--text-muted)' }}>
              Live Payout
            </div>
            <div className="font-mono-num font-extrabold text-2xl sm:text-3xl leading-none">
              {formatINR(phase === 'done' && finalResult ? finalResult.earned : task.basePayout * 0.35 + earnedLive)}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold flex items-center gap-1"
                style={{
                  background: combo >= 3 ? '#F59E0B' : 'var(--accent-soft)',
                  color: combo >= 3 ? '#09090D' : 'var(--accent)',
                }}
              >
                <Flame className="w-3 h-3" />
                {multiplier}× COMBO
              </span>
              {payoutBoost > 0 && (
                <span className="text-[10px] font-mono-num font-bold" style={{ color: 'var(--success)' }}>
                  +{Math.round(payoutBoost * 100)}% DRIP
                </span>
              )}
            </div>
          </div>

          <div className="shrink-0 -my-4 -mr-1">
            <Avatar25D
              avatar={avatar}
              theme={theme}
              size={96}
              mood={avatarMood}
              showShadow={false}
              showAura={combo >= 3}
            />
          </div>

          {/* Floating Callout */}
          <AnimatePresence>
            {callout && phase === 'playing' && (
              <motion.div
                key={callout.id}
                initial={{ opacity: 0, y: 12, scale: 0.7 }}
                animate={{ opacity: 1, y: -6, scale: 1.05 }}
                exit={{ opacity: 0, y: -26, scale: 0.9 }}
                transition={{ duration: 0.38 }}
                className="absolute left-1/2 top-4 -translate-x-1/2 font-syne font-extrabold text-lg sm:text-xl tracking-wide drop-shadow-lg pointer-events-none z-20"
                style={{ color: callout.color }}
              >
                {callout.text}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Phase UI */}
        {phase === 'ready' && (
          <div className="space-y-4 text-center py-2">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl p-2.5" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[9px] uppercase font-bold" style={{ color: 'var(--text-muted)' }}>Cost</div>
                <div className="font-mono-num font-bold text-sm flex items-center justify-center gap-0.5">
                  <Zap className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                  {actualEnergyCost}%
                </div>
              </div>
              <div className="rounded-2xl p-2.5" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[9px] uppercase font-bold" style={{ color: 'var(--text-muted)' }}>Base Pay</div>
                <div className="font-mono-num font-bold text-sm">{formatINR(task.basePayout)}</div>
              </div>
              <div className="rounded-2xl p-2.5" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[9px] uppercase font-bold" style={{ color: 'var(--text-muted)' }}>Difficulty</div>
                <div className="font-mono-num font-bold text-sm">{task.difficulty}</div>
              </div>
            </div>

            <p className="text-xs sm:text-sm px-2" style={{ color: 'var(--text-muted)' }}>
              Tap <strong style={{ color: 'var(--text)' }}>STRIKE</strong> (or hit <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/20 text-[10px]">SPACE</kbd>) when the marker crosses the glowing sweet spot. Chain hits for up to <strong style={{ color: 'var(--gold)' }}>4× Combo</strong>!
            </p>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={startGame}
              className="w-full py-4 rounded-full font-syne font-extrabold text-base flex items-center justify-center gap-2 sheen-overlay relative overflow-hidden"
              style={{
                background: 'var(--accent)',
                color: 'var(--accent-ink)',
                boxShadow: 'var(--accent-glow)',
              }}
            >
              <Play className="w-5 h-5 fill-current" />
              Start 10s Run
            </motion.button>
          </div>
        )}

        {phase === 'playing' && (
          <div className="space-y-4">
            {/* Timer Bar */}
            <div>
              <div className="flex justify-between text-xs font-mono-num font-bold mb-1.5">
                <span style={{ color: timeLeft < 3000 ? 'var(--danger)' : 'var(--text-muted)' }}>
                  {(timeLeft / 1000).toFixed(1)}s LEFT
                </span>
                <span>
                  HITS: {hits} • {combo} STREAK
                </span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                <div
                  className="h-full rounded-full transition-[width] duration-75"
                  style={{
                    width: `${timePct}%`,
                    background:
                      timeLeft < 3000
                        ? 'var(--danger)'
                        : 'linear-gradient(90deg, var(--accent), var(--accent-2))',
                  }}
                />
              </div>
            </div>

            {/* Sporty Timing Reflex Track */}
            <div
              ref={trackRef}
              onPointerDown={handleTap}
              className="relative h-16 rounded-[22px] overflow-hidden cursor-pointer select-none border-2"
              style={{
                background: 'rgba(10,10,16,0.55)',
                borderColor: 'var(--border-strong)',
              }}
            >
              {/* Tick marks */}
              <div className="absolute inset-0 flex justify-between px-4 items-center opacity-20 pointer-events-none">
                {Array.from({ length: 13 }).map((_, i) => (
                  <div key={i} className="w-0.5 h-5 bg-white rounded-full" />
                ))}
              </div>

              {/* Sweet Spot Zone */}
              <div
                className="absolute top-1.5 bottom-1.5 rounded-2xl transition-all duration-150"
                style={{
                  left: `${targetCenter - targetWidth / 2}%`,
                  width: `${targetWidth}%`,
                  background: 'linear-gradient(180deg, rgba(52,211,153,0.45), rgba(16,185,129,0.72))',
                  border: '2px solid #6EE7B7',
                  boxShadow: '0 0 24px rgba(52,211,153,0.5)',
                }}
              >
                {/* Inner Perfect Core */}
                <div
                  className="absolute top-1 bottom-1 left-1/2 -translate-x-1/2 rounded-xl"
                  style={{
                    width: '34%',
                    background: 'linear-gradient(180deg, #FEF08A, #F59E0B)',
                    boxShadow: '0 0 18px rgba(251,191,36,0.9)',
                  }}
                />
              </div>

              {/* Sweeping Marker */}
              <div
                className="absolute top-0 bottom-0 w-2.5 -translate-x-1/2 rounded-full pointer-events-none"
                style={{
                  left: `${cursor}%`,
                  background: '#FFFFFF',
                  boxShadow: '0 0 18px #FFFFFF, 0 0 32px var(--accent)',
                }}
              />
            </div>

            {/* Big Tactile Strike Button */}
            <motion.button
              whileTap={{ scale: 0.94 }}
              onPointerDown={handleTap}
              className="w-full py-5 rounded-[26px] font-syne font-extrabold text-xl tracking-wider uppercase select-none"
              style={{
                background: 'var(--accent)',
                color: 'var(--accent-ink)',
                boxShadow: 'var(--accent-glow)',
              }}
            >
              ⚡ STRIKE!
            </motion.button>
          </div>
        )}

        {phase === 'done' && finalResult && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <div className="rounded-[24px] p-4 space-y-2" style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-1" style={{ color: 'var(--gold)' }}>
                <Trophy className="w-4 h-4" />
                Run Complete — Breakdown
              </div>
              <div className="flex justify-between text-xs">
                <span style={{ color: 'var(--text-muted)' }}>Base Gig Pay ({finalResult.hits} hits)</span>
                <span className="font-mono-num font-bold">{formatINR(finalResult.base)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span style={{ color: 'var(--text-muted)' }}>Combo Bonus (Max {finalResult.maxCombo}× streak)</span>
                <span className="font-mono-num font-bold" style={{ color: 'var(--gold)' }}>
                  +{formatINR(finalResult.comboBonus)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span style={{ color: 'var(--text-muted)' }}>Equipped Drip Boost (+{Math.round(payoutBoost * 100)}%)</span>
                <span className="font-mono-num font-bold" style={{ color: 'var(--success)' }}>
                  +{formatINR(finalResult.gearBonus)}
                </span>
              </div>
              <div className="pt-2 border-t flex justify-between items-center" style={{ borderColor: 'var(--border)' }}>
                <span className="font-display font-bold text-sm flex items-center gap-1">
                  <Sparkles className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                  Credited to Wallet
                </span>
                <span className="font-mono-num font-extrabold text-xl" style={{ color: 'var(--success)' }}>
                  +{formatINR(finalResult.earned)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="glass-card py-3.5 rounded-full font-display font-bold text-sm"
              >
                Back to Hub
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={startGame}
                className="py-3.5 rounded-full font-display font-bold text-sm flex items-center justify-center gap-1.5"
                style={{
                  background: 'var(--accent)',
                  color: 'var(--accent-ink)',
                  boxShadow: 'var(--accent-glow)',
                }}
              >
                <RotateCcw className="w-4 h-4" />
                Run Again
              </motion.button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};
