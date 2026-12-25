import React, { useId, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  type AvatarConfig,
  type ThemeId,
  THEMES,
  getItemById,
  getSkinTone,
  type HairStyleId,
} from '../data/gameData';

interface Avatar25DProps {
  avatar: AvatarConfig;
  theme: ThemeId;
  customAccent?: string | null;
  size?: number;
  mood?: 'idle' | 'celebrate' | 'focus' | 'equip' | 'miss';
  equipPulseKey?: number;
  equipFocus?: 'hoodie' | 'pants' | 'eyewear' | 'sneakers' | null;
  showShadow?: boolean;
  showAura?: boolean;
  className?: string;
  compact?: boolean;
  facing?: 'center' | 'left' | 'right';
}

export const Avatar25D: React.FC<Avatar25DProps> = ({
  avatar,
  theme,
  customAccent = null,
  size = 240,
  mood = 'idle',
  equipPulseKey = 0,
  equipFocus = null,
  showShadow = true,
  showAura = false,
  className = '',
  compact = false,
  facing = 'center',
}) => {
  const uid = useId().replace(/:/g, '');
  const skin = getSkinTone(avatar.skinTone);
  const hoodie = getItemById(avatar.equipped.hoodie);
  const pants = getItemById(avatar.equipped.pants || 'pants-obsidian');
  const eyewear = getItemById(avatar.equipped.eyewear);
  const sneakers = getItemById(avatar.equipped.sneakers);
  const themeMeta = THEMES[theme];

  const rimColor = customAccent || themeMeta.accent;
  const secondaryRim = themeMeta.accentSecondary;

  // Body type & gender sculptural proportions
  const dims = useMemo(() => {
    const bt = avatar.bodyType || 'oversized';
    const g = avatar.gender || 'nb';
    const genderShoulder = g === 'masc' ? 6 : g === 'femme' ? -5 : 0;
    const genderWaist = g === 'femme' ? -8 : g === 'masc' ? 4 : -2;
    const genderHip = g === 'femme' ? 8 : g === 'masc' ? -3 : 2;

    if (bt === 'athletic') {
      return {
        shoulder: 66 + genderShoulder,
        waist: 46 + genderWaist,
        hip: 52 + genderHip,
        armW: 22,
        legW: 25,
        jawSharpness: g === 'femme' ? 28 : g === 'masc' ? 16 : 22,
      };
    }
    if (bt === 'lean') {
      return {
        shoulder: 54 + genderShoulder,
        waist: 38 + genderWaist,
        hip: 44 + genderHip,
        armW: 17,
        legW: 20,
        jawSharpness: g === 'femme' ? 30 : g === 'masc' ? 18 : 24,
      };
    }
    if (bt === 'curvy') {
      return {
        shoulder: 56 + genderShoulder,
        waist: 37 + genderWaist,
        hip: 62 + genderHip,
        armW: 19,
        legW: 27,
        jawSharpness: g === 'femme' ? 30 : 22,
      };
    }
    // oversized street boxy
    return {
      shoulder: 70 + genderShoulder,
      waist: 62 + genderWaist * 0.5,
      hip: 62 + genderHip * 0.5,
      armW: 26,
      legW: 29,
      jawSharpness: g === 'femme' ? 28 : g === 'masc' ? 16 : 22,
    };
  }, [avatar.bodyType, avatar.gender]);

  const faceShiftX = facing === 'left' ? -3 : facing === 'right' ? 3 : 0;
  const activeExpression =
    mood === 'celebrate'
      ? 'hype'
      : mood === 'focus'
        ? 'locked'
        : mood === 'miss'
          ? 'deadpan'
          : avatar.expression;

  const zoomOrigin = useMemo(() => {
    if (equipFocus === 'eyewear') return '50% 24%';
    if (equipFocus === 'sneakers') return '50% 90%';
    if (equipFocus === 'pants') return '50% 74%';
    if (equipFocus === 'hoodie') return '50% 48%';
    return '50% 40%';
  }, [equipFocus]);

  const bodyAnimate = useMemo(() => {
    if (mood === 'celebrate') {
      return {
        y: [0, -16, 0, -10, 0],
        rotate: [0, -2.5, 2.5, -1, 0],
        scale: [1, 1.06, 0.98, 1.04, 1],
      };
    }
    if (mood === 'equip') {
      return {
        scale: [1, 1.11, 0.98, 1],
        y: [0, -4, 1, 0],
      };
    }
    if (mood === 'focus') {
      return { y: [0, -2.5, 0], scale: [1, 1.02, 1] };
    }
    if (mood === 'miss') {
      return { x: [0, -6, 6, -3, 0] };
    }
    return { y: [0, -4, 0], scale: 1 };
  }, [mood]);

  const bodyTransition = useMemo(() => {
    if (mood === 'idle') return { duration: 4.2, repeat: Infinity, ease: 'easeInOut' as const };
    if (mood === 'focus') return { duration: 1.8, repeat: Infinity, ease: 'easeInOut' as const };
    return { duration: 0.56, ease: [0.22, 1, 0.36, 1] as const };
  }, [mood]);

  const cx = 130;
  const shoulderL = cx - dims.shoulder;
  const shoulderR = cx + dims.shoulder;
  const waistL = cx - dims.waist;
  const waistR = cx + dims.waist;
  const hipL = cx - dims.hip;
  const hipR = cx + dims.hip;

  // Sparkle flash positions for equip burst
  const flashOriginY =
    equipFocus === 'eyewear'
      ? '23%'
      : equipFocus === 'sneakers'
        ? '89%'
        : equipFocus === 'pants'
          ? '72%'
          : '47%';
  const sparkles = [
    { x: -46, y: -24, s: 1.1 },
    { x: 48, y: -20, s: 1.2 },
    { x: -34, y: 26, s: 0.9 },
    { x: 38, y: 24, s: 1.0 },
    { x: 0, y: -42, s: 1.3 },
    { x: -58, y: 2, s: 0.8 },
    { x: 60, y: -4, s: 0.85 },
  ];

  const renderHairBack = (style: HairStyleId) => {
    switch (style) {
      case 'wolfcut':
        return (
          <g>
            <path
              d="M90 78 C78 96, 74 128, 82 152 L98 144 L98 130 L162 130 L162 144 L178 152 C186 128, 182 96, 170 78 C166 44, 94 44, 90 78 Z"
              fill={`url(#hairGrad-${uid})`}
            />
            <path d="M84 114 C80 132, 82 142, 88 150 M176 114 C180 132, 178 142, 172 150" stroke={avatar.hairColor} strokeWidth="6" strokeLinecap="round" opacity="0.65" />
          </g>
        );
      case 'afro':
        return (
          <g>
            <ellipse cx="130" cy="68" rx="48" ry="44" fill={`url(#hairGrad-${uid})`} />
            <circle cx="90" cy="76" r="18" fill={avatar.hairColor} />
            <circle cx="170" cy="76" r="18" fill={avatar.hairColor} />
            <circle cx="130" cy="40" r="24" fill={`url(#hairHi-${uid})`} opacity="0.45" />
          </g>
        );
      case 'locs':
        return (
          <g>
            {[-42, -33, -24, 24, 33, 42].map((dx, idx) => (
              <path
                key={idx}
                d={`M${130 + dx} 54 C${130 + dx - 3} 86, ${130 + dx + (idx % 2 === 0 ? -4 : 4)} 118, ${130 + dx + (idx % 2 === 0 ? -6 : 6)} ${132 + (idx % 3) * 10}`}
                stroke={`url(#hairGrad-${uid})`}
                strokeWidth="9.5"
                strokeLinecap="round"
                fill="none"
              />
            ))}
          </g>
        );
      case 'curtain':
        return (
          <path
            d="M88 86 C85 48, 106 32, 130 32 C154 32, 175 48, 172 86 C174 106, 168 122, 160 128 L100 128 C92 122, 86 106, 88 86 Z"
            fill={`url(#hairGrad-${uid})`}
          />
        );
      case 'slickback':
      case 'cyber':
      case 'fade':
      case 'spiky':
        return (
          <ellipse cx="130" cy="64" rx="37" ry="32" fill={`url(#hairGrad-${uid})`} />
        );
    }
  };

  const renderHairFront = (style: HairStyleId) => {
    switch (style) {
      case 'fade':
        return (
          <g>
            <path
              d="M95 74 C94 46, 110 35, 130 35 C150 35, 166 46, 165 74 C157 59, 144 54, 130 54 C116 54, 103 59, 95 74 Z"
              fill={`url(#hairGrad-${uid})`}
            />
            <path d="M98 71 Q104 62 108 58 M162 71 Q156 62 152 58" stroke={skin.shadow} strokeWidth="3" strokeLinecap="round" opacity="0.45" />
            <path d="M108 42 Q130 35 152 42" stroke="rgba(255,255,255,0.28)" strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'slickback':
        return (
          <g>
            <path
              d="M93 78 C91 44, 108 30, 130 30 C152 30, 169 44, 167 78 C160 56, 146 50, 130 50 C114 50, 100 56, 93 78 Z"
              fill={`url(#hairGrad-${uid})`}
            />
            {[-18, -8, 2, 12, 22].map((dx, i) => (
              <path
                key={i}
                d={`M${130 + dx} 48 C${130 + dx} 38, ${130 + dx * 1.1} 34, ${130 + dx * 0.9} 31`}
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            ))}
          </g>
        );
      case 'wolfcut':
        return (
          <g>
            <path
              d="M90 80 C88 45, 108 31, 130 31 C152 31, 172 45, 170 80 C162 66, 154 62, 148 76 C144 62, 137 56, 130 68 C123 56, 116 62, 112 76 C106 62, 98 66, 90 80 Z"
              fill={`url(#hairGrad-${uid})`}
            />
            <path d="M114 40 C106 50, 102 62, 98 72 M146 40 C154 50, 158 62, 162 72" stroke="rgba(255,255,255,0.26)" strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <path d="M96 76 C94 94, 96 106, 102 114 M164 76 C166 94, 164 106, 158 114" stroke={avatar.hairColor} strokeWidth="6" strokeLinecap="round" />
          </g>
        );
      case 'curtain':
        return (
          <g>
            <path
              d="M91 82 C89 46, 108 32, 130 32 C152 32, 171 46, 169 82 C163 90, 157 86, 154 74 C149 60, 141 53, 130 49 C119 53, 111 60, 106 74 C103 86, 97 90, 91 82 Z"
              fill={`url(#hairGrad-${uid})`}
            />
            <path d="M126 39 C114 49, 105 62, 101 77" stroke="rgba(255,255,255,0.28)" strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M134 39 C146 49, 155 62, 159 77" stroke="rgba(255,255,255,0.2)" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'spiky':
        return (
          <g>
            <path
              d="M92 78 L86 52 L102 56 L112 28 L124 50 L134 25 L144 50 L158 34 L158 58 L174 52 L168 78 C158 63, 144 57, 130 57 C116 57, 102 63, 92 78 Z"
              fill={`url(#hairGrad-${uid})`}
            />
            <path d="M114 34 L121 49 M135 31 L140 48" stroke="rgba(255,255,255,0.28)" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'locs':
        return (
          <g>
            {[-30, -19, -8, 3, 14, 25, 34].map((dx, i) => (
              <path
                key={i}
                d={`M${128 + dx} 40 C${128 + dx - 5} 54, ${128 + dx - 2} 66, ${128 + dx + (i % 2 === 0 ? -4 : 4)} ${72 + (i % 3) * 6}`}
                stroke={i % 2 === 0 ? avatar.hairColor : `url(#hairGrad-${uid})`}
                strokeWidth="8.5"
                strokeLinecap="round"
                fill="none"
              />
            ))}
            <path d="M106 43 Q130 34 154 43" stroke="rgba(255,255,255,0.22)" strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        );
      case 'afro':
        return (
          <g>
            <path
              d="M94 74 C96 47, 112 36, 130 36 C148 36, 164 47, 166 74 C156 61, 143 56, 130 56 C117 56, 104 61, 94 74 Z"
              fill={`url(#hairGrad-${uid})`}
            />
            <circle cx="110" cy="44" r="6" fill="rgba(255,255,255,0.14)" />
            <circle cx="144" cy="40" r="5" fill="rgba(255,255,255,0.12)" />
          </g>
        );
      case 'cyber':
        return (
          <g>
            <path
              d="M92 78 C92 44, 110 30, 133 32 C156 34, 170 49, 168 80 C160 64, 146 54, 126 55 C112 56, 104 66, 98 84 Z"
              fill={`url(#hairGrad-${uid})`}
            />
            <path d="M104 45 Q132 34 158 50" stroke={rimColor} strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.82" />
          </g>
        );
    }
  };

  const renderFaceFeatures = () => {
    const isFemme = avatar.gender === 'femme';
    const isMasc = avatar.gender === 'masc';
    const eyeY = 86;

    return (
      <g transform={`translate(${faceShiftX}, 0)`}>
        {/* Sculpted brow bone shadow */}
        <ellipse cx="115" cy="84" rx="11" ry="6" fill={skin.shadow} opacity="0.28" />
        <ellipse cx="145" cy="84" rx="11" ry="6" fill={skin.shadow} opacity="0.28" />

        {/* Eyebrows */}
        {activeExpression === 'locked' ? (
          <>
            <path d="M105 74 L122 79" stroke="#18151A" strokeWidth={isMasc ? 3.5 : 2.6} strokeLinecap="round" />
            <path d="M155 74 L138 79" stroke="#18151A" strokeWidth={isMasc ? 3.5 : 2.6} strokeLinecap="round" />
          </>
        ) : (
          <>
            <path
              d={isFemme ? 'M105 77 Q114 70 123 76' : 'M105 76 Q114 73 123 76'}
              stroke="#18151A"
              strokeWidth={isMasc ? 3.4 : 2.5}
              strokeLinecap="round"
              fill="none"
            />
            <path
              d={isFemme ? 'M137 76 Q146 70 155 77' : 'M137 76 Q146 73 155 76'}
              stroke="#18151A"
              strokeWidth={isMasc ? 3.4 : 2.5}
              strokeLinecap="round"
              fill="none"
            />
          </>
        )}

        {/* Realistic Stylized Almond Eyes */}
        {activeExpression === 'star' ? (
          <>
            {[114, 146].map((ex) => (
              <path
                key={ex}
                d={`M${ex} 79 L${ex + 2.2} 84 L${ex + 7.5} 84.5 L${ex + 3.4} 87.8 L${ex + 4.8} 92.5 L${ex} 89.6 L${ex - 4.8} 92.5 L${ex - 3.4} 87.8 L${ex - 7.5} 84.5 L${ex - 2.2} 84 Z`}
                fill={rimColor}
              />
            ))}
          </>
        ) : (
          <>
            {[114, 146].map((ex, i) => (
              <g key={ex}>
                {/* Sclera */}
                <path
                  d={`M${ex - 8} ${eyeY} Q${ex} ${eyeY - (activeExpression === 'deadpan' ? 3.5 : 5.2)} ${ex + 8} ${eyeY} Q${ex} ${eyeY + 4.2} ${ex - 8} ${eyeY} Z`}
                  fill="#F8F9FC"
                />
                {/* Iris */}
                <circle cx={ex} cy={eyeY} r="3.9" fill={`url(#irisGrad-${uid})`} />
                {/* Pupil */}
                <circle cx={ex} cy={eyeY} r="1.9" fill="#0D0D14" />
                {/* Catchlights */}
                <circle cx={ex + 1.5} cy={eyeY - 1.5} r="1.2" fill="#FFFFFF" />
                <circle cx={ex - 1.2} cy={eyeY + 1.2} r="0.6" fill="#FFFFFF" opacity="0.7" />
                {/* Upper lash line / subtle wing */}
                <path
                  d={
                    isFemme
                      ? i === 0
                        ? `M${ex - 10} ${eyeY - 1.5} Q${ex} ${eyeY - 6.2} ${ex + 8.5} ${eyeY - 0.5}`
                        : `M${ex - 8.5} ${eyeY - 0.5} Q${ex} ${eyeY - 6.2} ${ex + 10} ${eyeY - 1.5}`
                      : `M${ex - 8.2} ${eyeY - 0.5} Q${ex} ${eyeY - 5.4} ${ex + 8.2} ${eyeY - 0.5}`
                  }
                  stroke="#121016"
                  strokeWidth={isFemme ? 2.4 : 1.9}
                  strokeLinecap="round"
                  fill="none"
                />
              </g>
            ))}
          </>
        )}

        {/* Cheekbone sculpted glow & soft blush */}
        <ellipse cx="105" cy="96" rx="7" ry="4" fill={skin.blush} opacity={isFemme ? 0.32 : 0.16} />
        <ellipse cx="155" cy="96" rx="7" ry="4" fill={skin.blush} opacity={isFemme ? 0.32 : 0.16} />
        <ellipse cx="105" cy="92" rx="6" ry="2.2" fill="#FFFFFF" opacity="0.22" />
        <ellipse cx="155" cy="92" rx="6" ry="2.2" fill="#FFFFFF" opacity="0.22" />

        {/* 3D Sculpted Nose Bridge & Tip */}
        <path
          d="M128 84 L126.5 98 Q130 101.5 133.5 98 L132 84"
          fill={skin.shadow}
          opacity="0.24"
        />
        <path d="M130 85 L129.5 96" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity="0.34" />
        <ellipse cx="130" cy="99" rx="2.6" ry="1.4" fill="#FFFFFF" opacity="0.26" />
        <path d="M125 99.5 Q130 102.8 135 99.5" stroke={skin.deep} strokeWidth="1.4" strokeLinecap="round" fill="none" opacity="0.65" />

        {/* Sculpted Lips */}
        {activeExpression === 'hype' ? (
          <g>
            <path d="M119 109 Q130 120 141 109 Z" fill="#18141A" />
            <path d="M121 110 Q130 112.5 139 110" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M120 109 Q130 106.5 140 109" stroke={skin.lip} strokeWidth="2" fill="none" />
          </g>
        ) : activeExpression === 'smirk' ? (
          <g>
            <path d="M121 110 Q130 113 139 107.5" stroke={skin.lip} strokeWidth="2.6" strokeLinecap="round" fill="none" />
            <path d="M125 113.5 Q131 115.5 136 112" stroke={skin.shadow} strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.6" />
          </g>
        ) : activeExpression === 'locked' ? (
          <path d="M121 110 Q130 109 139 110" stroke={skin.lip} strokeWidth="2.6" strokeLinecap="round" fill="none" />
        ) : (
          <g>
            <path d="M121 109.5 Q126 106.8 130 108.5 Q134 106.8 139 109.5 Q130 113.5 121 109.5 Z" fill={skin.lip} opacity={isFemme ? 0.92 : 0.72} />
            <path d="M122 109.5 Q130 111 138 109.5" stroke={skin.deep} strokeWidth="0.9" opacity="0.55" fill="none" />
            <ellipse cx="130" cy="111.5" rx="3.8" ry="1.1" fill="#FFFFFF" opacity="0.28" />
          </g>
        )}
      </g>
    );
  };

  const renderEyewear = () => {
    const style = eyewear.palette.style;
    if (style === 'none') return null;

    if (style === 'rect') {
      return (
        <g transform={`translate(${faceShiftX}, 0)`}>
          <rect x="98" y="79" width="27" height="14" rx="4" fill={`url(#lensGrad-${uid})`} stroke={eyewear.palette.secondary} strokeWidth="2" />
          <rect x="135" y="79" width="27" height="14" rx="4" fill={`url(#lensGrad-${uid})`} stroke={eyewear.palette.secondary} strokeWidth="2" />
          <path d="M125 84 Q130 81.5 135 84" stroke={eyewear.palette.secondary} strokeWidth="2.6" fill="none" />
          <path d="M92 82 L98 84 M162 84 L168 82" stroke={eyewear.palette.secondary} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M103 81 L110 91 M140 81 L147 91" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" opacity="0.55" />
        </g>
      );
    }

    if (style === 'visor') {
      return (
        <g transform={`translate(${faceShiftX}, 0)`}>
          <path
            d="M92 79 Q130 74 168 79 L164 94 Q130 101 96 94 Z"
            fill={`url(#lensGrad-${uid})`}
            stroke={eyewear.palette.detail}
            strokeWidth="2"
          />
          <path d="M104 80 L118 95 M114 79 L126 94" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.4" />
          <path d="M148 80 L156 91" stroke={eyewear.palette.accent} strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
        </g>
      );
    }

    // Alpine Ski Goggles
    return (
      <g transform={`translate(${faceShiftX}, 0)`}>
        <path d="M88 78 L96 78 L96 94 L88 92 Z" fill="#121218" />
        <path d="M164 78 L172 78 L172 92 L164 94 Z" fill="#121218" />
        <rect x="93" y="72" width="74" height="28" rx="13" fill="#14141D" stroke={eyewear.palette.detail} strokeWidth="2.4" />
        <rect x="98" y="76.5" width="64" height="19" rx="9" fill={`url(#lensGrad-${uid})`} />
        <path d="M106 78 L119 94 M118 78 L131 94" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.48" />
        <path d="M146 79 L154 91" stroke={eyewear.palette.accent} strokeWidth="2.6" strokeLinecap="round" opacity="0.76" />
        <path d="M122 100 Q130 93 138 100" fill="#14141D" />
      </g>
    );
  };

  const renderSneakers = () => {
    const { primary, secondary, accent, detail, style } = sneakers.palette;
    const isHigh = style === 'hightop' || style === 'boot';
    return (
      <g>
        {/* Left Shoe */}
        <g transform={`translate(${cx - 48}, 332)`}>
          {isHigh && <path d="M12 -6 L36 -6 L38 18 L10 18 Z" fill={secondary} stroke={detail} strokeWidth="1" />}
          <path d="M0 24 C0 12, 12 6, 26 6 L40 9 C44 12, 46 19, 46 25 L-2 25 Z" fill={primary} />
          <path d="M8 14 L26 11 L24 20 L6 21 Z" fill={accent} opacity="0.92" />
          <path d="M18 8 L28 11 M22 7 L32 10" stroke={detail} strokeWidth="1.8" strokeLinecap="round" />
          <rect x="-4" y="23" width="52" height="11" rx="5.5" fill={style === 'boot' ? secondary : '#F8FAFC'} stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
          <rect x="26" y="26" width="14" height="5" rx="2.5" fill={accent} opacity="0.9" />
          <path d="M2 27 H18" stroke="rgba(0,0,0,0.14)" strokeWidth="1.2" strokeLinecap="round" />
        </g>

        {/* Right Shoe */}
        <g transform={`translate(${cx + 2}, 332)`}>
          {isHigh && <path d="M10 -6 L34 -6 L36 18 L8 18 Z" fill={secondary} stroke={detail} strokeWidth="1" />}
          <path d="M0 25 C0 19, 2 12, 6 9 L20 6 C34 6, 46 12, 46 24 L48 25 Z" fill={primary} />
          <path d="M20 11 L38 14 L40 21 L22 20 Z" fill={accent} opacity="0.92" />
          <path d="M18 11 L28 8 M14 10 L24 7" stroke={detail} strokeWidth="1.8" strokeLinecap="round" />
          <rect x="-2" y="23" width="52" height="11" rx="5.5" fill={style === 'boot' ? secondary : '#F8FAFC'} stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
          <rect x="6" y="26" width="14" height="5" rx="2.5" fill={accent} opacity="0.9" />
          <path d="M28 27 H44" stroke="rgba(0,0,0,0.14)" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      </g>
    );
  };

  return (
    <div
      className={`relative select-none ${className}`}
      style={{ width: size, height: compact ? size : size * 1.48 }}
    >
      {/* Ambient Aura */}
      {showAura && (
        <motion.div
          animate={{ scale: [0.95, 1.09, 0.95], opacity: [0.42, 0.72, 0.42] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-4 rounded-full pointer-events-none"
          style={{
            background: `radial-gradient(circle, ${rimColor}58 0%, ${secondaryRim}22 46%, transparent 72%)`,
            filter: 'blur(24px)',
          }}
        />
      )}

      {/* Ground Contact Shadow */}
      {showShadow && !compact && (
        <motion.div
          animate={{
            scaleX: mood === 'celebrate' ? [1, 0.72, 1] : [1, 0.94, 1],
            opacity: mood === 'celebrate' ? [0.45, 0.22, 0.45] : [0.4, 0.3, 0.4],
          }}
          transition={bodyTransition}
          className="absolute left-1/2 -translate-x-1/2 bottom-[4%] rounded-full pointer-events-none"
          style={{
            width: size * 0.62,
            height: size * 0.08,
            background: 'radial-gradient(ellipse, rgba(0,0,0,0.52) 0%, transparent 74%)',
          }}
        />
      )}

      {/* Equip Sparkle Particle Flash */}
      <AnimatePresence>
        {equipPulseKey > 0 && (
          <motion.div
            key={equipPulseKey}
            className="absolute inset-0 pointer-events-none z-20"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65 }}
          >
            {/* Expanding flash ring */}
            <motion.div
              initial={{ scale: 0.25, opacity: 0.9 }}
              animate={{ scale: 1.9, opacity: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 rounded-full"
              style={{
                top: flashOriginY,
                border: `3px solid ${rimColor}`,
                boxShadow: `0 0 36px ${rimColor}`,
              }}
            />
            {sparkles.map((sp, idx) => (
              <motion.span
                key={idx}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{ x: sp.x, y: sp.y, scale: sp.s, opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-1/2 w-3 h-3 -ml-1.5 -mt-1.5 rounded-full"
                style={{
                  top: flashOriginY,
                  background: idx % 2 === 0 ? '#FFFFFF' : rimColor,
                  boxShadow: `0 0 12px ${rimColor}`,
                }}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Sculpted 3D-Look SVG */}
      <motion.svg
        viewBox={compact ? '62 20 136 136' : '0 0 260 388'}
        className="w-full h-full overflow-visible drop-shadow-[0_18px_32px_rgba(0,0,0,0.28)]"
        style={{ transformOrigin: zoomOrigin }}
        animate={bodyAnimate}
        transition={bodyTransition}
      >
        <defs>
          <radialGradient id={`skinGrad-${uid}`} cx="36%" cy="28%" r="74%">
            <stop offset="0%" stopColor={skin.highlight} />
            <stop offset="52%" stopColor={skin.base} />
            <stop offset="86%" stopColor={skin.shadow} />
            <stop offset="100%" stopColor={skin.deep} />
          </radialGradient>

          <linearGradient id={`neckShadow-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={skin.deep} stopOpacity="0.92" />
            <stop offset="55%" stopColor={skin.shadow} />
            <stop offset="100%" stopColor={skin.base} />
          </linearGradient>

          <radialGradient id={`irisGrad-${uid}`} cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#6D5E55" />
            <stop offset="60%" stopColor="#261E1E" />
            <stop offset="100%" stopColor="#09090D" />
          </radialGradient>

          <linearGradient id={`hairGrad-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={avatar.hairColor} />
            <stop offset="100%" stopColor="#07070A" />
          </linearGradient>

          <radialGradient id={`hairHi-${uid}`} cx="30%" cy="20%" r="70%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.4" />
            <stop offset="100%" stopColor={avatar.hairColor} stopOpacity="0" />
          </radialGradient>

          <linearGradient id={`hoodieGrad-${uid}`} x1="12%" y1="0%" x2="88%" y2="100%">
            <stop offset="0%" stopColor={hoodie.palette.primary} />
            <stop offset="68%" stopColor={hoodie.palette.secondary} />
            <stop offset="100%" stopColor="#08080E" />
          </linearGradient>

          <linearGradient id={`pantsGrad-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={pants.palette.primary} />
            <stop offset="68%" stopColor={pants.palette.secondary} />
            <stop offset="100%" stopColor="#09090E" />
          </linearGradient>

          <linearGradient id={`lensGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={eyewear.palette.accent} stopOpacity="0.95" />
            <stop offset="48%" stopColor={eyewear.palette.primary} stopOpacity="0.88" />
            <stop offset="100%" stopColor={eyewear.palette.secondary} stopOpacity="0.96" />
          </linearGradient>
        </defs>

        {/* Back hair volume */}
        {renderHairBack(avatar.hairStyle)}

        {/* Legs, Cargo Pants & Sneakers */}
        {!compact && (
          <g>
            {/* Left & Right Sculpted Cargo Legs */}
            <path
              d={`M${hipL + 4} 234 L${cx - 3} 234 L${cx - 9} 336 L${cx - 10 - dims.legW} 336 C${hipL - 4} 296, ${hipL} 262, ${hipL + 4} 234 Z`}
              fill={`url(#pantsGrad-${uid})`}
            />
            <path
              d={`M${cx + 3} 234 L${hipR - 4} 234 C${hipR} 262, ${hipR + 4} 296, ${cx + 10 + dims.legW} 336 L${cx + 9} 336 Z`}
              fill={`url(#pantsGrad-${uid})`}
            />
            {/* Highlight ridge on front thighs */}
            <path d={`M${cx - 24} 252 L${cx - 24} 318 M${cx + 24} 252 L${cx + 24} 318`} stroke="rgba(255,255,255,0.1)" strokeWidth="4" strokeLinecap="round" />
            {/* Cargo pocket flaps */}
            <rect x={hipL - 2} y="270" width="13" height="22" rx="4" fill={pants.palette.secondary} stroke={pants.palette.accent} strokeWidth="1" />
            <rect x={hipR - 11} y="270" width="13" height="22" rx="4" fill={pants.palette.secondary} stroke={pants.palette.accent} strokeWidth="1" />
            {/* Tech strap detail */}
            {pants.id !== 'pants-obsidian' && (
              <path
                d={`M${hipL + 2} 292 Q${hipL - 6} 308 ${hipL + 4} 320 M${hipR - 2} 292 Q${hipR + 6} 308 ${hipR - 4} 320`}
                stroke={pants.palette.accent}
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
                opacity="0.88"
              />
            )}
            {/* Cuffed ankles */}
            <rect x={cx - 12 - dims.legW} y="328" width={dims.legW + 4} height="8" rx="4" fill={pants.palette.secondary} />
            <rect x={cx + 8} y="328" width={dims.legW + 4} height="8" rx="4" fill={pants.palette.secondary} />
            {/* Knees crease */}
            <path d={`M${cx - 32} 292 Q${cx - 22} 288 ${cx - 12} 292 M${cx + 12} 292 Q${cx + 22} 288 ${cx + 32} 292`} stroke="rgba(255,255,255,0.14)" strokeWidth="2" strokeLinecap="round" fill="none" />
            {/* Sneakers */}
            {renderSneakers()}
          </g>
        )}

        {/* Sculpted Torso & Layered Streetwear Hoodie */}
        <g>
          {/* Back sculpted hood collar */}
          <path
            d={`M${cx - 36} 136 Q${cx} 118 ${cx + 36} 136 L${cx + 42} 154 L${cx - 42} 154 Z`}
            fill={hoodie.palette.secondary}
          />

          {/* Arms with draped sleeves */}
          <path
            d={`M${shoulderL + 6} 142 C${shoulderL - 22} 154, ${shoulderL - 26} 194, ${shoulderL - 14} 234 L${shoulderL - 14 + dims.armW} 232 C${shoulderL + 10} 202, ${shoulderL + 14} 178, ${shoulderL + 18} 162 Z`}
            fill={`url(#hoodieGrad-${uid})`}
          />
          <path
            d={`M${shoulderR - 6} 142 C${shoulderR + 22} 154, ${shoulderR + 26} 194, ${shoulderR + 14} 234 L${shoulderR + 14 - dims.armW} 232 C${shoulderR - 10} 202, ${shoulderR - 14} 178, ${shoulderR - 18} 162 Z`}
            fill={`url(#hoodieGrad-${uid})`}
          />
          {/* Sleeve Cuffs */}
          <rect x={shoulderL - 16} y="228" width={dims.armW + 2} height="9" rx="4" fill={hoodie.palette.secondary} />
          <rect x={shoulderR + 14 - dims.armW} y="228" width={dims.armW + 2} height="9" rx="4" fill={hoodie.palette.secondary} />

          {/* Sculpted Hands */}
          <ellipse cx={shoulderL - 15 + dims.armW / 2} cy="244" rx="8.5" ry="10" fill={`url(#skinGrad-${uid})`} />
          <ellipse cx={shoulderR + 15 - dims.armW / 2} cy="244" rx="8.5" ry="10" fill={`url(#skinGrad-${uid})`} />

          {/* Main Sculpted Torso */}
          <path
            d={`M${shoulderL + 2} 142 Q${cx} 130 ${shoulderR - 2} 142 C${shoulderR + 4} 174, ${waistR + 4} 204, ${hipR} 238 Q${cx} 248 ${hipL} 238 C${waistL - 4} 204, ${shoulderL - 4} 174, ${shoulderL + 2} 142 Z`}
            fill={`url(#hoodieGrad-${uid})`}
          />
          {/* Bottom Rib Hem */}
          <path
            d={`M${hipL + 2} 230 Q${cx} 240 ${hipR - 2} 230 L${hipR - 1} 242 Q${cx} 251 ${hipL + 1} 242 Z`}
            fill={hoodie.palette.secondary}
          />

          {/* 3D Cloth Folds & Specular Highlights */}
          <path d={`M${shoulderL + 10} 148 Q${cx} 136 ${shoulderR - 10} 148`} stroke={rimColor} strokeWidth="2.2" fill="none" opacity="0.55" />
          <ellipse cx={cx - 20} cy="176" rx="18" ry="12" fill="#FFFFFF" opacity="0.1" />
          <path d={`M${waistL + 10} 214 Q${cx} 222 ${waistR - 10} 214`} stroke="rgba(0,0,0,0.22)" strokeWidth="2.5" fill="none" />

          {/* Style-specific Hardware */}
          {hoodie.palette.style === 'zip' && (
            <line x1={cx} y1="140" x2={cx} y2="244" stroke={hoodie.palette.accent} strokeWidth="3" strokeDasharray="3 1" />
          )}
          {hoodie.palette.style === 'tech' && (
            <g>
              <path d={`M${shoulderL + 14} 166 L${shoulderR - 14} 166`} stroke={hoodie.palette.accent} strokeWidth="2.6" strokeLinecap="round" opacity="0.88" />
              <rect x={cx - 26} y="180" width="22" height="12" rx="3" fill={hoodie.palette.secondary} stroke={hoodie.palette.accent} strokeWidth="1.2" />
              <path d={`M${cx - 18} 142 L${waistL + 14} 236 M${cx + 18} 142 L${waistR - 14} 236`} stroke={hoodie.palette.detail} strokeWidth="1.4" opacity="0.38" />
            </g>
          )}
          {hoodie.palette.style === 'armor' && (
            <g>
              <path d={`M${shoulderL + 8} 152 L${cx - 16} 178 L${cx + 16} 178 L${shoulderR - 8} 152`} stroke={hoodie.palette.accent} strokeWidth="3" fill="none" strokeLinecap="round" />
              <polygon points={`${cx},186 ${cx + 9},200 ${cx},210 ${cx - 9},200`} fill={hoodie.palette.accent} opacity="0.95" />
            </g>
          )}
          {hoodie.palette.style === 'varsity' && (
            <g>
              {/* Contrasting leather raglan sleeves accent */}
              <path d={`M${shoulderL + 6} 142 C${shoulderL - 22} 154, ${shoulderL - 26} 194, ${shoulderL - 14} 234 L${shoulderL - 14 + dims.armW} 232 C${shoulderL + 10} 202, ${shoulderL + 14} 178, ${shoulderL + 18} 162 Z`} fill={hoodie.palette.secondary} opacity="0.95" />
              <path d={`M${shoulderR - 6} 142 C${shoulderR + 22} 154, ${shoulderR + 26} 194, ${shoulderR + 14} 234 L${shoulderR + 14 - dims.armW} 232 C${shoulderR - 10} 202, ${shoulderR - 14} 178, ${shoulderR - 18} 162 Z`} fill={hoodie.palette.secondary} opacity="0.95" />
              {/* Snap buttons */}
              {[156, 174, 192, 210, 226].map((by) => (
                <circle key={by} cx={cx} cy={by} r="2.6" fill={hoodie.palette.accent} />
              ))}
              {/* Chest varsity patch */}
              <rect x={cx - 32} y="164" width="18" height="20" rx="4" fill={hoodie.palette.accent} />
              <text x={cx - 23} y="178" textAnchor="middle" fontSize="11" fontWeight="900" fill={hoodie.palette.secondary} style={{ fontFamily: 'Syne, sans-serif' }}>
                D
              </text>
              <path d={`M${hipL + 2} 230 Q${cx} 240 ${hipR - 2} 230 L${hipR - 1} 238 Q${cx} 247 ${hipL + 1} 238 Z`} fill={hoodie.palette.accent} opacity="0.85" />
            </g>
          )}
          {hoodie.palette.style === 'boxy' && (
            <>
              <path d={`M${cx - 32} 200 L${cx + 32} 200 L${cx + 38} 226 L${cx - 38} 226 Z`} fill={hoodie.palette.secondary} opacity="0.45" />
              <text
                x={cx}
                y="182"
                textAnchor="middle"
                fontSize="9"
                fontWeight="800"
                letterSpacing="2"
                fill={hoodie.palette.accent}
                style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              >
                DRIP//
              </text>
            </>
          )}

          {/* Drawstrings & Chrome Chain */}
          <path d={`M${cx - 11} 142 Q${cx - 13} 162 ${cx - 10} 176`} stroke={hoodie.palette.detail} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d={`M${cx + 11} 142 Q${cx + 13} 162 ${cx + 10} 172`} stroke={hoodie.palette.detail} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <circle cx={cx - 10} cy="177" r="2.2" fill={hoodie.palette.accent} />
          <circle cx={cx + 10} cy="173" r="2.2" fill={hoodie.palette.accent} />
          <path
            d={`M${cx - 16} 142 Q${cx} 159 ${cx + 16} 142`}
            stroke={theme === 'vampire' ? '#FDA4AF' : '#E2E8F0'}
            strokeWidth="2.4"
            strokeDasharray="3 1.8"
            fill="none"
            opacity="0.9"
          />
        </g>

        {/* Sculpted Neck with Ambient Chin Shadow */}
        <path
          d={`M${cx - (avatar.gender === 'masc' ? 14 : 11)} 114 L${cx + (avatar.gender === 'masc' ? 14 : 11)} 114 L${cx + (avatar.gender === 'masc' ? 15 : 12)} 144 Q${cx} 150 ${cx - (avatar.gender === 'masc' ? 15 : 12)} 144 Z`}
          fill={`url(#neckShadow-${uid})`}
        />

        {/* Ears + Metallic Stud */}
        <ellipse cx="94" cy="87" rx="7" ry="11" fill={skin.shadow} />
        <ellipse cx="166" cy="87" rx="7" ry="11" fill={skin.shadow} />
        <circle cx="91" cy="94" r="2.1" fill={rimColor} />
        <circle cx="169" cy="94" r="2.1" fill={rimColor} />

        {/* Sculpted 3D Editorial Head */}
        <path
          d={`M95 72 C95 45, 110 38, 130 38 C150 38, 165 45, 165 72 C165 92, 160 ${106 + dims.jawSharpness * 0.25}, 130 124 C100 ${106 + dims.jawSharpness * 0.25}, 95 92, 95 72 Z`}
          fill={`url(#skinGrad-${uid})`}
          stroke={rimColor}
          strokeWidth="1.2"
          strokeOpacity="0.32"
        />

        {/* Forehead 3D Soft Specular */}
        <ellipse cx="122" cy="59" rx="14" ry="7" fill="#FFFFFF" opacity="0.2" />

        {/* Face Features */}
        {renderFaceFeatures()}

        {/* Front Hair */}
        {renderHairFront(avatar.hairStyle)}

        {/* Eyewear */}
        {renderEyewear()}
      </motion.svg>
    </div>
  );
};
