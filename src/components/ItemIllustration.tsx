import React, { useId } from 'react';
import { type ShopItem } from '../data/gameData';

interface ItemIllustrationProps {
  item: ShopItem;
  className?: string;
  size?: number | string;
}

export const ItemIllustration: React.FC<ItemIllustrationProps> = ({
  item,
  className = '',
  size = '100%',
}) => {
  const uid = useId().replace(/:/g, '');
  const { primary, secondary, accent, detail, style } = item.palette;

  const rarityGlow =
    item.rarity === 'Limited'
      ? '#FF1E42'
      : item.rarity === 'Grail'
        ? '#A78BFA'
        : item.rarity === 'Rare'
          ? '#38BDF8'
          : '#94A3B8';

  const renderArtwork = () => {
    // EYEWEAR
    if (item.category === 'eyewear') {
      if (style === 'none') {
        return (
          <g>
            <circle cx="90" cy="64" r="28" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5 5" opacity="0.35" />
            <path d="M74 64 Q90 50 106 64 Q90 78 74 64 Z" fill="none" stroke="currentColor" strokeWidth="2.5" opacity="0.6" />
            <circle cx="90" cy="64" r="6" fill="currentColor" opacity="0.45" />
          </g>
        );
      }

      if (style === 'rect') {
        return (
          <g transform="translate(0, 6)">
            {/* Shadow */}
            <ellipse cx="90" cy="86" rx="58" ry="8" fill="rgba(0,0,0,0.34)" />
            {/* Temples */}
            <path d="M26 52 L16 44 L22 39 L38 48 Z" fill={secondary} opacity="0.85" />
            <path d="M154 52 L164 44 L158 39 L142 48 Z" fill={secondary} opacity="0.85" />
            {/* Outer Frame */}
            <rect x="26" y="42" width="56" height="33" rx="9" fill={`url(#pGrad-${uid})`} stroke={detail} strokeWidth="2.5" />
            <rect x="98" y="42" width="56" height="33" rx="9" fill={`url(#pGrad-${uid})`} stroke={detail} strokeWidth="2.5" />
            {/* Bridge */}
            <path d="M81 51 Q90 45 99 51" stroke={secondary} strokeWidth="6" strokeLinecap="round" fill="none" />
            <path d="M81 50 Q90 44.5 99 50" stroke={detail} strokeWidth="1.5" opacity="0.6" fill="none" />
            {/* Tinted Lenses */}
            <rect x="31" y="47" width="46" height="23" rx="6" fill={`url(#lens-${uid})`} />
            <rect x="103" y="47" width="46" height="23" rx="6" fill={`url(#lens-${uid})`} />
            {/* Gloss Streaks */}
            <path d="M40 48 L54 69 M49 48 L60 64" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.52" />
            <path d="M112 48 L126 69 M121 48 L132 64" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" opacity="0.52" />
          </g>
        );
      }

      if (style === 'visor') {
        return (
          <g transform="translate(0, 6)">
            <ellipse cx="90" cy="88" rx="62" ry="8" fill="rgba(0,0,0,0.36)" />
            {/* Wrap Arms */}
            <path d="M22 48 Q12 42 18 33 L36 39 Z" fill="#14141C" stroke={detail} strokeWidth="1.5" />
            <path d="M158 48 Q168 42 162 33 L144 39 Z" fill="#14141C" stroke={detail} strokeWidth="1.5" />
            {/* Sleek Blade Shield */}
            <path
              d="M20 43 Q90 29 160 43 L154 71 Q124 85 96 67 Q90 61 84 67 Q56 85 26 71 Z"
              fill={`url(#lens-${uid})`}
              stroke={detail}
              strokeWidth="2.6"
            />
            {/* Top brow rim */}
            <path d="M26 42 Q90 30 154 42" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.55" fill="none" />
            {/* Specular reflections */}
            <path d="M44 41 L66 74 M58 39 L76 68" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" opacity="0.42" />
            <path d="M118 39 L136 69" stroke={accent} strokeWidth="4" strokeLinecap="round" opacity="0.6" />
          </g>
        );
      }

      // Ski Goggles
      return (
        <g transform="translate(0, 4)">
          <ellipse cx="90" cy="94" rx="64" ry="8" fill="rgba(0,0,0,0.4)" />
          {/* Jacquard Elastic Strap */}
          <path d="M18 46 C4 50, 4 74, 22 76 L34 76 L34 46 Z" fill="#1B1C24" stroke={accent} strokeWidth="1.6" />
          <path d="M162 46 C176 50, 176 74, 158 76 L146 76 L146 46 Z" fill="#1B1C24" stroke={accent} strokeWidth="1.6" />
          <path d="M14 55 H28 M14 66 H28 M152 55 H166 M152 66 H166" stroke={detail} strokeWidth="2" opacity="0.5" />
          {/* Molded Matte Frame */}
          <rect x="28" y="34" width="124" height="52" rx="22" fill="#16171F" stroke={detail} strokeWidth="2.8" />
          {/* Nose Cutout */}
          <path d="M74 86 Q90 70 106 86 Z" fill="#0B0C12" />
          {/* Spherical Mirror Lens */}
          <rect x="35" y="40" width="110" height="39" rx="17" fill={`url(#lens-${uid})`} />
          {/* Vent holes */}
          <circle cx="58" cy="37" r="1.4" fill="rgba(255,255,255,0.4)" />
          <circle cx="90" cy="36.5" r="1.4" fill="rgba(255,255,255,0.4)" />
          <circle cx="122" cy="37" r="1.4" fill="rgba(255,255,255,0.4)" />
          {/* Mirror Bands */}
          <path d="M52 42 L74 77 M68 41 L88 76" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.44" />
          <path d="M118 42 L134 73" stroke={accent} strokeWidth="5" strokeLinecap="round" opacity="0.72" />
        </g>
      );
    }

    // SNEAKERS
    if (item.category === 'sneakers') {
      const isHigh = style === 'hightop' || style === 'boot';
      return (
        <g transform="translate(8, 6)">
          <ellipse cx="82" cy="96" rx="64" ry="8" fill="rgba(0,0,0,0.42)" />
          {/* Collar / High-top ankle */}
          {isHigh && (
            <path
              d="M36 22 L76 18 L86 58 L26 62 Z"
              fill={secondary}
              stroke="rgba(255,255,255,0.16)"
              strokeWidth="1.5"
            />
          )}
          {/* Heel Tab */}
          <path d="M24 44 L33 34 L41 42 L34 52 Z" fill={accent} />
          {/* Main Upper Silhouette */}
          <path
            d={
              isHigh
                ? 'M22 78 C20 58, 28 40, 48 36 L74 36 C86 50, 108 58, 134 62 C148 64, 154 74, 152 84 L20 84 Z'
                : 'M20 78 C18 60, 28 44, 46 44 L66 44 C82 54, 106 58, 136 62 C150 64, 156 74, 154 84 L18 84 Z'
            }
            fill={`url(#pGrad-${uid})`}
          />
          {/* Colorblock Overlays */}
          <path
            d="M22 79 C26 62, 42 56, 62 60 L54 80 Z"
            fill={secondary}
            opacity="0.88"
          />
          <path
            d="M116 60 C134 62, 148 68, 152 80 L122 80 C118 72, 118 66, 116 60 Z"
            fill={secondary}
            opacity="0.85"
          />
          {/* Signature Side Bolt / Swoosh */}
          <path
            d="M54 66 L94 56 L86 68 L118 64 L78 78 L84 68 Z"
            fill={accent}
            stroke={detail}
            strokeWidth="0.9"
          />
          {/* Laces */}
          <path d="M74 44 L86 48 M82 49 L94 53 M90 54 L102 58" stroke={detail} strokeWidth="2.8" strokeLinecap="round" />
          {/* Specular Upper Gloss */}
          <path d="M40 48 Q72 44 128 66" stroke="#FFFFFF" strokeWidth="2" opacity="0.34" fill="none" strokeLinecap="round" />
          {/* Sculpted Chunky Midsole */}
          <path
            d="M14 82 Q86 80 156 80 C159 86, 156 94, 148 94 L20 96 C12 96, 11 88, 14 82 Z"
            fill={style === 'boot' ? secondary : '#F8FAFC'}
            stroke="rgba(0,0,0,0.22)"
            strokeWidth="1.4"
          />
          {/* Air / Tech Heel Cushion */}
          <rect x="30" y="85" width="34" height="7" rx="3.5" fill={accent} opacity="0.9" />
          <rect x="34" y="86.5" width="16" height="2" rx="1" fill="#FFFFFF" opacity="0.5" />
          {/* Outsole Tread */}
          <path d="M18 95 H150" stroke={style === 'boot' ? accent : '#0F172A'} strokeWidth="2.8" strokeDasharray="8 4" strokeLinecap="round" />
        </g>
      );
    }

    // CARGO PANTS
    if (item.category === 'pants') {
      return (
        <g transform="translate(0, 2)">
          <ellipse cx="90" cy="116" rx="44" ry="7" fill="rgba(0,0,0,0.38)" />
          {/* Waistband */}
          <rect x="58" y="14" width="64" height="12" rx="4" fill={secondary} stroke={detail} strokeWidth="1" opacity="0.95" />
          {/* Drawcord */}
          <path d="M84 20 Q80 34 83 42 M96 20 Q100 32 97 38" stroke={accent} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {/* Left Leg */}
          <path
            d="M58 24 L89 24 L86 112 L52 112 C48 84, 52 50, 58 24 Z"
            fill={`url(#pGrad-${uid})`}
          />
          {/* Right Leg */}
          <path
            d="M91 24 L122 24 C128 50, 132 84, 128 112 L94 112 Z"
            fill={`url(#pGrad-${uid})`}
          />
          {/* 3D Leg Crease Highlights */}
          <path d="M70 34 L67 104 M110 34 L113 104" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.14" />
          {/* Articulated Knee Darts */}
          <path d="M56 72 Q70 67 84 72 M96 72 Q110 67 124 72" stroke="rgba(0,0,0,0.35)" strokeWidth="2.2" fill="none" />
          {/* Dual Cargo Flap Pockets */}
          <rect x="46" y="54" width="17" height="24" rx="4" fill={secondary} stroke={accent} strokeWidth="1.2" />
          <path d="M46 62 H63" stroke={accent} strokeWidth="1.8" opacity="0.85" />
          <rect x="117" y="54" width="17" height="24" rx="4" fill={secondary} stroke={accent} strokeWidth="1.2" />
          <path d="M117 62 H134" stroke={accent} strokeWidth="1.8" opacity="0.85" />
          {/* Tech Strap Detail */}
          <path d="M54 78 Q48 92 56 102 M126 78 Q132 92 124 102" stroke={accent} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.75" />
          {/* Ankle Cuffs */}
          <rect x="52" y="106" width="34" height="7" rx="3.5" fill={secondary} />
          <rect x="94" y="106" width="34" height="7" rx="3.5" fill={secondary} />
        </g>
      );
    }

    // OUTERWEAR (HOODIES, VARSITY JACKET, TECH PARKA, ARMOR)
    if (style === 'varsity') {
      return (
        <g transform="translate(0, 2)">
          <ellipse cx="90" cy="116" rx="48" ry="7" fill="rgba(0,0,0,0.38)" />
          {/* Striped Rib Collar */}
          <path d="M68 18 Q90 32 112 18 L116 26 Q90 42 64 26 Z" fill={accent} stroke="#FFFFFF" strokeWidth="1.2" />
          {/* Contrasting Leather Sleeves */}
          <path d="M54 22 C34 32, 26 60, 32 96 L52 94 C52 70, 56 50, 62 40 Z" fill={secondary} stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
          <path d="M126 22 C146 32, 154 60, 148 96 L128 94 C128 70, 124 50, 118 40 Z" fill={secondary} stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
          {/* Striped Sleeve Cuffs */}
          <rect x="30" y="92" width="23" height="9" rx="3" fill={accent} />
          <rect x="127" y="92" width="23" height="9" rx="3" fill={accent} />
          {/* Boxy Wool Body */}
          <path d="M54 22 Q90 12 126 22 L128 106 Q90 112 52 106 Z" fill={`url(#pGrad-${uid})`} />
          {/* Bottom Ribbed Hem */}
          <path d="M52 100 Q90 107 128 100 L127 110 Q90 116 53 110 Z" fill={accent} />
          {/* Snap Buttons */}
          {[38, 52, 66, 80, 94].map((by) => (
            <circle key={by} cx="90" cy={by} r="2.6" fill={detail} stroke="rgba(0,0,0,0.3)" strokeWidth="0.8" />
          ))}
          {/* Chenille Chest Patch */}
          <rect x="61" y="42" width="20" height="22" rx="5" fill={accent} stroke="#FFFFFF" strokeWidth="1.4" />
          <text x="71" y="57" textAnchor="middle" fontSize="11" fontWeight="900" fill={secondary} style={{ fontFamily: 'Syne, sans-serif' }}>
            D
          </text>
          {/* Welt Pockets */}
          <path d="M60 80 L76 86 M120 80 L104 86" stroke={detail} strokeWidth="3.2" strokeLinecap="round" opacity="0.85" />
          {/* Shoulder gloss */}
          <ellipse cx="68" cy="36" rx="12" ry="6" fill="#FFFFFF" opacity="0.16" />
        </g>
      );
    }

    // HOODIE / ANORAK / ARMOR
    return (
      <g transform="translate(0, 2)">
        <ellipse cx="90" cy="116" rx="48" ry="7" fill="rgba(0,0,0,0.38)" />
        {/* 3D Sculpted Hood */}
        <path d="M62 24 C62 8, 118 8, 118 24 L126 36 L54 36 Z" fill={secondary} />
        <path d="M68 23 Q90 12 112 23" stroke={accent} strokeWidth="1.6" fill="none" opacity="0.55" />
        {/* Draped Sleeves */}
        <path d="M56 26 C34 36, 26 62, 32 98 L53 96 C53 72, 56 54, 62 44 Z" fill={`url(#pGrad-${uid})`} />
        <path d="M124 26 C146 36, 154 62, 148 98 L127 96 C127 72, 124 54, 118 44 Z" fill={`url(#pGrad-${uid})`} />
        {/* Cuffs */}
        <rect x="30" y="92" width="24" height="9" rx="4" fill={secondary} />
        <rect x="126" y="92" width="24" height="9" rx="4" fill={secondary} />
        {/* Main Heavyweight Body */}
        <path d="M54 26 Q90 18 126 26 L128 106 Q90 113 52 106 Z" fill={`url(#pGrad-${uid})`} />
        {/* Rib Hem */}
        <path d="M52 100 Q90 107 128 100 L127 110 Q90 116 53 110 Z" fill={secondary} />
        {/* Rim Highlight */}
        <path d="M56 28 Q90 20 124 28" stroke="#FFFFFF" strokeWidth="2" fill="none" opacity="0.28" />
        <ellipse cx="72" cy="48" rx="16" ry="9" fill="#FFFFFF" opacity="0.14" />

        {/* Style Hardware */}
        {style === 'zip' && (
          <line x1="90" y1="24" x2="90" y2="112" stroke={accent} strokeWidth="3.2" strokeDasharray="3 1.2" />
        )}
        {style === 'tech' && (
          <g>
            <path d="M58 48 H122" stroke={accent} strokeWidth="2.8" strokeLinecap="round" opacity="0.9" />
            <rect x="64" y="60" width="26" height="16" rx="4" fill={secondary} stroke={accent} strokeWidth="1.4" />
            <path d="M76 26 L70 106 M104 26 L110 106" stroke={detail} strokeWidth="1.6" opacity="0.4" />
          </g>
        )}
        {style === 'armor' && (
          <g>
            <path d="M56 36 L78 58 L102 58 L124 36" stroke={accent} strokeWidth="3.4" fill="none" strokeLinecap="round" />
            <path d="M78 58 L78 108 M102 58 L102 108" stroke={accent} strokeWidth="2.2" opacity="0.72" />
            <polygon points="90,66 100,80 90,92 80,80" fill={accent} stroke="#FFFFFF" strokeWidth="1" />
          </g>
        )}
        {style === 'boxy' && (
          <>
            <path d="M64 78 H116 L121 98 H59 Z" fill={secondary} opacity="0.5" />
            <text x="90" y="64" textAnchor="middle" fontSize="11" fontWeight="900" letterSpacing="2" fill={accent} style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
              DRIP//
            </text>
          </>
        )}
        {/* Drawstrings */}
        <path d="M78 26 Q76 42 79 52 M102 26 Q104 42 101 49" stroke={detail} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <circle cx="79" cy="53" r="2.2" fill={accent} />
        <circle cx="101" cy="50" r="2.2" fill={accent} />
      </g>
    );
  };

  return (
    <div
      className={`relative flex items-center justify-center rounded-[22px] overflow-hidden ${className}`}
      style={{
        width: size,
        background: `radial-gradient(circle at 50% 42%, ${rarityGlow}26 0%, var(--surface-subtle) 70%)`,
        border: `1px solid ${rarityGlow}38`,
      }}
    >
      {/* Subtle diagonal studio sheen */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(125deg, rgba(255,255,255,0.14) 0%, transparent 45%, rgba(0,0,0,0.08) 100%)',
        }}
      />
      <svg viewBox="0 0 180 128" className="w-full h-full relative z-10 drop-shadow-[0_10px_18px_rgba(0,0,0,0.28)]">
        <defs>
          <linearGradient id={`pGrad-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={primary} />
            <stop offset="68%" stopColor={secondary} />
            <stop offset="100%" stopColor="#09090E" />
          </linearGradient>
          <linearGradient id={`lens-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.96" />
            <stop offset="48%" stopColor={primary} stopOpacity="0.9" />
            <stop offset="100%" stopColor={secondary} stopOpacity="0.96" />
          </linearGradient>
        </defs>
        {renderArtwork()}
      </svg>
    </div>
  );
};
