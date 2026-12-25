import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  Download,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  type GameState,
  type RankInfo,
  THEMES,
  formatINR,
  getEquippedBoosts,
  getNetWorth,
} from '../data/gameData';
import { Avatar25D } from './Avatar25D';

interface FlexCardProps {
  state: GameState;
  rank: RankInfo;
  onBack: () => void;
  onEditAvatar: () => void;
  onResetGame: () => void;
  onPlayTap: () => void;
}

export const FlexCard: React.FC<FlexCardProps> = ({
  state,
  rank,
  onBack,
  onEditAvatar,
  onResetGame,
  onPlayTap,
}) => {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const boosts = getEquippedBoosts(state.avatar);
  const netWorth = getNetWorth(state);
  const themeMeta = THEMES[state.theme];

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setTilt({ x: py * -9, y: px * 11 });
  };

  const handleCopy = async () => {
    onPlayTap();
    const text = `DRIP//RUN ID #${state.memberSerial} — ${state.avatar.name}\nRank: ${rank.name} (${themeMeta.label})\nNet Worth: ${formatINR(netWorth)} | Hype: ${boosts.hypeScore}\nFit: ${boosts.hoodie.name} • ${boosts.eyewear.name} • ${boosts.sneakers.name}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadPNG = () => {
    onPlayTap();
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = themeMeta.bgHex;
    ctx.fillRect(0, 0, 900, 1200);

    const accentHex = state.customAccent || themeMeta.accent;

    // Glow radial
    const grd = ctx.createRadialGradient(450, 420, 40, 450, 420, 480);
    grd.addColorStop(0, accentHex + '55');
    grd.addColorStop(1, 'transparent');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 900, 1200);

    // Card frame
    ctx.fillStyle = themeMeta.cardHex;
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(60, 60, 780, 1080, 52);
    ctx.fill();
    ctx.stroke();

    // Header
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 26px monospace';
    ctx.fillText(`DRIP//RUN // ${themeMeta.badge}`, 115, 145);
    ctx.fillStyle = themeMeta.mutedHex;
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`#${state.memberSerial}`, 700, 145);

    // Name & Rank
    ctx.fillStyle = themeMeta.textHex;
    ctx.font = '800 88px sans-serif';
    ctx.fillText(state.avatar.name || 'PLAYER', 115, 265);
    ctx.fillStyle = accentHex;
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText(`${rank.name.toUpperCase()} • ${themeMeta.label.toUpperCase()}`, 115, 320);

    // Divider
    ctx.strokeStyle = themeMeta.mutedHex + '55';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(115, 370);
    ctx.lineTo(785, 370);
    ctx.stroke();

    // Net Worth Hero
    ctx.fillStyle = themeMeta.mutedHex;
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('TOTAL NET WORTH', 115, 455);
    ctx.fillStyle = themeMeta.textHex;
    ctx.font = '800 94px monospace';
    ctx.fillText(formatINR(netWorth), 115, 555);

    // Stats row
    const stats = [
      { label: 'HYPE SCORE', value: String(boosts.hypeScore) },
      { label: 'BEST COMBO', value: `${state.bestCombo}×` },
      { label: 'PAYOUT BOOST', value: `+${Math.round(boosts.payoutBoost * 100)}%` },
    ];
    stats.forEach((s, idx) => {
      const x = 115 + idx * 230;
      ctx.fillStyle = themeMeta.mutedHex;
      ctx.font = 'bold 20px monospace';
      ctx.fillText(s.label, x, 660);
      ctx.fillStyle = themeMeta.textHex;
      ctx.font = '800 44px monospace';
      ctx.fillText(s.value, x, 718);
    });

    // Equipped Fit
    ctx.fillStyle = themeMeta.mutedHex;
    ctx.font = 'bold 22px monospace';
    ctx.fillText('EQUIPPED DRIP LOADOUT', 115, 815);
    const items = [
      ['HOODIE', boosts.hoodie.name],
      ['EYEWEAR', boosts.eyewear.name],
      ['SNEAKERS', boosts.sneakers.name],
    ];
    items.forEach(([cat, name], i) => {
      const y = 885 + i * 68;
      ctx.fillStyle = accentHex;
      ctx.font = 'bold 22px monospace';
      ctx.fillText(cat, 115, y);
      ctx.fillStyle = themeMeta.textHex;
      ctx.font = 'bold 30px sans-serif';
      ctx.fillText(name, 280, y);
    });

    // Footer barcode line
    ctx.fillStyle = themeMeta.mutedHex;
    ctx.font = 'bold 20px monospace';
    ctx.fillText('VERIFIED BY DRIP//RUN CITY ARCHIVE', 115, 1085);

    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `DRIPRUN-${state.avatar.name || 'CARD'}.png`;
    a.click();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="px-3 sm:px-5 pt-3 pb-24 max-w-5xl mx-auto space-y-4"
    >
      {/* Header */}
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
              ZONE 04 • EDITORIAL ID
            </div>
            <h2 className="font-syne font-extrabold text-2xl sm:text-3xl leading-tight">
              Flex Card
            </h2>
          </div>
        </div>

        <button
          onClick={onEditAvatar}
          className="glass-card rounded-full px-3.5 py-2 text-xs font-bold flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
          Edit Avatar
        </button>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        {/* Shareable Editorial Card */}
        <div className="md:col-span-7 flex justify-center">
          <motion.div
            onPointerMove={handleMove}
            onPointerLeave={() => setTilt({ x: 0, y: 0 })}
            animate={{ rotateX: tilt.x, rotateY: tilt.y }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            style={{ perspective: 1000 }}
            className="w-full max-w-[430px] glass-strong rounded-[36px] p-5 sm:p-6 relative overflow-hidden sheen-overlay"
          >
            {/* Ambient Card Glow */}
            <div
              className="absolute -right-12 -top-12 w-52 h-52 rounded-full pointer-events-none opacity-45"
              style={{ background: 'var(--glow-1)', filter: 'blur(36px)' }}
            />
            <div
              className="absolute -left-10 bottom-10 w-44 h-44 rounded-full pointer-events-none opacity-35"
              style={{ background: 'var(--glow-2)', filter: 'blur(36px)' }}
            />

            {/* Top Magazine Masthead */}
            <div className="flex items-center justify-between relative z-10 pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <span className="font-syne font-extrabold text-sm tracking-tight">DRIP//RUN</span>
              <div className="flex items-center gap-2 text-[10px] font-mono-num uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                <span>{themeMeta.badge}</span>
                <span>#{state.memberSerial}</span>
              </div>
            </div>

            {/* Avatar + Name Hero */}
            <div className="flex items-center justify-between gap-2 my-4 relative z-10">
              <div className="min-w-0">
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono-num font-bold uppercase mb-2"
                  style={{ background: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  <Crown className="w-3 h-3" />
                  {rank.name}
                </span>
                <h3 className="font-syne font-extrabold text-3xl sm:text-4xl tracking-tight leading-none truncate">
                  {state.avatar.name || 'PLAYER'}
                </h3>
                <div className="text-[11px] font-mono-num uppercase tracking-wider mt-1.5" style={{ color: 'var(--text-muted)' }}>
                  {themeMeta.label} Edition
                </div>
              </div>

              <div className="shrink-0 -mr-2">
                <Avatar25D
                  avatar={state.avatar}
                  theme={state.theme}
                  customAccent={state.customAccent}
                  size={136}
                  mood="idle"
                  showAura
                />
              </div>
            </div>

            {/* Net Worth Banner */}
            <div
              className="rounded-[24px] p-4 mb-4 relative z-10 flex items-center justify-between"
              style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border)' }}
            >
              <div>
                <div className="text-[10px] font-mono-num uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
                  Net Worth
                </div>
                <div className="font-mono-num font-extrabold text-2xl sm:text-3xl leading-tight">
                  {formatINR(netWorth)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-mono-num uppercase" style={{ color: 'var(--text-muted)' }}>
                  Aura Score
                </div>
                <div className="font-mono-num font-extrabold text-xl text-chrome">
                  +{state.aura.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            {/* Equipped Gear List */}
            <div className="space-y-2 relative z-10">
              <div className="text-[9px] font-mono-num uppercase tracking-[0.2em]" style={{ color: 'var(--text-muted)' }}>
                Equipped Loadout
              </div>
              {[
                { slot: 'TOP', item: boosts.hoodie },
                { slot: 'CARGOS', item: boosts.pants },
                { slot: 'EYEWEAR', item: boosts.eyewear },
                { slot: 'SNEAKERS', item: boosts.sneakers },
              ].map(({ slot, item }) => (
                <div
                  key={slot}
                  className="flex items-center justify-between rounded-2xl px-3 py-2"
                  style={{ background: 'var(--surface-subtle)' }}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[9px] font-mono-num font-bold w-16 shrink-0" style={{ color: 'var(--accent)' }}>
                      {slot}
                    </span>
                    <span className="text-xs font-bold truncate">{item.name}</span>
                  </div>
                  <span className="text-[9px] font-mono-num uppercase px-2 py-0.5 rounded-full shrink-0" style={{ border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                    {item.rarity}
                  </span>
                </div>
              ))}
            </div>

            {/* Footer Barcode Aesthetic */}
            <div className="mt-4 pt-3 border-t flex items-center justify-between relative z-10" style={{ borderColor: 'var(--border)' }}>
              <div className="flex gap-[2px] opacity-55">
                {[3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4].map((w, i) => (
                  <span
                    key={i}
                    className="h-5 rounded-sm"
                    style={{ width: w * 1.4, background: 'var(--text)' }}
                  />
                ))}
              </div>
              <span className="text-[9px] font-mono-num uppercase tracking-widest" style={{ color: 'var(--text-muted)' }}>
                VERIFIED ID
              </span>
            </div>
          </motion.div>
        </div>

        {/* Share Controls & Career Stats */}
        <div className="md:col-span-5 space-y-3.5">
          <div className="glass-card rounded-[28px] p-5 space-y-3">
            <h3 className="font-syne font-extrabold text-lg">Share Your Drip</h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Export your high-contrast editorial card as a PNG or copy your stats flex.
            </p>
            <div className="flex flex-col gap-2.5 pt-1">
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={handleDownloadPNG}
                className="w-full py-3.5 rounded-full font-display font-bold text-sm flex items-center justify-center gap-2"
                style={{
                  background: 'var(--accent)',
                  color: 'var(--accent-ink)',
                  boxShadow: 'var(--accent-glow)',
                }}
              >
                {downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                {downloaded ? 'Saved PNG!' : 'Download Flex Card'}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={handleCopy}
                className="w-full py-3 rounded-full glass-card font-display font-bold text-sm flex items-center justify-center gap-2"
              >
                {copied ? <Check className="w-4 h-4" style={{ color: 'var(--success)' }} /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied Flex Text!' : 'Copy Flex Summary'}
              </motion.button>
            </div>
          </div>

          <div className="glass-card rounded-[28px] p-5">
            <div className="text-[10px] font-mono-num uppercase tracking-[0.18em] mb-3" style={{ color: 'var(--text-muted)' }}>
              Career Telemetry
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl p-3" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Total Earned</div>
                <div className="font-mono-num font-bold text-sm mt-0.5">{formatINR(state.totalEarned)}</div>
              </div>
              <div className="rounded-2xl p-3" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Hustle Runs</div>
                <div className="font-mono-num font-bold text-sm mt-0.5">{state.totalHustles}</div>
              </div>
              <div className="rounded-2xl p-3" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Best Combo</div>
                <div className="font-mono-num font-bold text-sm mt-0.5">{state.bestCombo}×</div>
              </div>
              <div className="rounded-2xl p-3" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Sneaker Flips</div>
                <div className="font-mono-num font-bold text-sm mt-0.5">
                  {state.flipsWon}/{state.flipsPlayed} Won
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={onResetGame}
            className="w-full py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 opacity-65 hover:opacity-100 transition-opacity"
            style={{ color: 'var(--text-muted)' }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Save Data
          </button>
        </div>
      </div>
    </motion.div>
  );
};
