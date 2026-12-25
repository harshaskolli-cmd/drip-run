import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Clock,
  Eye,
  Flame,
  Lock,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  type GameState,
  type ItemCategory,
  SHOP_ITEMS,
  type ShopItem,
  formatINR,
  getEquippedBoosts,
} from '../data/gameData';
import { useCountdown } from '../hooks/useCountdown';
import { Avatar25D } from './Avatar25D';
import { ItemIllustration } from './ItemIllustration';

interface DripVaultProps {
  state: GameState;
  onBack: () => void;
  onBuyAndEquip: (item: ShopItem) => void;
  onEquip: (item: ShopItem) => void;
  onPlayTap: () => void;
}

const FILTERS: { id: 'all' | ItemCategory; label: string }[] = [
  { id: 'all', label: 'All Drops' },
  { id: 'hoodie', label: 'Hoodies & Jackets' },
  { id: 'pants', label: 'Cargo Pants' },
  { id: 'eyewear', label: 'Shades & Goggles' },
  { id: 'sneakers', label: 'Sneakers' },
];

const RARITY_META: Record<
  ShopItem['rarity'],
  { label: string; color: string; glow: string }
> = {
  Common: { label: 'Common', color: '#64748B', glow: 'rgba(148,163,184,0.22)' },
  Rare: { label: 'Rare', color: '#0284C7', glow: 'rgba(56,189,248,0.34)' },
  Grail: { label: 'Grail', color: '#7C3AED', glow: 'rgba(167,139,250,0.42)' },
  Limited: { label: 'Limited Drop', color: '#E11D48', glow: 'rgba(255,30,66,0.5)' },
};

export const DripVault: React.FC<DripVaultProps> = ({
  state,
  onBack,
  onBuyAndEquip,
  onEquip,
  onPlayTap,
}) => {
  const [filter, setFilter] = useState<'all' | ItemCategory>('all');
  const [previewItem, setPreviewItem] = useState<ShopItem | null>(null);
  const [mood, setMood] = useState<'idle' | 'equip'>('idle');
  const [equipPulseKey, setEquipPulseKey] = useState(0);
  const [equipFocus, setEquipFocus] = useState<ItemCategory | null>(null);
  const countdown = useCountdown(state.dropEndsAt);

  const limitedDrop = SHOP_ITEMS.find((i) => i.isLimitedDrop)!;
  const ownsLimited = state.ownedItems.includes(limitedDrop.id);
  const equippedLimited = state.avatar.equipped.hoodie === limitedDrop.id;

  const filteredItems = useMemo(
    () =>
      SHOP_ITEMS.filter(
        (i) => !i.isLimitedDrop && (filter === 'all' || i.category === filter)
      ),
    [filter]
  );

  const previewAvatar = useMemo(() => {
    if (!previewItem) return state.avatar;
    return {
      ...state.avatar,
      equipped: {
        ...state.avatar.equipped,
        [previewItem.category]: previewItem.id,
      },
    };
  }, [previewItem, state.avatar]);

  const currentBoosts = getEquippedBoosts(state.avatar);
  const previewBoosts = getEquippedBoosts(previewAvatar);

  const triggerPop = (focus?: ItemCategory) => {
    setEquipFocus(focus || null);
    setEquipPulseKey((k) => k + 1);
    setMood('equip');
    window.setTimeout(() => setMood('idle'), 560);
  };

  const handleTryOn = (item: ShopItem) => {
    onPlayTap();
    setPreviewItem(item);
    triggerPop(item.category);
  };

  const previewOwned = previewItem ? state.ownedItems.includes(previewItem.id) : false;
  const previewEquipped = previewItem
    ? state.avatar.equipped[previewItem.category] === previewItem.id
    : false;
  const previewAffordable = previewItem ? state.cash >= previewItem.price : false;

  const renderColorSwatches = (item: ShopItem) => (
    <div className="inline-flex items-center gap-1 px-2 py-1 rounded-full glass-card">
      {[item.palette.primary, item.palette.secondary, item.palette.accent].map((hex, i) => (
        <span
          key={`${item.id}-sw-${i}`}
          className="w-2.5 h-2.5 rounded-full border border-white/40"
          style={{
            background: hex === 'transparent' ? 'rgba(148,163,184,0.25)' : hex,
          }}
        />
      ))}
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="px-3 sm:px-5 pt-3 pb-28 max-w-6xl mx-auto space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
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
              ZONE 03 • LOOKBOOK & TRY-ON
            </div>
            <h2 className="font-syne font-extrabold text-2xl sm:text-3xl leading-tight">
              Drip Vault
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="glass-card rounded-full px-3 py-1.5 text-[11px] font-mono-num font-bold">
            Tap any piece to Try On
          </span>
          <span className="glass-strong rounded-full px-3.5 py-1.5 text-xs font-mono-num font-bold">
            {state.ownedItems.length}/{SHOP_ITEMS.length} Owned
          </span>
        </div>
      </div>

      {/* Main Split-View: Sticky Live Try-On Room (Left) + Catalog & Drop (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Sticky Live Try-On Fitting Room */}
        <aside className="lg:col-span-4 lg:sticky lg:top-[116px] z-20">
          <div
            className="glass-strong rounded-[32px] p-4 sm:p-5 relative overflow-hidden"
            style={{
              borderColor: previewItem ? RARITY_META[previewItem.rarity].color : 'var(--border-strong)',
              boxShadow: previewItem
                ? `0 20px 48px -20px ${RARITY_META[previewItem.rarity].glow}`
                : undefined,
            }}
          >
            {/* Ambient fitting room glow */}
            <div
              className="absolute left-1/2 top-1/3 -translate-x-1/2 -translate-y-1/2 w-56 h-56 rounded-full pointer-events-none"
              style={{
                background: previewItem
                  ? `radial-gradient(circle, ${RARITY_META[previewItem.rarity].glow}, transparent 72%)`
                  : 'radial-gradient(circle, var(--glow-1), transparent 72%)',
                filter: 'blur(26px)',
              }}
            />

            {/* Top Fitting Room Bar */}
            <div className="relative z-10 flex items-center justify-between gap-2 mb-2">
              <div className="min-w-0">
                <div className="text-[9px] font-mono-num uppercase tracking-[0.2em] flex items-center gap-1" style={{ color: previewItem ? RARITY_META[previewItem.rarity].color : 'var(--accent)' }}>
                  <Eye className="w-3 h-3" />
                  {previewItem ? 'TRY-ON PREVIEW' : 'LIVE FITTING ROOM'}
                </div>
                <div className="font-syne font-extrabold text-base truncate leading-tight">
                  {previewItem ? previewItem.name : `${state.avatar.name}'s Current Fit`}
                </div>
              </div>
              {previewItem && (
                <button
                  onClick={() => {
                    onPlayTap();
                    setPreviewItem(null);
                  }}
                  className="glass-card w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  title="Reset Try-On"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 3D Avatar Preview Stage */}
            <div className="relative z-10 flex items-center justify-center -my-1">
              <Avatar25D
                avatar={previewAvatar}
                theme={state.theme}
                customAccent={state.customAccent}
                size={182}
                mood={mood}
                equipPulseKey={equipPulseKey}
                equipFocus={equipFocus}
                showAura={previewBoosts.hypeScore >= 1100 || Boolean(previewItem?.isLimitedDrop)}
              />
            </div>

            {/* Live Stat Delta Strip */}
            <div className="relative z-10 grid grid-cols-3 gap-1.5 mt-2">
              <div className="rounded-2xl p-2 text-center" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[8px] font-mono-num uppercase" style={{ color: 'var(--text-muted)' }}>
                  Run Pay
                </div>
                <div className="font-mono-num font-bold text-xs mt-0.5" style={{ color: 'var(--success)' }}>
                  +{Math.round(previewBoosts.payoutBoost * 100)}%
                </div>
                {previewItem && previewBoosts.payoutBoost !== currentBoosts.payoutBoost && (
                  <div className="text-[8px] font-mono-num opacity-75">
                    {previewBoosts.payoutBoost > currentBoosts.payoutBoost ? '▲' : '▼'} was +{Math.round(currentBoosts.payoutBoost * 100)}%
                  </div>
                )}
              </div>
              <div className="rounded-2xl p-2 text-center" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[8px] font-mono-num uppercase" style={{ color: 'var(--text-muted)' }}>
                  NRG Save
                </div>
                <div className="font-mono-num font-bold text-xs mt-0.5" style={{ color: 'var(--accent-2)' }}>
                  -{Math.round(previewBoosts.energySave * 100)}%
                </div>
              </div>
              <div className="rounded-2xl p-2 text-center" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[8px] font-mono-num uppercase" style={{ color: 'var(--text-muted)' }}>
                  Hype
                </div>
                <div className="font-mono-num font-bold text-xs mt-0.5">
                  {previewBoosts.hypeScore}
                </div>
              </div>
            </div>

            {/* Preview Action CTA */}
            <div className="relative z-10 mt-3 space-y-2">
              {previewItem ? (
                <>
                  <div className="flex items-center justify-between text-[10px] font-mono-num px-1">
                    <span className="flex items-center gap-1.5">
                      {renderColorSwatches(previewItem)}
                      <span className="uppercase" style={{ color: 'var(--text-muted)' }}>
                        {previewItem.brand}
                      </span>
                    </span>
                    <span className="font-bold" style={{ color: RARITY_META[previewItem.rarity].color }}>
                      {RARITY_META[previewItem.rarity].label}
                    </span>
                  </div>

                  {previewOwned ? (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        onEquip(previewItem);
                        triggerPop(previewItem.category);
                        setPreviewItem(null);
                      }}
                      className="w-full py-3 rounded-full font-display font-bold text-sm flex items-center justify-center gap-1.5"
                      style={{
                        background: previewEquipped ? 'var(--success)' : 'var(--accent)',
                        color: previewEquipped ? '#FFFFFF' : 'var(--accent-ink)',
                        boxShadow: 'var(--accent-glow)',
                      }}
                    >
                      <Check className="w-4 h-4" />
                      {previewEquipped ? 'Already Equipped' : 'Equip Preview'}
                    </motion.button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          onPlayTap();
                          setPreviewItem(null);
                        }}
                        className="glass-card py-2.5 rounded-full text-xs font-bold"
                      >
                        Cancel Preview
                      </button>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        disabled={!previewAffordable}
                        onClick={() => {
                          onBuyAndEquip(previewItem);
                          triggerPop(previewItem.category);
                          setPreviewItem(null);
                        }}
                        className="py-2.5 rounded-full text-xs font-mono-num font-extrabold flex items-center justify-center gap-1 disabled:opacity-45"
                        style={{
                          background: RARITY_META[previewItem.rarity].color,
                          color: '#FFFFFF',
                        }}
                      >
                        {!previewAffordable && <Lock className="w-3 h-3" />}
                        Buy {formatINR(previewItem.price)}
                      </motion.button>
                    </div>
                  )}
                </>
              ) : (
                <div className="rounded-2xl px-3 py-2 text-[11px] text-center" style={{ background: 'var(--surface-subtle)', color: 'var(--text-muted)' }}>
                  Click any jacket, cargo, shades, or sneaker card to preview it live before buying.
                </div>
              )}
            </div>
          </div>
        </aside>

        {/* Right Side: Limited Drop Hero + Filters + Visual Item Grid */}
        <div className="lg:col-span-8 space-y-4">
          {/* Limited Drop Hero Card with 3D SVG Showcase */}
          <motion.div
            whileHover={{ y: -2 }}
            onClick={() => handleTryOn(limitedDrop)}
            className="glass-strong rounded-[32px] p-4 sm:p-5 relative overflow-hidden sheen-overlay cursor-pointer"
            style={{
              borderColor: 'rgba(255,30,66,0.5)',
              boxShadow: '0 22px 50px -22px rgba(255,30,66,0.45)',
            }}
          >
            <div
              className="absolute -right-12 -top-12 w-56 h-56 rounded-full pointer-events-none opacity-30"
              style={{ background: '#FF1E42', filter: 'blur(42px)' }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center relative z-10">
              <div className="sm:col-span-5">
                <ItemIllustration item={limitedDrop} className="aspect-[180/128] w-full" />
              </div>

              <div className="sm:col-span-7 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[9px] font-mono-num font-bold uppercase tracking-wider text-white bg-rose-600 flex items-center gap-1">
                    <Flame className="w-3 h-3" />
                    Limited Drop • {state.dropStock} Left
                  </span>
                  <div
                    className="px-2.5 py-1 rounded-full text-[11px] font-mono-num font-bold flex items-center gap-1.5"
                    style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border-strong)' }}
                  >
                    <Clock className="w-3 h-3 text-rose-500" />
                    {countdown.formatted}
                  </div>
                </div>

                <div>
                  <div className="text-[10px] font-mono-num uppercase tracking-[0.2em]" style={{ color: 'var(--text-muted)' }}>
                    {limitedDrop.brand}
                  </div>
                  <h3 className="font-syne font-extrabold text-2xl sm:text-3xl tracking-tight leading-none mt-0.5">
                    {limitedDrop.name}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {renderColorSwatches(limitedDrop)}
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold bg-emerald-500/18 text-emerald-400">
                    +{Math.round(limitedDrop.payoutBoost * 100)}% Run Payout
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold bg-sky-500/18 text-sky-400">
                    -{Math.round(limitedDrop.energySave * 100)}% NRG
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleTryOn(limitedDrop)}
                    className="glass-card px-4 py-2.5 rounded-full text-xs font-bold flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Equip Preview
                  </motion.button>
                  {ownsLimited ? (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        onEquip(limitedDrop);
                        setPreviewItem(null);
                        triggerPop(limitedDrop.category);
                      }}
                      className="flex-1 min-w-[140px] py-2.5 rounded-full font-display font-bold text-xs flex items-center justify-center gap-1"
                      style={{
                        background: equippedLimited ? 'var(--success)' : 'var(--accent)',
                        color: '#FFFFFF',
                      }}
                    >
                      <Check className="w-3.5 h-3.5" />
                      {equippedLimited ? 'Equipped' : 'Equip Grail'}
                    </motion.button>
                  ) : (
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      disabled={state.cash < limitedDrop.price}
                      onClick={() => {
                        onBuyAndEquip(limitedDrop);
                        setPreviewItem(null);
                        triggerPop(limitedDrop.category);
                      }}
                      className="flex-1 min-w-[156px] py-2.5 rounded-full font-syne font-extrabold text-xs flex items-center justify-center gap-1.5 disabled:opacity-45"
                      style={{
                        background: 'linear-gradient(135deg, #FF1E42, #BE123C)',
                        color: '#FFFFFF',
                        boxShadow: '0 10px 28px -8px rgba(255,30,66,0.55)',
                      }}
                    >
                      {state.cash < limitedDrop.price && <Lock className="w-3 h-3" />}
                      Buy for {formatINR(limitedDrop.price)}
                    </motion.button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar py-1">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  onClick={() => {
                    onPlayTap();
                    setFilter(f.id);
                  }}
                  className="relative px-4 py-2 rounded-full text-xs font-bold shrink-0 transition-colors"
                  style={{ color: active ? 'var(--accent-ink)' : 'var(--text-muted)' }}
                >
                  {active && (
                    <motion.span
                      layoutId="vault-filter-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                      className="absolute inset-0 rounded-full"
                      style={{ background: 'var(--accent)', boxShadow: 'var(--accent-glow)' }}
                    />
                  )}
                  <span className="relative z-10">{f.label}</span>
                </button>
              );
            })}
          </div>

          {/* High-Detail Visual Product Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredItems.map((item) => {
              const owned = state.ownedItems.includes(item.id);
              const equipped = state.avatar.equipped[item.category] === item.id;
              const isPreviewing = previewItem?.id === item.id;
              const canAfford = state.cash >= item.price;
              const rMeta = RARITY_META[item.rarity];

              return (
                <motion.div
                  key={item.id}
                  layout
                  whileHover={{ y: -3 }}
                  onClick={() => handleTryOn(item)}
                  className="glass-card rounded-[28px] p-3.5 flex flex-col justify-between gap-3 relative overflow-hidden cursor-pointer group transition-all"
                  style={{
                    borderColor: isPreviewing
                      ? rMeta.color
                      : equipped
                        ? 'var(--success)'
                        : 'var(--border)',
                    boxShadow: isPreviewing ? `0 16px 38px -16px ${rMeta.glow}` : undefined,
                  }}
                >
                  {/* Visual Studio Artwork Box */}
                  <div className="relative">
                    <ItemIllustration item={item} className="aspect-[180/122] w-full transition-transform duration-300 group-hover:scale-[1.03]" />

                    {/* Rarity Badge Overlay */}
                    <span
                      className="absolute left-2.5 top-2.5 px-2 py-0.5 rounded-full text-[9px] font-mono-num font-bold uppercase text-white shadow-md z-20"
                      style={{ background: rMeta.color }}
                    >
                      {rMeta.label}
                    </span>

                    {/* Colorway Swatches Overlay */}
                    <div className="absolute right-2.5 top-2.5 z-20">
                      {renderColorSwatches(item)}
                    </div>

                    {/* Preview / Equipped Pill */}
                    {(isPreviewing || equipped) && (
                      <span
                        className="absolute right-2.5 bottom-2.5 px-2.5 py-0.5 rounded-full text-[9px] font-mono-num font-bold uppercase z-20 flex items-center gap-1 shadow"
                        style={{
                          background: equipped ? 'var(--success)' : 'var(--accent)',
                          color: '#FFFFFF',
                        }}
                      >
                        {equipped ? <Check className="w-2.5 h-2.5" /> : <Eye className="w-2.5 h-2.5" />}
                        {equipped ? 'Equipped' : 'On Avatar'}
                      </span>
                    )}
                  </div>

                  {/* Title & Brand */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-mono-num uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                      <span>{item.brand}</span>
                      <span>{item.palette.style === 'varsity' ? 'VARSITY' : item.category}</span>
                    </div>
                    <h4 className="font-display font-bold text-base leading-snug">{item.name}</h4>
                  </div>

                  {/* Stat Boost Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {item.payoutBoost > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold flex items-center gap-0.5" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--success)' }}>
                        <TrendingUp className="w-2.5 h-2.5" />
                        +{Math.round(item.payoutBoost * 100)}% Run Payout
                      </span>
                    )}
                    {item.energySave > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold flex items-center gap-0.5" style={{ background: 'rgba(56,189,248,0.15)', color: 'var(--accent-2)' }}>
                        <Zap className="w-2.5 h-2.5" />
                        -{Math.round(item.energySave * 100)}% NRG
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold flex items-center gap-0.5" style={{ background: 'var(--surface-subtle)', color: 'var(--text-muted)' }}>
                      <Sparkles className="w-2.5 h-2.5" />
                      +{item.hypeScore}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-0.5" onClick={(e) => e.stopPropagation()}>
                    <motion.button
                      whileTap={{ scale: 0.94 }}
                      onClick={() => handleTryOn(item)}
                      className="glass-card py-2.5 rounded-full text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <Eye className="w-3 h-3" />
                      Equip Preview
                    </motion.button>

                    {owned ? (
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        onClick={() => {
                          onEquip(item);
                          setPreviewItem(null);
                          triggerPop(item.category);
                        }}
                        className="py-2.5 rounded-full text-[11px] font-bold flex items-center justify-center gap-1"
                        style={{
                          background: equipped ? 'rgba(16,185,129,0.18)' : 'var(--accent)',
                          color: equipped ? 'var(--success)' : 'var(--accent-ink)',
                          border: equipped ? '1px solid var(--success)' : undefined,
                        }}
                      >
                        {equipped && <Check className="w-3 h-3" />}
                        {equipped ? 'Equipped' : 'Equip'}
                      </motion.button>
                    ) : (
                      <motion.button
                        whileTap={{ scale: 0.94 }}
                        disabled={!canAfford}
                        onClick={() => {
                          onBuyAndEquip(item);
                          setPreviewItem(null);
                          triggerPop(item.category);
                        }}
                        className="py-2.5 rounded-full text-[11px] font-mono-num font-extrabold flex items-center justify-center gap-1 disabled:opacity-40"
                        style={{
                          background: 'var(--text)',
                          color: 'var(--bg)',
                        }}
                      >
                        {!canAfford && <Lock className="w-3 h-3" />}
                        Buy {formatINR(item.price)}
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
