import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Dice5,
  Glasses,
  Palette,
  Shirt,
  Smile,
  Sparkles,
  User,
  Users,
} from 'lucide-react';
import {
  type AvatarConfig,
  BODY_TYPES,
  EXPRESSIONS,
  GENDERS,
  HAIR_COLORS,
  HAIR_STYLES,
  SHOP_ITEMS,
  SKIN_TONES,
  type ThemeId,
  THEMES,
  getEquippedBoosts,
} from '../data/gameData';
import { Avatar25D } from './Avatar25D';
import { ThemeSwitcher } from './ThemeSwitcher';

interface AvatarStudioProps {
  avatar: AvatarConfig;
  theme: ThemeId;
  customAccent: string | null;
  ownedItems: string[];
  isEditing?: boolean;
  onThemeChange: (theme: ThemeId) => void;
  onCustomAccentChange: (hex: string | null) => void;
  onAvatarChange: (avatar: AvatarConfig) => void;
  onEnterWorld: () => void;
  onPlayTap: () => void;
  onPlayEquip: () => void;
}

type TabId = 'identity' | 'skin' | 'hair' | 'face' | 'hoodie' | 'eyewear' | 'sneakers';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'identity', label: 'Build', icon: <Users className="w-3.5 h-3.5" /> },
  { id: 'skin', label: 'Skin', icon: <User className="w-3.5 h-3.5" /> },
  { id: 'hair', label: 'Hair', icon: <Palette className="w-3.5 h-3.5" /> },
  { id: 'face', label: 'Vibe', icon: <Smile className="w-3.5 h-3.5" /> },
  { id: 'hoodie', label: 'Hoodie', icon: <Shirt className="w-3.5 h-3.5" /> },
  { id: 'eyewear', label: 'Shades', icon: <Glasses className="w-3.5 h-3.5" /> },
  { id: 'sneakers', label: 'Kicks', icon: <Sparkles className="w-3.5 h-3.5" /> },
];

export const AvatarStudio: React.FC<AvatarStudioProps> = ({
  avatar,
  theme,
  customAccent,
  ownedItems,
  isEditing = false,
  onThemeChange,
  onCustomAccentChange,
  onAvatarChange,
  onEnterWorld,
  onPlayTap,
  onPlayEquip,
}) => {
  const [tab, setTab] = useState<TabId>('identity');
  const [mood, setMood] = useState<'idle' | 'equip' | 'celebrate'>('idle');
  const [equipPulseKey, setEquipPulseKey] = useState(0);
  const [equipFocus, setEquipFocus] = useState<'hoodie' | 'eyewear' | 'sneakers' | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const availableHoodies = useMemo(
    () => SHOP_ITEMS.filter((i) => i.category === 'hoodie' && (i.starter || ownedItems.includes(i.id))),
    [ownedItems]
  );
  const availableEyewear = useMemo(
    () => SHOP_ITEMS.filter((i) => i.category === 'eyewear' && (i.starter || ownedItems.includes(i.id))),
    [ownedItems]
  );
  const availableSneakers = useMemo(
    () => SHOP_ITEMS.filter((i) => i.category === 'sneakers' && (i.starter || ownedItems.includes(i.id))),
    [ownedItems]
  );

  const boosts = getEquippedBoosts(avatar);

  const triggerEquipPop = (focus: 'hoodie' | 'eyewear' | 'sneakers' | null = null) => {
    setEquipFocus(focus);
    setEquipPulseKey((k) => k + 1);
    setMood('equip');
    onPlayEquip();
    window.setTimeout(() => setMood('idle'), 560);
  };

  const handleShuffle = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    onAvatarChange({
      ...avatar,
      gender: pick(GENDERS).id,
      bodyType: pick(BODY_TYPES).id,
      skinTone: pick(SKIN_TONES).id,
      hairStyle: pick(HAIR_STYLES).id,
      hairColor: pick(HAIR_COLORS).hex,
      expression: pick(EXPRESSIONS).id,
      equipped: {
        hoodie: pick(availableHoodies).id,
        pants: avatar.equipped.pants || 'pants-obsidian',
        eyewear: pick(availableEyewear).id,
        sneakers: pick(availableSneakers).id,
      },
    });
    setEquipFocus('hoodie');
    setEquipPulseKey((k) => k + 1);
    setMood('celebrate');
    onPlayEquip();
    window.setTimeout(() => setMood('idle'), 850);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: py * -8, y: px * 12 });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen flex flex-col px-4 py-4 sm:py-6 max-w-5xl mx-auto relative z-10"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-2xl flex items-center justify-center font-syne font-extrabold text-sm shadow-lg"
            style={{
              background: 'var(--chrome)',
              color: theme === 'editorial' || theme === 'matcha' ? '#FFFFFF' : '#09090D',
            }}
          >
            D/
          </div>
          <div>
            <div className="font-syne font-extrabold tracking-tight text-lg leading-none">
              DRIP//RUN
            </div>
            <div
              className="text-[10px] font-mono-num tracking-[0.2em] uppercase mt-0.5"
              style={{ color: 'var(--text-muted)' }}
            >
              {THEMES[theme].badge} • 3D STUDIO
            </div>
          </div>
        </div>
        <ThemeSwitcher
          theme={theme}
          customAccent={customAccent}
          onChange={onThemeChange}
          onCustomAccentChange={onCustomAccentChange}
        />
      </div>

      {/* Main Split Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 items-stretch">
        {/* Left: Sculpted 3D-Look Avatar Podium */}
        <motion.div
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          className="lg:col-span-5 glass-strong rounded-[32px] p-5 flex flex-col items-center justify-between relative overflow-hidden min-h-[430px] sm:min-h-[500px]"
        >
          <div className="w-full flex items-center justify-between relative z-10">
            <span
              className="px-3 py-1 rounded-full text-[10px] font-mono-num font-bold tracking-[0.16em] uppercase"
              style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
            >
              {GENDERS.find((g) => g.id === avatar.gender)?.label} • {BODY_TYPES.find((b) => b.id === avatar.bodyType)?.label}
            </span>
            <motion.button
              whileTap={{ scale: 0.9, rotate: 180 }}
              transition={{ type: 'spring', stiffness: 400, damping: 18 }}
              onClick={handleShuffle}
              className="glass-card w-9 h-9 rounded-full flex items-center justify-center"
              title="Shuffle Drip"
            >
              <Dice5 className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Radial Stage Glow */}
          <div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full pointer-events-none"
            style={{
              background: 'radial-gradient(circle, var(--glow-1) 0%, transparent 72%)',
              filter: 'blur(30px)',
            }}
          />

          {/* Orbiting Stat Chips */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:flex absolute left-4 top-24 glass-card rounded-2xl px-3 py-2 flex-col z-10"
          >
            <span className="text-[9px] font-bold tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
              Hype Score
            </span>
            <span className="font-mono-num font-bold text-sm">{boosts.hypeScore}</span>
          </motion.div>
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden sm:flex absolute right-4 bottom-28 glass-card rounded-2xl px-3 py-2 flex-col z-10"
          >
            <span className="text-[9px] font-bold tracking-widest uppercase" style={{ color: 'var(--text-muted)' }}>
              Fit Boost
            </span>
            <span className="font-mono-num font-bold text-sm" style={{ color: 'var(--accent)' }}>
              +{Math.round(boosts.payoutBoost * 100)}% ₹
            </span>
          </motion.div>

          {/* 3D Tilted Avatar */}
          <motion.div
            animate={{ rotateX: tilt.x, rotateY: tilt.y }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
            style={{ perspective: 950 }}
            className="relative z-10 my-1"
          >
            <Avatar25D
              avatar={avatar}
              theme={theme}
              customAccent={customAccent}
              size={220}
              mood={mood}
              equipPulseKey={equipPulseKey}
              equipFocus={equipFocus}
              showAura
            />
          </motion.div>

          {/* Podium Ring */}
          <div
            className="w-56 h-10 rounded-full -mt-12 mb-2 pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse, var(--accent-soft) 0%, transparent 72%)',
              border: '1px solid var(--border-strong)',
              transform: 'rotateX(68deg)',
            }}
          />

          {/* Handle Input */}
          <div className="w-full relative z-10">
            <label
              className="block text-[10px] font-mono-num font-bold tracking-[0.18em] uppercase mb-1.5 text-center"
              style={{ color: 'var(--text-muted)' }}
            >
              Street Handle
            </label>
            <input
              type="text"
              maxLength={14}
              value={avatar.name}
              onChange={(e) => onAvatarChange({ ...avatar, name: e.target.value.toUpperCase() })}
              placeholder="YOUR HANDLE"
              className="w-full text-center font-syne font-extrabold text-lg tracking-wider rounded-2xl px-4 py-2.5 outline-none transition-all"
              style={{
                background: 'var(--surface-subtle)',
                border: '1px solid var(--border-strong)',
                color: 'var(--text)',
              }}
            />
          </div>
        </motion.div>

        {/* Right: Tactile Customizer Panel */}
        <div className="lg:col-span-7 glass-card rounded-[32px] p-4 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="mb-4">
              <h1 className="font-syne font-extrabold text-2xl sm:text-3xl tracking-tight leading-tight">
                Sculpt Your <span className="text-chrome">Main Character.</span>
              </h1>
              <p className="text-xs sm:text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                Dial in identity, build, hair texture, and layered drip before dropping into the 3D city grid.
              </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1 mb-4">
              {TABS.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      onPlayTap();
                      setTab(t.id);
                    }}
                    className="relative px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
                    style={{ color: active ? 'var(--accent-ink)' : 'var(--text-muted)' }}
                  >
                    {active && (
                      <motion.span
                        layoutId="studio-tab-pill"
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

            {/* Tab Content */}
            <div className="min-h-[240px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  {tab === 'identity' && (
                    <div className="space-y-4">
                      <div>
                        <div className="text-[10px] font-mono-num font-bold tracking-[0.16em] uppercase mb-2" style={{ color: 'var(--text-muted)' }}>
                          Gender Presentation
                        </div>
                        <div className="grid grid-cols-3 gap-2.5">
                          {GENDERS.map((g) => {
                            const active = avatar.gender === g.id;
                            return (
                              <motion.button
                                key={g.id}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                  onAvatarChange({ ...avatar, gender: g.id });
                                  triggerEquipPop('eyewear');
                                }}
                                className="glass-card rounded-2xl p-3 text-left transition-all"
                                style={{
                                  borderColor: active ? 'var(--accent)' : 'var(--border)',
                                  background: active ? 'var(--accent-soft)' : undefined,
                                }}
                              >
                                <div className="font-display font-bold text-sm">{g.label}</div>
                                <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                                  {g.tag}
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] font-mono-num font-bold tracking-[0.16em] uppercase mb-2" style={{ color: 'var(--text-muted)' }}>
                          Body Type / Silhouette
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {BODY_TYPES.map((b) => {
                            const active = avatar.bodyType === b.id;
                            return (
                              <motion.button
                                key={b.id}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => {
                                  onAvatarChange({ ...avatar, bodyType: b.id });
                                  triggerEquipPop('hoodie');
                                }}
                                className="glass-card rounded-2xl p-3 text-left transition-all"
                                style={{
                                  borderColor: active ? 'var(--accent)' : 'var(--border)',
                                  background: active ? 'var(--accent-soft)' : undefined,
                                }}
                              >
                                <div className="font-display font-bold text-xs">{b.label}</div>
                                <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                                  {b.desc}
                                </div>
                              </motion.button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {tab === 'skin' && (
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                      {SKIN_TONES.map((s) => {
                        const active = avatar.skinTone === s.id;
                        return (
                          <motion.button
                            key={s.id}
                            whileTap={{ scale: 0.92 }}
                            onClick={() => {
                              onAvatarChange({ ...avatar, skinTone: s.id });
                              triggerEquipPop('eyewear');
                            }}
                            className="glass-card rounded-2xl p-3 flex flex-col items-center gap-2 transition-all"
                            style={{
                              borderColor: active ? 'var(--accent)' : 'var(--border)',
                              boxShadow: active ? 'var(--accent-glow)' : undefined,
                            }}
                          >
                            <span
                              className="w-11 h-11 rounded-full shadow-inner"
                              style={{
                                background: `radial-gradient(circle at 35% 30%, ${s.highlight}, ${s.base} 60%, ${s.deep})`,
                              }}
                            />
                            <span className="text-[11px] font-semibold">{s.label}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}

                  {tab === 'hair' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {HAIR_STYLES.map((h) => {
                          const active = avatar.hairStyle === h.id;
                          return (
                            <motion.button
                              key={h.id}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => {
                                onAvatarChange({ ...avatar, hairStyle: h.id });
                                triggerEquipPop('eyewear');
                              }}
                              className="glass-card rounded-2xl px-3 py-2.5 text-left transition-all"
                              style={{
                                borderColor: active ? 'var(--accent)' : 'var(--border)',
                                background: active ? 'var(--accent-soft)' : undefined,
                              }}
                            >
                              <div className="text-xs font-bold">{h.label}</div>
                              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                                {active ? 'Equipped' : 'Preview'}
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                      <div>
                        <div className="text-[10px] font-mono-num font-bold tracking-[0.16em] uppercase mb-2" style={{ color: 'var(--text-muted)' }}>
                          Hair Dye
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                          {HAIR_COLORS.map((c) => {
                            const active = avatar.hairColor === c.hex;
                            return (
                              <motion.button
                                key={c.id}
                                whileTap={{ scale: 0.88 }}
                                onClick={() => {
                                  onAvatarChange({ ...avatar, hairColor: c.hex });
                                  triggerEquipPop('eyewear');
                                }}
                                title={c.label}
                                className="w-9 h-9 rounded-full"
                                style={{
                                  background: c.hex,
                                  boxShadow: active
                                    ? '0 0 0 3px var(--bg), 0 0 0 5px var(--accent)'
                                    : '0 4px 10px rgba(0,0,0,0.25)',
                                }}
                              />
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {tab === 'face' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {EXPRESSIONS.map((ex) => {
                        const active = avatar.expression === ex.id;
                        return (
                          <motion.button
                            key={ex.id}
                            whileTap={{ scale: 0.94 }}
                            onClick={() => {
                              onAvatarChange({ ...avatar, expression: ex.id });
                              triggerEquipPop('eyewear');
                            }}
                            className="glass-card rounded-2xl p-3.5 flex items-center gap-3 transition-all"
                            style={{
                              borderColor: active ? 'var(--accent)' : 'var(--border)',
                              background: active ? 'var(--accent-soft)' : undefined,
                            }}
                          >
                            <span className="text-2xl">{ex.emoji}</span>
                            <div className="text-left">
                              <div className="text-xs font-bold">{ex.label}</div>
                              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                                {active ? 'Active mood' : 'Preview'}
                              </div>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}

                  {(tab === 'hoodie' || tab === 'eyewear' || tab === 'sneakers') && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(tab === 'hoodie'
                        ? availableHoodies
                        : tab === 'eyewear'
                          ? availableEyewear
                          : availableSneakers
                      ).map((item) => {
                        const active = avatar.equipped[tab] === item.id;
                        return (
                          <motion.button
                            key={item.id}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => {
                              onAvatarChange({
                                ...avatar,
                                equipped: { ...avatar.equipped, [tab]: item.id },
                              });
                              triggerEquipPop(tab);
                            }}
                            className="glass-card rounded-2xl p-3.5 flex items-center gap-3 text-left transition-all"
                            style={{
                              borderColor: active ? 'var(--accent)' : 'var(--border)',
                              background: active ? 'var(--accent-soft)' : undefined,
                            }}
                          >
                            <div
                              className="w-12 h-12 rounded-2xl shrink-0 border flex items-center justify-center"
                              style={{
                                background:
                                  item.palette.style === 'none'
                                    ? 'var(--surface-subtle)'
                                    : `linear-gradient(135deg, ${item.palette.primary}, ${item.palette.secondary})`,
                                borderColor: 'rgba(255,255,255,0.2)',
                              }}
                            >
                              <span
                                className="w-3 h-3 rounded-full"
                                style={{ background: item.palette.style === 'none' ? 'var(--text-muted)' : item.palette.accent }}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold truncate">{item.name}</span>
                                <span
                                  className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full shrink-0"
                                  style={{ background: 'var(--surface-subtle)', color: 'var(--text-muted)' }}
                                >
                                  {item.rarity}
                                </span>
                              </div>
                              <div className="text-[11px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                                {item.brand}
                                {item.payoutBoost > 0 ? ` • +${Math.round(item.payoutBoost * 100)}% ₹` : ''}
                              </div>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* CTA Footer */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Equipping new gear triggers live <strong style={{ color: 'var(--text)' }}>zoom & Aura flash</strong>.
            </div>
            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setMood('celebrate');
                onEnterWorld();
              }}
              className="relative overflow-hidden sheen-overlay px-7 py-3.5 rounded-full font-display font-bold text-sm tracking-wide flex items-center justify-center gap-2 shrink-0"
              style={{
                background: 'var(--accent)',
                color: 'var(--accent-ink)',
                boxShadow: 'var(--accent-glow)',
              }}
            >
              <span>{isEditing ? 'Save & Return' : 'Enter World'}</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
