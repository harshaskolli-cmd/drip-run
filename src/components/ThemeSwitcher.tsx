import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Palette, RotateCcw, Sparkles, X } from 'lucide-react';
import { ACCENT_SWATCHES, THEME_LIST, THEMES, type ThemeId } from '../data/gameData';

interface ThemeSwitcherProps {
  theme: ThemeId;
  customAccent: string | null;
  onChange: (theme: ThemeId) => void;
  onCustomAccentChange: (hex: string | null) => void;
  compact?: boolean;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  theme,
  customAccent,
  onChange,
  onCustomAccentChange,
  compact = false,
}) => {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const meta = THEMES[theme];
  const activeAccent = customAccent || meta.accent;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={panelRef}>
      {/* Trigger Pill */}
      <motion.button
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((o) => !o)}
        className="glass-card inline-flex items-center gap-2 rounded-full pl-2 pr-3 py-1.5 text-[11px] font-bold tracking-wide"
        style={{
          borderColor: open ? activeAccent : 'var(--border-strong)',
          boxShadow: open ? 'var(--accent-glow)' : undefined,
        }}
        aria-label="Open Vibe Studio"
      >
        <span
          className="w-5 h-5 rounded-full border border-white/30 shadow-inner shrink-0"
          style={{ background: customAccent || meta.swatch }}
        />
        {!compact && (
          <>
            <span className="hidden sm:inline">{meta.short}</span>
            <Palette className="w-3.5 h-3.5 opacity-75" />
          </>
        )}
      </motion.button>

      {/* Vibe Studio Popover */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            className="fixed sm:absolute right-3 sm:right-0 top-14 sm:top-11 z-[90] w-[calc(100vw-24px)] max-w-[348px] glass-strong rounded-[28px] p-4 shadow-2xl"
            style={{ borderColor: 'var(--border-strong)' }}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-mono-num uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
                  <Sparkles className="w-3 h-3" />
                  Vibe Studio
                </div>
                <div className="font-syne font-extrabold text-base leading-tight">
                  8 Presets + Custom Accent
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
                style={{ color: 'var(--text-muted)' }}
                aria-label="Close Vibe Studio"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 8 Theme Grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              {THEME_LIST.map((preset) => {
                const active = preset.id === theme;
                return (
                  <motion.button
                    key={preset.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onChange(preset.id)}
                    className="rounded-2xl p-2 flex items-center gap-2.5 text-left transition-all relative overflow-hidden"
                    style={{
                      background: active ? 'var(--accent-soft)' : 'var(--surface-subtle)',
                      border: `1.5px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                    }}
                  >
                    <span
                      className="w-8 h-8 rounded-xl shrink-0 border border-white/20 shadow-md flex items-center justify-center"
                      style={{ background: preset.swatch }}
                    >
                      {active && (
                        <Check
                          className="w-3.5 h-3.5 drop-shadow"
                          style={{ color: preset.isLight ? '#0D0D14' : '#FFFFFF' }}
                        />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold leading-tight truncate">
                        {preset.short}
                      </div>
                      <div className="text-[9px] font-mono-num opacity-65 truncate">
                        {preset.badge.split('//')[0].trim()}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Accent Color Customizer */}
            <div className="pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono-num uppercase tracking-[0.16em]" style={{ color: 'var(--text-muted)' }}>
                  Custom Accent Override
                </span>
                {customAccent && (
                  <button
                    onClick={() => onCustomAccentChange(null)}
                    className="text-[10px] font-bold flex items-center gap-1 hover:underline"
                    style={{ color: 'var(--accent)' }}
                  >
                    <RotateCcw className="w-2.5 h-2.5" />
                    Reset
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {ACCENT_SWATCHES.map((swatch) => {
                  const active = (customAccent || '').toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <motion.button
                      key={swatch.hex}
                      whileTap={{ scale: 0.86 }}
                      onClick={() => onCustomAccentChange(swatch.hex)}
                      title={swatch.label}
                      className="w-7 h-7 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                      style={{
                        background: swatch.hex,
                        boxShadow: active
                          ? '0 0 0 2px var(--bg), 0 0 0 4px var(--text)'
                          : '0 2px 8px rgba(0,0,0,0.28)',
                      }}
                    >
                      {active && <Check className="w-3 h-3 text-white drop-shadow" />}
                    </motion.button>
                  );
                })}

                {/* Custom Hex Color Wheel */}
                <label
                  title="Pick any custom hex color"
                  className="w-7 h-7 rounded-full flex items-center justify-center cursor-pointer border-2 border-dashed overflow-hidden relative"
                  style={{ borderColor: 'var(--border-strong)' }}
                >
                  <Palette className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="color"
                    value={activeAccent.startsWith('#') ? activeAccent : '#8b5cf6'}
                    onChange={(e) => onCustomAccentChange(e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
