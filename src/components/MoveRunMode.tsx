import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Dumbbell,
  Eye,
  Footprints,
  Lock,
  MapPin,
  Navigation,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Square,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import { type GameState, formatINR, getEquippedBoosts } from '../data/gameData';

interface MoveRunModeProps {
  state: GameState;
  initialTab?: 'gps' | 'lockin';
  onBack: () => void;
  onCompleteRun: (payload: { km: number; paceStr: string; cashEarned: number; auraEarned: number; isDemo: boolean }) => void;
  onCompleteLockIn: (payload: { label: string; durationSec: number; cashEarned: number; auraEarned: number }) => void;
  onPlayTap: () => void;
  onWinSfx: () => void;
  onAlertSfx: () => void;
}

// Haversine formula (km)
function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Stylized 3.2 km city loop path coordinates (0..320 x 0..170 viewBox)
const DEMO_LOOP_POINTS: [number, number][] = [
  [36, 132], [58, 128], [84, 118], [108, 102], [116, 74], [134, 48],
  [164, 34], [198, 30], [234, 36], [264, 52], [282, 82], [274, 114],
  [248, 134], [214, 142], [176, 138], [140, 144], [102, 142], [66, 138], [36, 132],
];

const LOCKIN_MODES = [
  { id: 'gym', label: 'Gym Session', tag: 'MAIN CHARACTER LIFT', aura: 420, cash: 1100, icon: <Dumbbell className="w-4 h-4" /> },
  { id: 'focus', label: 'Deep Focus', tag: 'NO CAP LOCK-IN', aura: 500, cash: 1350, icon: <Lock className="w-4 h-4" /> },
];

const LOCKIN_DURATIONS = [
  { label: '20s Demo', sec: 20, mult: 0.5 },
  { label: '15m', sec: 15 * 60, mult: 1.0 },
  { label: '25m', sec: 25 * 60, mult: 1.45 },
  { label: '45m', sec: 45 * 60, mult: 2.1 },
];

function formatPace(secondsElapsed: number, km: number): string {
  if (km < 0.05 || secondsElapsed <= 0) return '--:--';
  const secPerKm = secondsElapsed / km;
  const mins = Math.floor(secPerKm / 60);
  const secs = Math.floor(secPerKm % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const MoveRunMode: React.FC<MoveRunModeProps> = ({
  state,
  initialTab = 'gps',
  onBack,
  onCompleteRun,
  onCompleteLockIn,
  onPlayTap,
  onWinSfx,
  onAlertSfx,
}) => {
  const boosts = getEquippedBoosts(state.avatar);
  const [activeTab, setActiveTab] = useState<'gps' | 'lockin'>(initialTab);

  // GPS / Demo Run State
  const [runStatus, setRunStatus] = useState<'idle' | 'gps' | 'demo' | 'done'>('idle');
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [distanceKm, setDistanceKm] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [routePts, setRoutePts] = useState<[number, number][]>([DEMO_LOOP_POINTS[0]]);
  const [runResult, setRunResult] = useState<{ km: number; pace: string; cash: number; aura: number; isDemo: boolean } | null>(null);

  const watchIdRef = useRef<number | null>(null);
  const lastCoordsRef = useRef<{ lat: number; lon: number } | null>(null);
  const timerRef = useRef<number | null>(null);
  const demoRafRef = useRef<number | null>(null);

  // Anti-Cheat Lock-In Timer State
  const [lockMode, setLockMode] = useState(LOCKIN_MODES[0]);
  const [durationIdx, setDurationIdx] = useState(0);
  const [lockState, setLockState] = useState<'idle' | 'running' | 'voided' | 'complete'>('idle');
  const [lockRemaining, setLockRemaining] = useState(LOCKIN_DURATIONS[0].sec);
  const [tabViolations, setTabViolations] = useState(0);
  const [lockReward, setLockReward] = useState<{ cash: number; aura: number } | null>(null);
  const lockTimerRef = useRef<number | null>(null);

  const stopGpsClean = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (demoRafRef.current) {
      cancelAnimationFrame(demoRafRef.current);
      demoRafRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopGpsClean();
      if (lockTimerRef.current) window.clearInterval(lockTimerRef.current);
    };
  }, [stopGpsClean]);

  const finishRun = useCallback(
    (km: number, secs: number, isDemo: boolean) => {
      stopGpsClean();
      const pace = formatPace(secs, km);
      const baseCash = Math.max(420, Math.round(km * 620));
      const cash = Math.round(baseCash * (1 + boosts.payoutBoost));
      const aura = Math.max(120, Math.round(km * 156.25)); // 3.2 km => +500 Aura!
      setRunResult({ km, pace, cash, aura, isDemo });
      setRunStatus('done');
      onWinSfx();
      onCompleteRun({ km, paceStr: pace, cashEarned: cash, auraEarned: aura, isDemo });
    },
    [boosts.payoutBoost, onCompleteRun, onWinSfx, stopGpsClean]
  );

  // Start Live Real-World GPS Run
  const startLiveGps = () => {
    onPlayTap();
    setGpsError(null);
    if (!navigator.geolocation) {
      setGpsError('Geolocation is unavailable on this browser. Use Demo Run below!');
      return;
    }
    stopGpsClean();
    lastCoordsRef.current = null;
    setDistanceKm(0);
    setElapsedSec(0);
    setRoutePts([DEMO_LOOP_POINTS[0]]);
    setRunResult(null);
    setRunStatus('gps');

    const started = Date.now();
    timerRef.current = window.setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - started) / 1000));
    }, 500);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        if (lastCoordsRef.current) {
          const delta = haversineKm(
            lastCoordsRef.current.lat,
            lastCoordsRef.current.lon,
            latitude,
            longitude
          );
          if (delta > 0.005 && delta < 0.5) {
            setDistanceKm((prev) => {
              const next = prev + delta;
              const idx = Math.min(
                DEMO_LOOP_POINTS.length - 1,
                Math.floor((next / 3.2) * (DEMO_LOOP_POINTS.length - 1))
              );
              setRoutePts(DEMO_LOOP_POINTS.slice(0, Math.max(2, idx + 1)));
              return next;
            });
          }
        }
        lastCoordsRef.current = { lat: latitude, lon: longitude };
      },
      (err) => {
        setGpsError(`GPS signal issue (${err.message}). Try Instant Demo Run!`);
        setRunStatus('idle');
        stopGpsClean();
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
    );
  };

  // CRITICAL: Instant Demo Run Simulator (3.2 km animated loop!)
  const startDemoRun = () => {
    onPlayTap();
    stopGpsClean();
    setGpsError(null);
    setRunResult(null);
    setDistanceKm(0);
    setElapsedSec(0);
    setRoutePts([DEMO_LOOP_POINTS[0]]);
    setRunStatus('demo');

    const DEMO_MS = 6200;
    const TARGET_KM = 3.2;
    const SIMULATED_SECONDS = 924; // 15m 24s => 4:48 /km realistic pace!
    const t0 = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - t0) / DEMO_MS);
      const eased = 1 - Math.pow(1 - progress, 1.45);
      const kmNow = TARGET_KM * eased;
      const secsNow = SIMULATED_SECONDS * eased;

      const totalSegs = DEMO_LOOP_POINTS.length - 1;
      const exactIdx = eased * totalSegs;
      const baseIdx = Math.floor(exactIdx);
      const frac = exactIdx - baseIdx;
      const pts = DEMO_LOOP_POINTS.slice(0, baseIdx + 1);
      if (baseIdx < totalSegs) {
        const [x1, y1] = DEMO_LOOP_POINTS[baseIdx];
        const [x2, y2] = DEMO_LOOP_POINTS[baseIdx + 1];
        pts.push([x1 + (x2 - x1) * frac, y1 + (y2 - y1) * frac]);
      }

      setDistanceKm(kmNow);
      setElapsedSec(Math.round(secsNow));
      setRoutePts(pts);

      if (progress < 1) {
        demoRafRef.current = requestAnimationFrame(step);
      } else {
        finishRun(TARGET_KM, SIMULATED_SECONDS, true);
      }
    };

    demoRafRef.current = requestAnimationFrame(step);
  };

  // Anti-Cheat Lock-In Timer using Page Visibility API
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && lockState === 'running') {
        if (lockTimerRef.current) {
          window.clearInterval(lockTimerRef.current);
          lockTimerRef.current = null;
        }
        setTabViolations((v) => v + 1);
        setLockState('voided');
        onAlertSfx();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [lockState, onAlertSfx]);

  const startLockIn = () => {
    onPlayTap();
    const dur = LOCKIN_DURATIONS[durationIdx];
    setLockRemaining(dur.sec);
    setLockReward(null);
    setLockState('running');

    if (lockTimerRef.current) window.clearInterval(lockTimerRef.current);
    lockTimerRef.current = window.setInterval(() => {
      setLockRemaining((prev) => {
        if (prev <= 1) {
          if (lockTimerRef.current) {
            window.clearInterval(lockTimerRef.current);
            lockTimerRef.current = null;
          }
          const cash = Math.round(lockMode.cash * dur.mult * (1 + boosts.payoutBoost));
          const aura = Math.round(lockMode.aura * dur.mult);
          setLockReward({ cash, aura });
          setLockState('complete');
          onWinSfx();
          onCompleteLockIn({
            label: lockMode.label,
            durationSec: dur.sec,
            cashEarned: cash,
            auraEarned: aura,
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const cancelLockIn = () => {
    if (lockTimerRef.current) {
      window.clearInterval(lockTimerRef.current);
      lockTimerRef.current = null;
    }
    setLockState('idle');
    setLockRemaining(LOCKIN_DURATIONS[durationIdx].sec);
  };

  const estCash = Math.round(Math.max(420, distanceKm * 620) * (1 + boosts.payoutBoost));
  const estAura = Math.round(distanceKm * 156.25);
  const pathD = routePts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const runnerPt = routePts[routePts.length - 1] || DEMO_LOOP_POINTS[0];
  const fullLoopD = DEMO_LOOP_POINTS.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="px-3 sm:px-5 pt-3 pb-24 max-w-5xl mx-auto space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              stopGpsClean();
              cancelLockIn();
              onBack();
            }}
            className="glass-card w-10 h-10 rounded-full flex items-center justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
          </motion.button>
          <div>
            <div className="text-[10px] font-mono-num uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
              REAL-WORLD TRACK • TOUCH GRASS
            </div>
            <h2 className="font-syne font-extrabold text-2xl sm:text-3xl leading-tight">
              Move & Lock-In
            </h2>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="glass-card p-1 rounded-full inline-flex gap-1">
          {[
            { id: 'gps' as const, label: 'GPS Run', icon: <Navigation className="w-3.5 h-3.5" /> },
            { id: 'lockin' as const, label: 'Lock-In Timer', icon: <Lock className="w-3.5 h-3.5" /> },
          ].map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  onPlayTap();
                  setActiveTab(t.id);
                }}
                className="relative px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5"
                style={{ color: active ? 'var(--accent-ink)' : 'var(--text-muted)' }}
              >
                {active && (
                  <motion.span
                    layoutId="move-tab-active"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                    className="absolute inset-0 rounded-full"
                    style={{ background: 'var(--accent)', boxShadow: 'var(--accent-glow)' }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {t.icon}
                  {t.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'gps' ? (
          <motion.div
            key="gps-panel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            {/* Animated Route Map Card */}
            <div className="glass-strong rounded-[32px] p-4 sm:p-6 relative overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${runStatus === 'gps' || runStatus === 'demo' ? 'animate-pulse' : ''}`}
                    style={{
                      background:
                        runStatus === 'gps' || runStatus === 'demo'
                          ? '#22C55E'
                          : runStatus === 'done'
                            ? 'var(--gold)'
                            : 'var(--text-muted)',
                    }}
                  />
                  <span className="text-[11px] font-mono-num uppercase tracking-[0.16em]">
                    {runStatus === 'demo'
                      ? 'SIMULATING 3.2 KM CITY LOOP...'
                      : runStatus === 'gps'
                        ? 'LIVE GPS SIGNAL ACTIVE'
                        : runStatus === 'done'
                          ? 'RUN COMPLETE • BAG SECURED'
                          : 'READY TO TRACK'}
                  </span>
                </div>
                <span className="text-[11px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                  Total: {state.totalKm.toFixed(1)} km • {state.runsCompleted} runs
                </span>
              </div>

              {/* Stylized Route SVG Viewport */}
              <div
                className="relative rounded-[26px] overflow-hidden border h-[210px] sm:h-[250px]"
                style={{
                  background: 'var(--map-bg)',
                  borderColor: 'var(--border)',
                }}
              >
                <svg viewBox="0 0 320 170" className="w-full h-full">
                  <defs>
                    <pattern id="runGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--map-grid)" strokeWidth="0.8" />
                    </pattern>
                    <filter id="routeGlow">
                      <feGaussianBlur stdDeviation="2.8" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <rect width="320" height="170" fill="url(#runGrid)" />

                  {/* Faint full route blueprint */}
                  <path
                    d={fullLoopD}
                    fill="none"
                    stroke="var(--text-muted)"
                    strokeWidth="2.5"
                    strokeDasharray="5 5"
                    opacity="0.28"
                    strokeLinecap="round"
                  />

                  {/* Active glowing route line */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter="url(#routeGlow)"
                  />

                  {/* Start Pin */}
                  <circle cx={DEMO_LOOP_POINTS[0][0]} cy={DEMO_LOOP_POINTS[0][1]} r="4.5" fill="#FFFFFF" stroke="var(--accent)" strokeWidth="2" />

                  {/* Live Runner Beacon */}
                  <circle cx={runnerPt[0]} cy={runnerPt[1]} r="11" fill="var(--accent)" opacity="0.28">
                    {(runStatus === 'gps' || runStatus === 'demo') && (
                      <animate attributeName="r" values="8;16;8" dur="1.3s" repeatCount="indefinite" />
                    )}
                  </circle>
                  <circle cx={runnerPt[0]} cy={runnerPt[1]} r="5.5" fill="#FFFFFF" stroke="var(--accent)" strokeWidth="2.5" />
                </svg>

                {/* Live corner badge */}
                <div
                  className="absolute left-3 top-3 glass-card rounded-full px-3 py-1 text-[10px] font-mono-num font-bold flex items-center gap-1.5"
                >
                  <MapPin className="w-3 h-3" style={{ color: 'var(--accent)' }} />
                  {runStatus === 'demo' ? 'DEMO LOOP' : 'GPS VECTOR'}
                </div>
              </div>

              {/* Telemetry Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
                <div className="rounded-2xl p-3" style={{ background: 'var(--surface-subtle)' }}>
                  <div className="text-[9px] uppercase font-mono-num" style={{ color: 'var(--text-muted)' }}>
                    Distance
                  </div>
                  <div className="font-mono-num font-extrabold text-xl sm:text-2xl mt-0.5">
                    {distanceKm.toFixed(2)} <span className="text-xs font-bold opacity-70">km</span>
                  </div>
                </div>
                <div className="rounded-2xl p-3" style={{ background: 'var(--surface-subtle)' }}>
                  <div className="text-[9px] uppercase font-mono-num" style={{ color: 'var(--text-muted)' }}>
                    Live Pace
                  </div>
                  <div className="font-mono-num font-extrabold text-xl sm:text-2xl mt-0.5">
                    {formatPace(elapsedSec, distanceKm)} <span className="text-xs font-bold opacity-70">/km</span>
                  </div>
                </div>
                <div className="rounded-2xl p-3" style={{ background: 'var(--surface-subtle)' }}>
                  <div className="text-[9px] uppercase font-mono-num" style={{ color: 'var(--text-muted)' }}>
                    Elapsed
                  </div>
                  <div className="font-mono-num font-extrabold text-xl sm:text-2xl mt-0.5">
                    {formatClock(elapsedSec)}
                  </div>
                </div>
                <div className="rounded-2xl p-3" style={{ background: 'var(--surface-subtle)' }}>
                  <div className="text-[9px] uppercase font-mono-num" style={{ color: 'var(--text-muted)' }}>
                    Est. Payout
                  </div>
                  <div className="font-mono-num font-extrabold text-xl sm:text-2xl mt-0.5" style={{ color: 'var(--success)' }}>
                    {formatINR(runResult ? runResult.cash : estCash)}
                  </div>
                </div>
              </div>

              {gpsError && (
                <div className="mt-3 rounded-2xl px-3.5 py-2.5 text-xs flex items-center gap-2 bg-rose-500/15 border border-rose-500/35 text-rose-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {gpsError}
                </div>
              )}

              {/* Completion Celebration Banner */}
              <AnimatePresence>
                {runStatus === 'done' && runResult && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="mt-4 rounded-[24px] p-4 flex flex-wrap items-center justify-between gap-3 border"
                    style={{
                      background: 'linear-gradient(135deg, rgba(16,185,129,0.18), var(--accent-soft))',
                      borderColor: 'var(--success)',
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl flex items-center justify-center bg-emerald-500 text-white shadow-lg">
                        <Trophy className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-syne font-extrabold text-lg leading-tight">
                          {runResult.km.toFixed(2)} km Crushed!
                        </div>
                        <div className="text-xs font-mono-num" style={{ color: 'var(--text-muted)' }}>
                          Pace {runResult.pace} /km • {runResult.isDemo ? 'Simulated Demo Run' : 'Verified GPS Run'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1.5 rounded-full font-mono-num font-extrabold text-sm bg-emerald-500/20 text-emerald-400">
                        +{formatINR(runResult.cash)}
                      </span>
                      <span className="px-3 py-1.5 rounded-full font-mono-num font-extrabold text-sm" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                        +{runResult.aura} AURA
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-4">
                {runStatus === 'gps' ? (
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={() => finishRun(Math.max(0.25, distanceKm), Math.max(30, elapsedSec), false)}
                    className="sm:col-span-2 py-4 rounded-full font-syne font-extrabold text-sm flex items-center justify-center gap-2 bg-rose-600 text-white"
                  >
                    <Square className="w-4 h-4 fill-current" />
                    End Run & Claim Payout ({formatINR(estCash)})
                  </motion.button>
                ) : runStatus === 'demo' ? (
                  <div className="sm:col-span-2 py-4 rounded-full font-mono-num font-bold text-sm text-center" style={{ background: 'var(--surface-subtle)' }}>
                    Running simulated 3.2 km loop… +{estAura} Aura incoming
                  </div>
                ) : (
                  <>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={startDemoRun}
                      className="py-4 rounded-full font-syne font-extrabold text-sm flex items-center justify-center gap-2 sheen-overlay relative overflow-hidden"
                      style={{
                        background: 'var(--accent)',
                        color: 'var(--accent-ink)',
                        boxShadow: 'var(--accent-glow)',
                      }}
                    >
                      <Footprints className="w-4 h-4" />
                      Demo Run (Simulate 3.2 km)
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={startLiveGps}
                      className="py-4 rounded-full glass-card font-display font-bold text-sm flex items-center justify-center gap-2"
                    >
                      <Navigation className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                      Start Live GPS Track
                    </motion.button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="lockin-panel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="glass-strong rounded-[32px] p-5 sm:p-6 space-y-5 relative overflow-hidden"
          >
            {/* Header Info */}
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="px-2.5 py-1 rounded-full text-[9px] font-mono-num font-bold uppercase tracking-widest flex items-center gap-1 w-fit mb-2" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                  <Eye className="w-3 h-3" />
                  Anti-Cheat • Page Visibility API
                </span>
                <h3 className="font-syne font-extrabold text-2xl leading-tight">
                  Lock-In Timer
                </h3>
                <p className="text-xs sm:text-sm mt-1 max-w-lg" style={{ color: 'var(--text-muted)' }}>
                  Stay locked on this tab during your Gym set or Deep Focus block. Switching tabs instantly <strong style={{ color: 'var(--danger)' }}>voids the session</strong>. No cap.
                </p>
              </div>
              <div className="text-right font-mono-num text-xs" style={{ color: 'var(--text-muted)' }}>
                <div>{state.lockInsCompleted} Completed</div>
                <div>{tabViolations} Tab Flags</div>
              </div>
            </div>

            {/* Track Picker */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {LOCKIN_MODES.map((m) => {
                const active = lockMode.id === m.id;
                return (
                  <button
                    key={m.id}
                    disabled={lockState === 'running'}
                    onClick={() => {
                      onPlayTap();
                      setLockMode(m);
                    }}
                    className="glass-card rounded-2xl p-3.5 text-left flex items-center justify-between gap-2 transition-all disabled:opacity-60"
                    style={{
                      borderColor: active ? 'var(--accent)' : 'var(--border)',
                      background: active ? 'var(--accent-soft)' : undefined,
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: 'var(--accent)', color: 'var(--accent-ink)' }}
                      >
                        {m.icon}
                      </div>
                      <div>
                        <div className="font-display font-bold text-sm">{m.label}</div>
                        <div className="text-[10px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
                          {m.tag}
                        </div>
                      </div>
                    </div>
                    <div className="text-right font-mono-num text-[11px] font-bold" style={{ color: 'var(--accent)' }}>
                      +{m.aura} AURA
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Duration Chips */}
            <div className="flex flex-wrap gap-2">
              {LOCKIN_DURATIONS.map((d, i) => {
                const active = durationIdx === i;
                return (
                  <button
                    key={d.label}
                    disabled={lockState === 'running'}
                    onClick={() => {
                      onPlayTap();
                      setDurationIdx(i);
                      setLockRemaining(d.sec);
                    }}
                    className="px-4 py-2 rounded-full font-mono-num font-bold text-xs transition-all disabled:opacity-50"
                    style={{
                      background: active ? 'var(--text)' : 'var(--surface-subtle)',
                      color: active ? 'var(--bg)' : 'var(--text)',
                      border: `1px solid ${active ? 'var(--text)' : 'var(--border)'}`,
                    }}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>

            {/* Big Countdown Dial */}
            <div
              className="rounded-[28px] py-8 px-4 flex flex-col items-center justify-center border text-center relative overflow-hidden"
              style={{
                background:
                  lockState === 'voided'
                    ? 'rgba(225,29,72,0.16)'
                    : lockState === 'complete'
                      ? 'rgba(16,185,129,0.14)'
                      : 'var(--surface-subtle)',
                borderColor:
                  lockState === 'voided'
                    ? 'var(--danger)'
                    : lockState === 'complete'
                      ? 'var(--success)'
                      : 'var(--border-strong)',
              }}
            >
              {lockState === 'voided' ? (
                <>
                  <ShieldAlert className="w-10 h-10 mb-2 text-rose-500" />
                  <div className="font-syne font-extrabold text-2xl text-rose-400">
                    SESSION VOIDED
                  </div>
                  <p className="text-xs mt-1 max-w-sm" style={{ color: 'var(--text-muted)' }}>
                    Anti-cheat detected you left the tab. Lock in next time to secure the bag & Aura.
                  </p>
                </>
              ) : lockState === 'complete' && lockReward ? (
                <>
                  <CheckCircle2 className="w-10 h-10 mb-2 text-emerald-400" />
                  <div className="font-syne font-extrabold text-2xl text-emerald-400">
                    LOCK-IN COMPLETE!
                  </div>
                  <div className="flex gap-2 mt-3">
                    <span className="px-3 py-1 rounded-full font-mono-num font-bold text-sm bg-emerald-500/20 text-emerald-400">
                      +{formatINR(lockReward.cash)}
                    </span>
                    <span className="px-3 py-1 rounded-full font-mono-num font-bold text-sm" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                      +{lockReward.aura} AURA
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <Timer className="w-6 h-6 mb-2" style={{ color: 'var(--accent)' }} />
                  <div className="font-mono-num font-extrabold text-5xl sm:text-6xl tracking-tight">
                    {formatClock(lockRemaining)}
                  </div>
                  <div className="text-[11px] font-mono-num uppercase tracking-[0.2em] mt-2" style={{ color: 'var(--text-muted)' }}>
                    {lockState === 'running'
                      ? 'STAY ON THIS TAB • WATCHING VISIBILITY'
                      : `EST. +${formatINR(lockMode.cash * LOCKIN_DURATIONS[durationIdx].mult * (1 + boosts.payoutBoost))} • +${Math.round(lockMode.aura * LOCKIN_DURATIONS[durationIdx].mult)} AURA`}
                  </div>
                </>
              )}
            </div>

            {/* Lock-In Controls */}
            <div className="flex gap-2.5">
              {lockState === 'running' ? (
                <button
                  onClick={cancelLockIn}
                  className="w-full py-3.5 rounded-full glass-card font-display font-bold text-sm"
                >
                  Abort Session
                </button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={startLockIn}
                  className="w-full py-4 rounded-full font-syne font-extrabold text-sm flex items-center justify-center gap-2 sheen-overlay relative overflow-hidden"
                  style={{
                    background: 'var(--accent)',
                    color: 'var(--accent-ink)',
                    boxShadow: 'var(--accent-glow)',
                  }}
                >
                  {lockState === 'voided' ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                  {lockState === 'voided' ? 'Retry Lock-In' : 'Activate Lock-In Timer'}
                </motion.button>
              )}
            </div>

            <div className="flex items-center justify-center gap-4 text-[10px] font-mono-num" style={{ color: 'var(--text-muted)' }}>
              <span className="flex items-center gap-1"><Sparkles className="w-3 h-3" /> Boosts apply live</span>
              <span className="flex items-center gap-1"><Zap className="w-3 h-3" /> Zero energy cost</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
