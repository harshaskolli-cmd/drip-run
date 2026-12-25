import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Clock,
  Flame,
  Lock,
  Sparkles,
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

interface DripVaultProps {
  state: GameState;
  onBack: () => void;
  onBuyAndEquip: (item: ShopItem) => void;
  onEquip: (item: ShopItem) => void;
  onPlayTap: () => void;
}

const FILTERS: { id: 'all' | ItemCategory; label: string }[] = [
  { id: 'all', label: 'All Drops' },
  { id: 'hoodie', label: 'Hoodies' },
  { id: 'eyewear', label: 'Shades & Goggles' },
  { id: 'sneakers', label: 'Sneakers' },
];

const RARITY_COLOR: Record<ShopItem['rarity'], string> = {
  Common: '#94A3B8',
  Rare: '#38BDF8',
  Grail: '#A78BFA',
  Limited: '#FF1E42',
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="px-3 sm:px-5 pt-3 pb-24 max-w-6xl mx-auto space-y-4"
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
              ZONE 03 • ARCHIVE STORE
            </div>
            <h2 className="font-syne font-extrabold text-2xl sm:text-3xl leading-tight">
              Drip Vault
            </h2>
          </div>
        </div>

        <div className="glass-card rounded-full px-3.5 py-1.5 text-xs font-mono-num font-bold">
          {state.ownedItems.length}/{SHOP_ITEMS.length} Owned
        </div>
      </div>

      {/* Top Split: Limited Drop Hero + Live Fitting Room */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Limited Drop Hero Card */}
        <motion.div
          whileHover={{ y: -2 }}
          className="lg:col-span-7 glass-strong rounded-[32px] p-5 sm:p-6 relative overflow-hidden sheen-overlay flex flex-col justify-between gap-4"
          style={{
            borderColor: 'rgba(255,30,66,0.45)',
            boxShadow: '0 20px 48px -20px rgba(255,30,66,0.38)',
          }}
        >
          <div
            className="absolute -right-12 -top-12 w-56 h-56 rounded-full pointer-events-none opacity-30"
            style={{ background: '#FF1E42', filter: 'blur(42px)' }}
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
            <span className="px-3 py-1 rounded-full text-[10px] font-mono-num font-bold uppercase tracking-wider text-white bg-rose-600 flex items-center gap-1">
              <Flame className="w-3 h-3" />
              Limited Drop • {state.dropStock} Left
            </span>
            <div
              className="px-3 py-1 rounded-full text-xs font-mono-num font-bold flex items-center gap-1.5"
              style={{ background: 'var(--surface-subtle)', border: '1px solid var(--border-strong)' }}
            >
              <Clock className="w-3.5 h-3.5 text-rose-500" />
              {countdown.formatted}
            </div>
          </div>

          <div className="relative z-10 space-y-2">
            <div className="text-[11px] font-mono-num uppercase tracking-[0.22em]" style={{ color: 'var(--text-muted)' }}>
              {limitedDrop.brand}
            </div>
            <h3 className="font-syne font-extrabold text-2xl sm:text-4xl tracking-tight leading-none">
              {limitedDrop.name}
            </h3>
            <p className="text-xs sm:text-sm max-w-md" style={{ color: 'var(--text-muted)' }}>
              {limitedDrop.description}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono-num font-bold" style={{ background: 'rgba(16,185,129,0.16)', color: 'var(--success)' }}>
                +{Math.round(limitedDrop.payoutBoost * 100)}% PAYOUT
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono-num font-bold" style={{ background: 'rgba(56,189,248,0.16)', color: 'var(--accent-2)' }}>
                -{Math.round(limitedDrop.energySave * 100)}% ENERGY
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-mono-num font-bold" style={{ background: 'var(--surface-subtle)' }}>
                +{limitedDrop.hypeScore} HYPE
              </span>
            </div>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-2.5 pt-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                onPlayTap();
                setPreviewItem(limitedDrop);
                triggerPop(limitedDrop.category);
              }}
              className="glass-card px-4 py-3 rounded-full text-xs font-bold"
            >
              Try On Fit
            </motion.button>

            {ownsLimited ? (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  onEquip(limitedDrop);
                  setPreviewItem(null);
                  triggerPop(limitedDrop.category);
                }}
                className="flex-1 min-w-[160px] py-3 rounded-full font-display font-bold text-sm flex items-center justify-center gap-1.5"
                style={{
                  background: equippedLimited ? 'var(--success)' : 'var(--accent)',
                  color: '#FFFFFF',
                }}
              >
                <Check className="w-4 h-4" />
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
                className="flex-1 min-w-[180px] py-3 rounded-full font-syne font-extrabold text-sm flex items-center justify-center gap-2 disabled:opacity-45"
                style={{
                  background: 'linear-gradient(135deg, #FF1E42, #BE123C)',
                  color: '#FFFFFF',
                  boxShadow: '0 10px 28px -8px rgba(255,30,66,0.55)',
                }}
              >
                {state.cash < limitedDrop.price && <Lock className="w-3.5 h-3.5" />}
                Cop Drop • {formatINR(limitedDrop.price)}
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Live Fitting Room Preview */}
        <div className="lg:col-span-5 glass-card rounded-[32px] p-5 flex items-center justify-between gap-3 relative overflow-hidden">
          <div className="flex flex-col justify-between h-full gap-3 z-10 min-w-0 flex-1">
            <div>
              <div className="text-[10px] font-mono-num uppercase tracking-[0.18em]" style={{ color: 'var(--accent)' }}>
                {previewItem ? 'TRYING ON' : 'LIVE FIT'}
              </div>
              <div className="font-display font-bold text-base truncate mt-0.5">
                {previewItem ? previewItem.name : `${state.avatar.name}'s Drip`}
              </div>
              {previewItem && (
                <button
                  onClick={() => setPreviewItem(null)}
                  className="text-[10px] underline mt-1"
                  style={{ color: 'var(--text-muted)' }}
                >
                  Reset preview
                </button>
              )}
            </div>

            <div className="space-y-2">
              <div className="rounded-2xl px-3 py-2" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[9px] uppercase font-bold" style={{ color: 'var(--text-muted)' }}>
                  Payout Mult
                </div>
                <div className="font-mono-num font-bold text-sm" style={{ color: 'var(--success)' }}>
                  +{Math.round(previewBoosts.payoutBoost * 100)}%
                  {previewItem && previewBoosts.payoutBoost !== currentBoosts.payoutBoost && (
                    <span className="text-[10px] ml-1 opacity-75">
                      (was +{Math.round(currentBoosts.payoutBoost * 100)}%)
                    </span>
                  )}
                </div>
              </div>
              <div className="rounded-2xl px-3 py-2" style={{ background: 'var(--surface-subtle)' }}>
                <div className="text-[9px] uppercase font-bold" style={{ color: 'var(--text-muted)' }}>
                  Energy Save
                </div>
                <div className="font-mono-num font-bold text-sm flex items-center gap-1" style={{ color: 'var(--accent-2)' }}>
                  <Zap className="w-3 h-3" />-{Math.round(previewBoosts.energySave * 100)}%
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 -mr-2">
            <Avatar25D
              avatar={previewAvatar}
              theme={state.theme}
              customAccent={state.customAccent}
              size={148}
              mood={mood}
              equipPulseKey={equipPulseKey}
              equipFocus={equipFocus}
              showAura={previewBoosts.hypeScore >= 1200}
            />
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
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

      {/* Store Catalog Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredItems.map((item) => {
          const owned = state.ownedItems.includes(item.id);
          const equipped = state.avatar.equipped[item.category] === item.id;
          const canAfford = state.cash >= item.price;
          const rarityColor = RARITY_COLOR[item.rarity];

          return (
            <motion.div
              key={item.id}
              layout
              whileHover={{ y: -3 }}
              className="glass-card rounded-[28px] p-4 flex flex-col justify-between gap-3 relative overflow-hidden"
              style={{
                borderColor: equipped ? 'var(--accent)' : 'var(--border)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  className="w-14 h-14 rounded-2xl border flex items-center justify-center shrink-0 shadow-inner"
                  style={{
                    background:
                      item.palette.style === 'none'
                        ? 'var(--surface-subtle)'
                        : `linear-gradient(135deg, ${item.palette.primary}, ${item.palette.secondary})`,
                    borderColor: 'rgba(255,255,255,0.2)',
                  }}
                >
                  <Sparkles
                    className="w-5 h-5"
                    style={{ color: item.palette.style === 'none' ? 'var(--text-muted)' : item.palette.accent }}
                  />
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span
                    className="px-2 py-0.5 rounded-full text-[9px] font-mono-num font-bold uppercase text-white"
                    style={{ background: rarityColor }}
                  >
                    {item.rarity}
                  </span>
                  <span className="text-[10px] font-mono-num uppercase" style={{ color: 'var(--text-muted)' }}>
                    {item.category}
                  </span>
                </div>
              </div>

              <div>
                <div className="text-[10px] font-mono-num uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                  {item.brand}
                </div>
                <h4 className="font-display font-bold text-base leading-snug">{item.name}</h4>
                <p className="text-[11px] mt-1 leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {item.description}
                </p>
              </div>

              {/* Boost Badges */}
              <div className="flex flex-wrap gap-1.5">
                {item.payoutBoost > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold" style={{ background: 'rgba(16,185,129,0.14)', color: 'var(--success)' }}>
                    +{Math.round(item.payoutBoost * 100)}% ₹
                  </span>
                )}
                {item.energySave > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold" style={{ background: 'rgba(56,189,248,0.14)', color: 'var(--accent-2)' }}>
                    -{Math.round(item.energySave * 100)}% NRG
                  </span>
                )}
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-num font-bold" style={{ background: 'var(--surface-subtle)', color: 'var(--text-muted)' }}>
                  +{item.hypeScore} HYPE
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                {!equipped && (
                  <button
                    onClick={() => {
                      onPlayTap();
                      setPreviewItem(item);
                      triggerPop(item.category);
                    }}
                    className="glass-card px-3 py-2.5 rounded-full text-[11px] font-bold shrink-0"
                  >
                    Try On
                  </button>
                )}

                {owned ? (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      onEquip(item);
                      setPreviewItem(null);
                      triggerPop(item.category);
                    }}
                    className="flex-1 py-2.5 rounded-full text-xs font-bold flex items-center justify-center gap-1"
                    style={{
                      background: equipped ? 'rgba(16,185,129,0.18)' : 'var(--accent)',
                      color: equipped ? 'var(--success)' : 'var(--accent-ink)',
                      border: equipped ? '1px solid var(--success)' : undefined,
                    }}
                  >
                    {equipped && <Check className="w-3.5 h-3.5" />}
                    {equipped ? 'Equipped' : 'Equip'}
                  </motion.button>
                ) : (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    disabled={!canAfford}
                    onClick={() => {
                      onBuyAndEquip(item);
                      setPreviewItem(null);
                      triggerPop(item.category);
                    }}
                    className="flex-1 py-2.5 rounded-full text-xs font-mono-num font-extrabold flex items-center justify-center gap-1 disabled:opacity-40"
                    style={{
                      background: 'var(--text)',
                      color: 'var(--bg)',
                    }}
                  >
                    {!canAfford && <Lock className="w-3 h-3" />}
                    Buy • {formatINR(item.price)}
                  </motion.button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
