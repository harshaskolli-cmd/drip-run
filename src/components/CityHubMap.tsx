import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  Clock,
  Crown,
  Dumbbell,
  Flame,
  Footprints,
  IdCard,
  Lock,
  ShoppingBag,
  Sparkles,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  type GameState,
  type RankInfo,
  THEMES,
  type ZoneId,
  formatINR,
  getEquippedBoosts,
  getNetWorth,
} from '../data/gameData';
import { useCountdown } from '../hooks/useCountdown';
import { Avatar25D } from './Avatar25D';
import { Odometer } from './Odometer';

interface CityHubMapProps {
  state: GameState;
  rank: RankInfo;
  onNavigate: (zone: ZoneId, moveTab?: 'gps' | 'lockin') => void;
  onEditAvatar: () => void;
  onPlayTap: () => void;
}

const AMBIENT_PARTICLES = Array.from({ length: 18 }).map((_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 94}%`,
  top: `${(i * 23 + 12) % 86}%`,
  size: 2 + (i % 3) * 1.4,
  dur: 4.5 + (i % 5) * 1.2,
  delay: (i % 6) * 0.4,
}));

const SKYLINE_BLOCKS = [
  { x: 5, w: 6.5, h: 32, z: 0.45 },
  { x: 13, w: 5.5, h: 48, z: 0.6 },
  { x: 20, w: 8, h: 26, z: 0.35 },
  { x: 30, w: 4.5, h: 40, z: 0.5 },
  { x: 66, w: 5, h: 42, z: 0.55 },
  { x: 73, w: 8.5, h: 28, z: 0.4 },
  { x: 83, w: 5.5, h: 52, z: 0.65 },
  { x: 90, w: 6.5, h: 34, z: 0.45 },
];

export const CityHubMap: React.FC<CityHubMapProps> = ({
  state,
  rank,
  onNavigate,
  onEditAvatar,
  onPlayTap,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [camPan, setCamPan] = useState({ x: 0, y: 0 });
  const [camZoom, setCamZoom] = useState(1);
  const dragStartRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const hoverCloseTimer = useRef<number | null>(null);

  const netWorth = getNetWorth(state);
  const boosts = getEquippedBoosts(state.avatar);
  const countdown = useCountdown(state.dropEndsAt);
  const themeMeta = THEMES[state.theme];

  const openDrawer = () => {
    if (hoverCloseTimer.current) {
      window.clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setDrawerOpen(true);
  };

  const scheduleCloseDrawer = () => {
    if (hoverCloseTimer.current) window.clearTimeout(hoverCloseTimer.current);
    hoverCloseTimer.current = window.setTimeout(() => {
      setDrawerOpen(false);
    }, 260);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY, px: camPan.x, py: camPan.y };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) {
      const dx = (e.clientX - dragStartRef.current.x) * 0.25;
      const dy = (e.clientY - dragStartRef.current.y) * 0.18;
      setCamPan({
        x: Math.max(-42, Math.min(42, dragStartRef.current.px + dx)),
        y: Math.max(-24, Math.min(24, dragStartRef.current.py + dy)),
      });
    } else {
      const r = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      setCamPan({ x: nx * -16, y: ny * -10 });
    }
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  const QUEST_ITEMS = [
    {
      id: 'gps-run',
      title: 'Touch Grass GPS Run',
      tag: 'LIVE GPS • DEMO 3.2 KM',
      reward: 'Aura +500 • ₹1,980+',
      desc: 'Track real distance outside or fire the instant 3.2 km route simulator.',
      color: '#22C55E',
      icon: <Footprints className="w-4 h-4" />,
      action: () => onNavigate('move', 'gps'),
    },
    {
      id: 'gym-lock',
      title: 'Gym Session',
      tag: 'MAIN CHARACTER GRIND',
      reward: 'Aura +420 • Anti-Cheat',
      desc: 'Lock in your lifting set. Tab switches void the run via Visibility API.',
      color: '#F97316',
      icon: <Dumbbell className="w-4 h-4" />,
      action: () => onNavigate('move', 'lockin'),
    },
    {
      id: 'deep-focus',
      title: 'Deep Focus Lock-In',
      tag: 'NO CAP STREAK',
      reward: 'Aura +500 • ₹1,350+',
      desc: 'Zero distractions. Hold this tab open to secure the focus bag.',
      color: '#3B82F6',
      icon: <Lock className="w-4 h-4" />,
      action: () => onNavigate('move', 'lockin'),
    },
    {
      id: 'hustle-reflex',
      title: 'Side Hustle Reflex',
      tag: '10S TIMING • 4× COMBO',
      reward: 'Up to ₹4,800+',
      desc: 'Hit sweet spots on the timing track or flip sneakers for 3× odds.',
      color: '#FF3DB4',
      icon: <Zap className="w-4 h-4" />,
      action: () => onNavigate('hustle'),
    },
    {
      id: 'vault-drop',
      title: 'Drip Vault Drop',
      tag: `LIVE ${countdown.formatted}`,
      reward: `${state.dropStock} Left • +35% ₹`,
      desc: 'Equip mirror ski goggles, techwear hoodies, and grail kicks.',
      color: '#A78BFA',
      icon: <ShoppingBag className="w-4 h-4" />,
      action: () => onNavigate('vault'),
    },
    {
      id: 'flex-id',
      title: 'Flex Card',
      tag: 'EDITORIAL PROFILE',
      reward: `${rank.name} • #${state.memberSerial}`,
      desc: 'Download your PNG ID card showing net worth, Aura, and loadout.',
      color: '#F43F5E',
      icon: <IdCard className="w-4 h-4" />,
      action: () => onNavigate('flex'),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.38 }}
      className="px-3 sm:px-5 pt-3 pb-24 max-w-6xl mx-auto space-y-4 relative"
    >
      {/* Full-Bleed Cinematic 3D-Perspective City Stage */}
      <section
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative w-full h-[500px] sm:h-[560px] rounded-[36px] overflow-hidden border select-none cursor-grab active:cursor-grabbing shadow-2xl"
        style={{
          background: 'var(--map-bg)',
          borderColor: 'var(--border-strong)',
        }}
      >
        {/* Interactive Camera Layer (Pan + Zoom) */}
        <motion.div
          animate={{ x: camPan.x, y: camPan.y, scale: camZoom }}
          transition={{ type: 'spring', stiffness: 120, damping: 24 }}
          className="absolute inset-0"
        >
          {/* Horizon Sky Glow */}
          <div
            className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2 w-[560px] h-[280px] rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse, var(--glow-1) 0%, transparent 70%)',
              filter: 'blur(42px)',
            }}
          />

          {/* Futuristic Glass Skyline Silhouettes */}
          <div className="absolute inset-x-0 top-[14%] h-[34%] pointer-events-none flex items-end justify-center">
            {SKYLINE_BLOCKS.map((b, i) => (
              <div
                key={i}
                className="absolute bottom-0 rounded-t-lg border-t border-x"
                style={{
                  left: `${b.x}%`,
                  width: `${b.w}%`,
                  height: `${b.h * 2.5}%`,
                  background: `linear-gradient(180deg, var(--accent-soft) 0%, transparent 100%)`,
                  borderColor: 'var(--map-grid)',
                  opacity: b.z,
                }}
              />
            ))}
          </div>

          {/* 3D Perspective Scrolling City Grid Floor */}
          <div
            className="absolute -left-[35%] -right-[35%] top-[44%] -bottom-[35%] overflow-hidden pointer-events-none"
            style={{ perspective: '420px' }}
          >
            <div
              className="w-full h-full animate-grid-flow"
              style={{
                transform: 'rotateX(68deg)',
                transformOrigin: 'top center',
                backgroundImage: `
                  linear-gradient(to right, var(--map-grid) 1.5px, transparent 1.5px),
                  linear-gradient(to bottom, var(--map-grid) 1.5px, transparent 1.5px)
                `,
                backgroundSize: '56px 56px',
                maskImage: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.95) 26%, rgba(0,0,0,0.2) 95%)',
                WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.95) 26%, rgba(0,0,0,0.2) 95%)',
              }}
            />
          </div>

          {/* Sweeping Neon Horizon Line */}
          <div
            className="absolute left-0 right-0 top-[44%] h-[2px] pointer-events-none opacity-65"
            style={{
              background: 'linear-gradient(90deg, transparent, var(--accent), var(--accent-2), transparent)',
              boxShadow: '0 0 24px var(--accent)',
            }}
          />

          {/* Ambient Floating Particles */}
          {AMBIENT_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              animate={{ y: [0, -28, 0], opacity: [0.18, 0.72, 0.18] }}
              transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute rounded-full pointer-events-none"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                background: p.id % 2 === 0 ? 'var(--accent)' : 'var(--accent-2)',
                boxShadow: '0 0 10px var(--accent)',
              }}
            />
          ))}

          {/* Center Spotlight Floor Ring */}
          <div
            className="absolute left-1/2 bottom-[11%] -translate-x-1/2 w-[260px] sm:w-[320px] h-[64px] rounded-full pointer-events-none"
            style={{
              border: '2px solid var(--accent)',
              background: 'radial-gradient(ellipse, var(--accent-soft) 0%, transparent 72%)',
              boxShadow: '0 0 42px -6px var(--accent)',
              transform: 'translateX(-50%) rotateX(72deg)',
            }}
          />

          {/* Hero 3D-Look Avatar in Center City Spotlight */}
          <div className="absolute left-1/2 bottom-[8%] -translate-x-1/2 z-20 flex flex-col items-center pointer-events-none">
            <Avatar25D
              avatar={state.avatar}
              theme={state.theme}
              customAccent={state.customAccent}
              size={220}
              mood="idle"
              showAura
            />
          </div>
        </motion.div>

        {/* Top-Left District Title */}
        <div className="absolute left-4 top-4 sm:left-6 sm:top-6 z-30 pointer-events-none">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: '#22C55E' }} />
            <span className="text-[10px] font-mono-num uppercase tracking-[0.22em]" style={{ color: 'var(--text-muted)' }}>
              {themeMeta.badge} • {state.streak} NO CAP STREAK
            </span>
          </div>
          <h2 className="font-syne font-extrabold text-2xl sm:text-4xl tracking-tight leading-none">
            {state.avatar.name || 'DISTRICT 01'}
          </h2>
          <div className="text-xs mt-1 font-medium" style={{ color: 'var(--text-muted)' }}>
            Drag to pan • Hover right edge for <strong style={{ color: 'var(--text)' }}>Quests & Grind</strong>
          </div>
        </div>

        {/* Top-Right Camera Controls + Avatar Studio */}
        <div className="absolute right-4 top-4 sm:right-6 sm:top-6 z-30 flex items-center gap-2">
          <div className="hidden sm:flex glass-card rounded-full p-1 items-center gap-0.5">
            <button
              onClick={() => setCamZoom((z) => Math.max(0.85, Number((z - 0.12).toFixed(2))))}
              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/10"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setCamZoom(1);
                setCamPan({ x: 0, y: 0 });
              }}
              className="px-2 text-[10px] font-mono-num font-bold"
            >
              {Math.round(camZoom * 100)}%
            </button>
            <button
              onClick={() => setCamZoom((z) => Math.min(1.28, Number((z + 0.12).toFixed(2))))}
              className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/10"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={onEditAvatar}
            className="glass-strong rounded-full px-3.5 py-2 text-xs font-bold flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            Studio
          </motion.button>
        </div>

        {/* Bottom-Left Compact Telemetry Pill */}
        <div className="absolute left-4 bottom-4 sm:left-6 sm:bottom-6 z-30 flex flex-wrap gap-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => onNavigate('move', 'gps')}
            className="glass-strong rounded-full px-4 py-2 text-xs font-display font-bold flex items-center gap-2 sheen-overlay relative overflow-hidden"
            style={{
              background: 'var(--accent)',
              color: 'var(--accent-ink)',
              boxShadow: 'var(--accent-glow)',
            }}
          >
            <Footprints className="w-3.5 h-3.5" />
            Touch Grass Run
          </motion.button>
          <button
            onClick={() => onNavigate('vault')}
            className="glass-card rounded-full px-3.5 py-2 text-[11px] font-mono-num font-bold hidden sm:flex items-center gap-1.5"
          >
            <Clock className="w-3 h-3 text-rose-500" />
            DROP {countdown.formatted}
          </button>
        </div>

        {/* Invisible Right-Edge Hover Sensor (Desktop smooth hover trigger!) */}
        <div
          onMouseEnter={openDrawer}
          className="hidden sm:block absolute top-0 bottom-0 right-0 w-10 z-30"
          aria-hidden="true"
        />

        {/* Tactile Right-Edge Pull Handle */}
        <AnimatePresence>
          {!drawerOpen && (
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              whileHover={{ x: -4 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                onPlayTap();
                openDrawer();
              }}
              onMouseEnter={openDrawer}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-40 glass-strong rounded-l-[24px] py-4 pl-2.5 pr-2 flex flex-col items-center gap-2 border-r-0 shadow-2xl"
              style={{
                borderColor: 'var(--accent)',
                boxShadow: '-8px 0 32px -12px var(--accent)',
              }}
              aria-label="Open Quests and Grind drawer"
            >
              <ChevronLeft className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <span
                className="text-[10px] font-mono-num font-extrabold uppercase tracking-[0.2em]"
                style={{ writingMode: 'vertical-rl', color: 'var(--text)' }}
              >
                Quests & Grind
              </span>
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--accent)' }} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Smooth Spring-Animated Right-Edge Slide-Out Drawer */}
        <AnimatePresence>
          {drawerOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setDrawerOpen(false)}
                className="absolute inset-0 bg-black/25 backdrop-blur-[2px] z-40 sm:hidden"
              />
              <motion.aside
                initial={{ x: '104%', opacity: 0.6 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: '104%', opacity: 0.4 }}
                transition={{ type: 'spring', stiffness: 320, damping: 30, mass: 0.8 }}
                onMouseEnter={openDrawer}
                onMouseLeave={scheduleCloseDrawer}
                className="absolute top-2.5 bottom-2.5 right-2.5 z-50 w-[calc(100%-20px)] max-w-[340px] glass-strong rounded-[28px] p-4 flex flex-col shadow-2xl overflow-hidden"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                {/* Drawer Header */}
                <div className="flex items-center justify-between pb-3 mb-3 border-b" style={{ borderColor: 'var(--border)' }}>
                  <div>
                    <div className="text-[10px] font-mono-num uppercase tracking-[0.2em] flex items-center gap-1" style={{ color: 'var(--accent)' }}>
                      <Flame className="w-3 h-3" />
                      Active Tracks
                    </div>
                    <h3 className="font-syne font-extrabold text-xl leading-tight">
                      Quests & Grind
                    </h3>
                  </div>
                  <button
                    onClick={() => setDrawerOpen(false)}
                    className="glass-card w-8 h-8 rounded-full flex items-center justify-center"
                    aria-label="Close drawer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Drawer Scroll List */}
                <div className="flex-1 overflow-y-auto no-scrollbar space-y-2.5 pr-0.5">
                  {QUEST_ITEMS.map((q, idx) => (
                    <motion.button
                      key={q.id}
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.04, type: 'spring', stiffness: 360, damping: 28 }}
                      whileHover={{ x: -3, scale: 1.01 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        onPlayTap();
                        setDrawerOpen(false);
                        q.action();
                      }}
                      className="w-full rounded-2xl p-3 text-left flex items-start gap-3 transition-colors group"
                      style={{
                        background: 'var(--surface-subtle)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-md"
                        style={{ background: q.color }}
                      >
                        {q.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display font-bold text-xs sm:text-sm truncate">
                            {q.title}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 shrink-0" />
                        </div>
                        <div className="text-[9px] font-mono-num uppercase tracking-wider mt-0.5" style={{ color: q.color }}>
                          {q.tag}
                        </div>
                        <p className="text-[11px] leading-snug mt-1" style={{ color: 'var(--text-muted)' }}>
                          {q.desc}
                        </p>
                        <div className="text-[10px] font-mono-num font-bold mt-1.5" style={{ color: 'var(--text)' }}>
                          {q.reward}
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>
      </section>

      {/* Clean Editorial Bento Summary Row Below Map */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <motion.button
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onNavigate('flex')}
          className="col-span-2 glass-card rounded-[28px] p-4 sm:p-5 text-left flex flex-col justify-between gap-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] font-mono-num uppercase tracking-[0.16em] flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                <Crown className="w-3.5 h-3.5" style={{ color: 'var(--gold)' }} />
                Net Worth • {rank.name}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight">
                <Odometer value={netWorth} prefix="₹" format="inr" />
              </div>
            </div>
            <span
              className="px-2.5 py-1 rounded-full text-[10px] font-mono-num font-bold uppercase"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              +{state.aura.toLocaleString('en-IN')} AURA
            </span>
          </div>
          <div>
            <div className="flex justify-between text-[10px] font-mono-num mb-1.5" style={{ color: 'var(--text-muted)' }}>
              <span>{rank.tierLabel}</span>
              <span>{rank.next ? `Next: ${formatINR(rank.next)}` : 'APEX ACHIEVED'}</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${rank.progress}%` }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-2))' }}
              />
            </div>
          </div>
        </motion.button>

        <div className="glass-card rounded-[24px] p-4 flex flex-col justify-between">
          <div className="text-[10px] font-mono-num uppercase tracking-[0.14em]" style={{ color: 'var(--text-muted)' }}>
            Distance Logged
          </div>
          <div className="font-mono-num font-extrabold text-2xl mt-1">
            {state.totalKm.toFixed(1)} <span className="text-xs opacity-65">km</span>
          </div>
          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            {state.runsCompleted} runs • {state.lockInsCompleted} lock-ins
          </div>
        </div>

        <div className="glass-card rounded-[24px] p-4 flex flex-col justify-between">
          <div className="text-[10px] font-mono-num uppercase tracking-[0.14em]" style={{ color: 'var(--text-muted)' }}>
            Equipped Drip
          </div>
          <div className="font-mono-num font-extrabold text-2xl mt-1" style={{ color: 'var(--success)' }}>
            +{Math.round(boosts.payoutBoost * 100)}% <span className="text-xs">₹</span>
          </div>
          <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
            -{Math.round(boosts.energySave * 100)}% Energy • {boosts.hypeScore} Hype
          </div>
        </div>
      </section>
    </motion.div>
  );
};
