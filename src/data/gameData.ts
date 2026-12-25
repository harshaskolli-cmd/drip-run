export type ThemeId =
  | 'editorial'
  | 'gothic'
  | 'vampire'
  | 'cyberpink'
  | 'matcha'
  | 'cobalt'
  | 'amber'
  | 'chrome';

export type ZoneId = 'hub' | 'move' | 'hustle' | 'vault' | 'flex';
export type ItemCategory = 'hoodie' | 'pants' | 'eyewear' | 'sneakers';
export type Rarity = 'Common' | 'Rare' | 'Grail' | 'Limited';

export type SkinToneId = 'porcelain' | 'sand' | 'honey' | 'caramel' | 'bronze' | 'espresso';
export type HairStyleId = 'fade' | 'spiky' | 'curtain' | 'locs' | 'afro' | 'cyber' | 'slickback' | 'wolfcut';
export type ExpressionId = 'smirk' | 'locked' | 'hype' | 'deadpan' | 'star';
export type GenderId = 'masc' | 'femme' | 'nb';
export type BodyTypeId = 'athletic' | 'lean' | 'oversized' | 'curvy';

export interface AvatarConfig {
  name: string;
  gender: GenderId;
  bodyType: BodyTypeId;
  skinTone: SkinToneId;
  hairStyle: HairStyleId;
  hairColor: string;
  expression: ExpressionId;
  equipped: {
    hoodie: string;
    pants: string;
    eyewear: string;
    sneakers: string;
  };
}

export interface ShopItem {
  id: string;
  name: string;
  brand: string;
  category: ItemCategory;
  price: number;
  rarity: Rarity;
  payoutBoost: number; // e.g. 0.15 => +15%
  energySave: number; // e.g. 0.20 => -20% energy cost
  hypeScore: number;
  starter?: boolean;
  isLimitedDrop?: boolean;
  description: string;
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    detail: string;
    style: string; // silhouette selector for SVG
  };
}

export interface HustleTask {
  id: string;
  zone: 'arena' | 'hustle';
  title: string;
  subtitle: string;
  tag: string;
  energyCost: number;
  basePayout: number;
  difficulty: 'Chill' | 'Sharp' | 'Pro';
  accent: string;
  xpLabel: string;
  icon: 'dumbbell' | 'code' | 'briefcase' | 'zap';
}

export interface HustleLogEntry {
  id: string;
  title: string;
  amount: number;
  timestamp: number;
  type: 'hustle' | 'flip-win' | 'flip-loss' | 'shop' | 'recovery' | 'run' | 'lockin';
  combo?: number;
  aura?: number;
}

export interface GameState {
  hasOnboarded: boolean;
  theme: ThemeId;
  customAccent: string | null;
  cash: number;
  aura: number;
  energy: number;
  maxEnergy: number;
  streak: number;
  bestCombo: number;
  totalHustles: number;
  totalEarned: number;
  totalKm: number;
  runsCompleted: number;
  lockInsCompleted: number;
  flipsWon: number;
  flipsPlayed: number;
  ownedItems: string[];
  avatar: AvatarConfig;
  currentZone: ZoneId;
  soundEnabled: boolean;
  dropEndsAt: number;
  dropStock: number;
  restCooldownUntil: number;
  memberSerial: string;
  history: HustleLogEntry[];
}

export interface RankInfo {
  name: 'Rookie' | 'Hustler' | 'Mogul';
  tierLabel: string;
  min: number;
  next: number | null;
  progress: number;
  perk: string;
}

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  short: string;
  badge: string;
  accent: string;
  accentSecondary: string;
  bgHex: string;
  cardHex: string;
  textHex: string;
  mutedHex: string;
  swatch: string;
  isLight?: boolean;
}

export const THEMES: Record<ThemeId, ThemeMeta> = {
  editorial: {
    id: 'editorial',
    label: 'Editorial Bright',
    short: 'Editorial',
    badge: 'ISSUE // 01',
    accent: '#7C3AED',
    accentSecondary: '#0EA5E9',
    bgHex: '#F4F3FA',
    cardHex: '#FFFFFF',
    textHex: '#0D0D14',
    mutedHex: '#56566E',
    swatch: 'linear-gradient(135deg, #FFFFFF 0%, #DDD6FE 55%, #0D0D14 100%)',
    isLight: true,
  },
  gothic: {
    id: 'gothic',
    label: 'Full Gothic',
    short: 'Gothic',
    badge: 'OBSIDIAN // 02',
    accent: '#E2E8F0',
    accentSecondary: '#94A3B8',
    bgHex: '#050507',
    cardHex: '#131318',
    textHex: '#F8FAFC',
    mutedHex: '#9CA3AF',
    swatch: 'linear-gradient(135deg, #050507 0%, #27272A 55%, #E2E8F0 100%)',
  },
  vampire: {
    id: 'vampire',
    label: 'Red Vampire',
    short: 'Vampire',
    badge: 'BLOOD // 03',
    accent: '#FF1E42',
    accentSecondary: '#FB7185',
    bgHex: '#070204',
    cardHex: '#17070B',
    textHex: '#FFF1F2',
    mutedHex: '#C98A95',
    swatch: 'linear-gradient(135deg, #070204 0%, #881337 55%, #FF1E42 100%)',
  },
  cyberpink: {
    id: 'cyberpink',
    label: 'Cyber Pink',
    short: 'Cyber Pink',
    badge: 'NEON // 04',
    accent: '#FF3DB4',
    accentSecondary: '#C084FC',
    bgHex: '#0D0511',
    cardHex: '#1C0B24',
    textHex: '#FFF0F9',
    mutedHex: '#D1A0C2',
    swatch: 'linear-gradient(135deg, #16061D 0%, #9D174D 50%, #FF3DB4 100%)',
  },
  matcha: {
    id: 'matcha',
    label: 'Matcha Minimal',
    short: 'Matcha',
    badge: 'ZEN // 05',
    accent: '#4D7C52',
    accentSecondary: '#84A98C',
    bgHex: '#EDF2EB',
    cardHex: '#FAF9F4',
    textHex: '#1B281E',
    mutedHex: '#596B5D',
    swatch: 'linear-gradient(135deg, #FAF9F4 0%, #B7C9B4 55%, #3F6844 100%)',
    isLight: true,
  },
  cobalt: {
    id: 'cobalt',
    label: 'Electric Cobalt',
    short: 'Cobalt',
    badge: 'VOLT // 06',
    accent: '#3B82F6',
    accentSecondary: '#38BDF8',
    bgHex: '#040814',
    cardHex: '#0B1429',
    textHex: '#EFF6FF',
    mutedHex: '#8EAAD4',
    swatch: 'linear-gradient(135deg, #040814 0%, #1D4ED8 55%, #60A5FA 100%)',
  },
  amber: {
    id: 'amber',
    label: 'Sunset Amber',
    short: 'Amber',
    badge: 'DUSK // 07',
    accent: '#F97316',
    accentSecondary: '#FBBF24',
    bgHex: '#120B07',
    cardHex: '#21140C',
    textHex: '#FFF7ED',
    mutedHex: '#CFA88E',
    swatch: 'linear-gradient(135deg, #140B06 0%, #C2410C 55%, #FBBF24 100%)',
  },
  chrome: {
    id: 'chrome',
    label: 'Chrome Noir',
    short: 'Chrome',
    badge: 'STEEL // 08',
    accent: '#F8FAFC',
    accentSecondary: '#94A3B8',
    bgHex: '#111419',
    cardHex: '#1E242D',
    textHex: '#F8FAFC',
    mutedHex: '#94A3B8',
    swatch: 'linear-gradient(135deg, #1E242D 0%, #64748B 50%, #FFFFFF 100%)',
  },
};

export const THEME_LIST: ThemeMeta[] = Object.values(THEMES);

export const ACCENT_SWATCHES = [
  { label: 'Violet', hex: '#8B5CF6' },
  { label: 'Hot Pink', hex: '#FF3DB4' },
  { label: 'Crimson', hex: '#FF1E42' },
  { label: 'Cobalt', hex: '#3B82F6' },
  { label: 'Cyan', hex: '#06B6D4' },
  { label: 'Matcha', hex: '#4D7C52' },
  { label: 'Amber', hex: '#F97316' },
  { label: 'Lime', hex: '#84CC16' },
  { label: 'Platinum', hex: '#E2E8F0' },
];

export const GENDERS: { id: GenderId; label: string; tag: string }[] = [
  { id: 'masc', label: 'Masc', tag: 'Sharp Jaw' },
  { id: 'femme', label: 'Femme', tag: 'Soft Sculpt' },
  { id: 'nb', label: 'Non-Binary', tag: 'Androgynous' },
];

export const BODY_TYPES: { id: BodyTypeId; label: string; desc: string }[] = [
  { id: 'athletic', label: 'Athletic', desc: 'Broad & toned' },
  { id: 'lean', label: 'Lean', desc: 'Runway slim' },
  { id: 'oversized', label: 'Street Boxy', desc: 'Heavy drape' },
  { id: 'curvy', label: 'Sculpted', desc: 'Defined curve' },
];

export const SKIN_TONES: {
  id: SkinToneId;
  label: string;
  base: string;
  shadow: string;
  deep: string;
  highlight: string;
  blush: string;
  lip: string;
}[] = [
  { id: 'porcelain', label: 'Porcelain', base: '#F7D7C4', shadow: '#D9A78C', deep: '#B07960', highlight: '#FFF2EA', blush: '#EA8C96', lip: '#C97A7E' },
  { id: 'sand', label: 'Sand', base: '#ECC09B', shadow: '#C89268', deep: '#9C6945', highlight: '#FFE0C6', blush: '#DE827C', lip: '#B86A66' },
  { id: 'honey', label: 'Honey', base: '#D6976A', shadow: '#AD6D42', deep: '#7D4A2A', highlight: '#F1BD94', blush: '#C96A5E', lip: '#9E554B' },
  { id: 'caramel', label: 'Caramel', base: '#B27147', shadow: '#874D2B', deep: '#5C3019', highlight: '#CE9168', blush: '#A85249', lip: '#7D3E38' },
  { id: 'bronze', label: 'Bronze', base: '#875032', shadow: '#60331D', deep: '#3E1F11', highlight: '#AA6E4B', blush: '#863D38', lip: '#5E2C28' },
  { id: 'espresso', label: 'Espresso', base: '#583223', shadow: '#3A1E14', deep: '#24110B', highlight: '#794C38', blush: '#682D2A', lip: '#46211E' },
];

export const HAIR_STYLES: { id: HairStyleId; label: string }[] = [
  { id: 'curtain', label: 'Curtain Flow' },
  { id: 'wolfcut', label: 'Wolf Cut' },
  { id: 'fade', label: 'Taper Fade' },
  { id: 'slickback', label: 'Slick Back' },
  { id: 'locs', label: 'Locs Crown' },
  { id: 'afro', label: 'Sculpt Afro' },
  { id: 'spiky', label: 'Spiky Drift' },
  { id: 'cyber', label: 'Cyber Crop' },
];

export const HAIR_COLORS = [
  { id: 'obsidian', label: 'Obsidian', hex: '#14141B' },
  { id: 'espresso', label: 'Espresso', hex: '#3B231A' },
  { id: 'platinum', label: 'Platinum', hex: '#DCE1EB' },
  { id: 'lavender', label: 'Lavender', hex: '#A78BFA' },
  { id: 'pink', label: 'Cyber Pink', hex: '#EC4899' },
  { id: 'crimson', label: 'Crimson', hex: '#E11D48' },
  { id: 'cobalt', label: 'Cobalt Dye', hex: '#38BDF8' },
  { id: 'copper', label: 'Copper', hex: '#C2592A' },
];

export const EXPRESSIONS: { id: ExpressionId; label: string; emoji: string }[] = [
  { id: 'smirk', label: 'Smirk', emoji: '😏' },
  { id: 'locked', label: 'Locked In', emoji: '😤' },
  { id: 'hype', label: 'Hype', emoji: '😁' },
  { id: 'deadpan', label: 'Cold', emoji: '😐' },
  { id: 'star', label: 'Aura Max', emoji: '🤩' },
];

export const SHOP_ITEMS: ShopItem[] = [
  // STARTER HOODIES
  {
    id: 'hoodie-chalk',
    name: 'Studio Fleece 01',
    brand: 'DRIP//LAB',
    category: 'hoodie',
    price: 0,
    rarity: 'Common',
    payoutBoost: 0,
    energySave: 0,
    hypeScore: 120,
    starter: true,
    description: 'Boxy heavyweight chalk cotton hoodie with crisp drop shoulders.',
    palette: { primary: '#EAE9F2', secondary: '#C2BFD4', accent: '#7C3AED', detail: '#1A1A24', style: 'boxy' },
  },
  {
    id: 'hoodie-charcoal',
    name: 'Night Shift Zip',
    brand: 'VOID UNIT',
    category: 'hoodie',
    price: 0,
    rarity: 'Common',
    payoutBoost: 0,
    energySave: 0,
    hypeScore: 140,
    starter: true,
    description: 'Washed obsidian fleece with brushed silver zip hardware.',
    palette: { primary: '#2D2E38', secondary: '#14151B', accent: '#E2E8F0', detail: '#94A3B8', style: 'zip' },
  },
  {
    id: 'hoodie-sky',
    name: 'Cloudwave Pullover',
    brand: 'AERO.CO',
    category: 'hoodie',
    price: 0,
    rarity: 'Common',
    payoutBoost: 0,
    energySave: 0,
    hypeScore: 135,
    starter: true,
    description: 'Pastel sky washed terry with clean minimal chest seam.',
    palette: { primary: '#7DD3FC', secondary: '#0284C7', accent: '#0F172A', detail: '#E0F2FE', style: 'boxy' },
  },
  // PAID HOODIES
  {
    id: 'hoodie-tech-slate',
    name: 'Vector Shell Anorak',
    brand: 'KINETIX',
    category: 'hoodie',
    price: 4200,
    rarity: 'Rare',
    payoutBoost: 0.12,
    energySave: 0.1,
    hypeScore: 520,
    description: 'Seam-taped techwear shell with storm straps and pocket zip.',
    palette: { primary: '#243247', secondary: '#0F172A', accent: '#38BDF8', detail: '#94A3B8', style: 'tech' },
  },
  {
    id: 'hoodie-lavender-arch',
    name: 'Iris Archive Hoodie',
    brand: 'MAISON DRIP',
    category: 'hoodie',
    price: 6800,
    rarity: 'Rare',
    payoutBoost: 0.18,
    energySave: 0.08,
    hypeScore: 760,
    description: 'Sculpted lavender heavyweight silhouette with chrome emblem.',
    palette: { primary: '#A78BFA', secondary: '#5B21B6', accent: '#F8FAFC', detail: '#1E1B4B', style: 'tech' },
  },
  {
    id: 'hoodie-vamp-armor',
    name: 'Nocturne Tech Parka',
    brand: 'CRIMSON DIV',
    category: 'hoodie',
    price: 11500,
    rarity: 'Grail',
    payoutBoost: 0.25,
    energySave: 0.15,
    hypeScore: 1280,
    description: 'Matte void shell with glowing blood-red seam piping.',
    palette: { primary: '#1F0A10', secondary: '#090305', accent: '#FF1E42', detail: '#FDA4AF', style: 'armor' },
  },
  {
    id: 'hoodie-varsity-chrome',
    name: 'Archive Varsity 04',
    brand: 'MAISON DRIP',
    category: 'hoodie',
    price: 8200,
    rarity: 'Grail',
    payoutBoost: 0.2,
    energySave: 0.12,
    hypeScore: 980,
    description: 'Heavyweight wool varsity jacket with leather raglan sleeves & crest.',
    palette: { primary: '#1F1B2E', secondary: '#09080E', accent: '#F4F3FA', detail: '#A78BFA', style: 'varsity' },
  },
  {
    id: 'hoodie-phantom-drop',
    name: 'PHANTOM CHROME V9',
    brand: 'LIMITED // DROP',
    category: 'hoodie',
    price: 18500,
    rarity: 'Limited',
    payoutBoost: 0.35,
    energySave: 0.22,
    hypeScore: 2400,
    isLimitedDrop: true,
    description: 'Mirror-foil sculpted cyber jacket. Drops only once per cycle.',
    palette: { primary: '#E2E8F0', secondary: '#475569', accent: '#FF3DB4', detail: '#FFFFFF', style: 'armor' },
  },

  // CARGO PANTS
  {
    id: 'pants-obsidian',
    name: 'Core Cargo 01',
    brand: 'DRIP//LAB',
    category: 'pants',
    price: 0,
    rarity: 'Common',
    payoutBoost: 0,
    energySave: 0,
    hypeScore: 110,
    starter: true,
    description: 'Tapered matte black streetwear cargos with utility flap pockets.',
    palette: { primary: '#262833', secondary: '#111218', accent: '#94A3B8', detail: '#E2E8F0', style: 'cargo' },
  },
  {
    id: 'pants-utility-slate',
    name: 'Tactical Ripstop Cargo',
    brand: 'KINETIX',
    category: 'pants',
    price: 3900,
    rarity: 'Rare',
    payoutBoost: 0.1,
    energySave: 0.12,
    hypeScore: 540,
    description: 'Storm-grade slate cargos with cinch ankle cords & tech straps.',
    palette: { primary: '#334155', secondary: '#0F172A', accent: '#38BDF8', detail: '#CBD5E1', style: 'cargo' },
  },
  {
    id: 'pants-crimson-tech',
    name: 'Nocturne Bondage Cargo',
    brand: 'CRIMSON DIV',
    category: 'pants',
    price: 7600,
    rarity: 'Grail',
    payoutBoost: 0.18,
    energySave: 0.14,
    hypeScore: 920,
    description: 'Wide-leg articulated cargos with glowing crimson strap hardware.',
    palette: { primary: '#1E0A10', secondary: '#090305', accent: '#FF1E42', detail: '#FDA4AF', style: 'cargo' },
  },

  // STARTER EYEWEAR
  {
    id: 'eye-none',
    name: 'Clean Face',
    brand: 'NATURAL',
    category: 'eyewear',
    price: 0,
    rarity: 'Common',
    payoutBoost: 0,
    energySave: 0,
    hypeScore: 40,
    starter: true,
    description: 'Let the sculpted expression do the talking.',
    palette: { primary: 'transparent', secondary: 'transparent', accent: 'transparent', detail: 'transparent', style: 'none' },
  },
  {
    id: 'eye-shades-smoke',
    name: 'Metro Rect Shades',
    brand: 'DRIP//LAB',
    category: 'eyewear',
    price: 0,
    rarity: 'Common',
    payoutBoost: 0,
    energySave: 0,
    hypeScore: 130,
    starter: true,
    description: 'Sharp 90s rectangular acetate frames with smoke tint.',
    palette: { primary: '#14141B', secondary: '#2E2E3B', accent: '#A5B4FC', detail: '#FFFFFF', style: 'rect' },
  },
  {
    id: 'eye-tint-amber',
    name: 'Sunset Wire Tints',
    brand: 'SOLAR.SYS',
    category: 'eyewear',
    price: 0,
    rarity: 'Common',
    payoutBoost: 0,
    energySave: 0,
    hypeScore: 145,
    starter: true,
    description: 'Translucent warm amber lenses for golden hour runs.',
    palette: { primary: '#F59E0B', secondary: '#92400E', accent: '#FEF3C7', detail: '#E4E4E7', style: 'rect' },
  },
  // PAID EYEWEAR
  {
    id: 'eye-violet-shield',
    name: 'Prism Tinted Shades',
    brand: 'GLOSS STUDIO',
    category: 'eyewear',
    price: 2900,
    rarity: 'Rare',
    payoutBoost: 0.1,
    energySave: 0.06,
    hypeScore: 440,
    description: 'Curved lavender-tinted visor shades with metallic bridge.',
    palette: { primary: '#8B5CF6', secondary: '#312E81', accent: '#38BDF8', detail: '#E0E7FF', style: 'visor' },
  },
  {
    id: 'eye-crimson-visor',
    name: 'Bloodsport Wrap',
    brand: 'CRIMSON DIV',
    category: 'eyewear',
    price: 5400,
    rarity: 'Rare',
    payoutBoost: 0.15,
    energySave: 0.1,
    hypeScore: 690,
    description: 'Blade-profile wraparound shields with ruby mirror coat.',
    palette: { primary: '#E11D48', secondary: '#4C0519', accent: '#FDA4AF', detail: '#111116', style: 'visor' },
  },
  {
    id: 'eye-ski-chrome',
    name: 'Alpine Ski Goggles',
    brand: 'ZERO GRAVITY',
    category: 'eyewear',
    price: 8900,
    rarity: 'Grail',
    payoutBoost: 0.18,
    energySave: 0.2,
    hypeScore: 1120,
    description: 'Oversized mirror ski goggles with elastic jacquard strap.',
    palette: { primary: '#0EA5E9', secondary: '#1E1B4B', accent: '#F0F9FF', detail: '#E2E8F0', style: 'goggles' },
  },

  // STARTER SNEAKERS
  {
    id: 'kicks-cloud',
    name: 'Chalk Runner 01',
    brand: 'DRIP//LAB',
    category: 'sneakers',
    price: 0,
    rarity: 'Common',
    payoutBoost: 0,
    energySave: 0,
    hypeScore: 130,
    starter: true,
    description: 'Everyday chunky foam sole built for quick city dashes.',
    palette: { primary: '#F1F5F9', secondary: '#CBD5E1', accent: '#8B5CF6', detail: '#0F172A', style: 'runner' },
  },
  {
    id: 'kicks-stealth',
    name: 'Shadow High-Top',
    brand: 'VOID UNIT',
    category: 'sneakers',
    price: 0,
    rarity: 'Common',
    payoutBoost: 0,
    energySave: 0,
    hypeScore: 140,
    starter: true,
    description: 'Stealth triple-black court leather with silver lace tips.',
    palette: { primary: '#252630', secondary: '#101014', accent: '#E2E8F0', detail: '#64748B', style: 'hightop' },
  },
  // PAID SNEAKERS
  {
    id: 'kicks-sky-dunk',
    name: 'Glacier Force Hi',
    brand: 'AERO.CO',
    category: 'sneakers',
    price: 3600,
    rarity: 'Rare',
    payoutBoost: 0.08,
    energySave: 0.15,
    hypeScore: 490,
    description: 'Color-blocked ice blue leather with bouncy heel unit.',
    palette: { primary: '#38BDF8', secondary: '#F8FAFC', accent: '#0F172A', detail: '#7DD3FC', style: 'hightop' },
  },
  {
    id: 'kicks-chrome-runner',
    name: 'Mercury Nitro X',
    brand: 'KINETIX',
    category: 'sneakers',
    price: 6400,
    rarity: 'Rare',
    payoutBoost: 0.14,
    energySave: 0.18,
    hypeScore: 780,
    description: 'Sculpted chrome-mesh runner tuned for max reflex stamina.',
    palette: { primary: '#CBD5E1', secondary: '#334155', accent: '#FF3DB4', detail: '#FFFFFF', style: 'runner' },
  },
  {
    id: 'kicks-crimson-grail',
    name: 'Vamp Carbon Jordan',
    brand: 'CRIMSON DIV',
    category: 'sneakers',
    price: 10800,
    rarity: 'Grail',
    payoutBoost: 0.22,
    energySave: 0.22,
    hypeScore: 1350,
    description: 'Gloss patent crimson overlays over forged carbon midsole.',
    palette: { primary: '#E11D48', secondary: '#0A0507', accent: '#FFF1F2', detail: '#FF1E42', style: 'boot' },
  },
];

export const HUSTLE_TASKS: HustleTask[] = [
  {
    id: 'task-gym',
    zone: 'arena',
    title: 'Main Character Lift',
    subtitle: 'Explosive sled push & rhythm drills at The Arena.',
    tag: 'DISCIPLINE',
    energyCost: 18,
    basePayout: 950,
    difficulty: 'Chill',
    accent: '#22C55E',
    xpLabel: '+AURA FLOW',
    icon: 'dumbbell',
  },
  {
    id: 'task-skill',
    zone: 'hustle',
    title: 'Skill Grind',
    subtitle: 'Ship motion prototypes & sharpen your craft fast.',
    tag: 'LOCK IN',
    energyCost: 22,
    basePayout: 1450,
    difficulty: 'Sharp',
    accent: '#38BDF8',
    xpLabel: '+BIG PAY',
    icon: 'code',
  },
  {
    id: 'task-gig',
    zone: 'hustle',
    title: 'Brand Drop Gig',
    subtitle: 'Lead a viral streetwear drop campaign before deadline.',
    tag: 'HIGH TIER',
    energyCost: 30,
    basePayout: 2400,
    difficulty: 'Pro',
    accent: '#A78BFA',
    xpLabel: 'MAX COMBO ₹',
    icon: 'briefcase',
  },
];

export function getItemById(id: string): ShopItem {
  return SHOP_ITEMS.find((i) => i.id === id) || SHOP_ITEMS[0];
}

export function getSkinTone(id: SkinToneId) {
  return SKIN_TONES.find((s) => s.id === id) || SKIN_TONES[2];
}

export function getEquippedBoosts(avatar: AvatarConfig) {
  const hoodie = getItemById(avatar.equipped.hoodie);
  const pants = getItemById(avatar.equipped.pants || 'pants-obsidian');
  const eyewear = getItemById(avatar.equipped.eyewear);
  const sneakers = getItemById(avatar.equipped.sneakers);
  const payoutBoost =
    Math.round((hoodie.payoutBoost + pants.payoutBoost + eyewear.payoutBoost + sneakers.payoutBoost) * 100) / 100;
  const energySave = Math.min(
    0.6,
    Math.round((hoodie.energySave + pants.energySave + eyewear.energySave + sneakers.energySave) * 100) / 100
  );
  const hypeScore = hoodie.hypeScore + pants.hypeScore + eyewear.hypeScore + sneakers.hypeScore;
  return { hoodie, pants, eyewear, sneakers, payoutBoost, energySave, hypeScore };
}

export function getWardrobeValue(ownedItems: string[]): number {
  return ownedItems.reduce((sum, id) => {
    const item = SHOP_ITEMS.find((i) => i.id === id);
    return sum + (item ? item.price : 0);
  }, 0);
}

export function getNetWorth(state: GameState): number {
  return Math.round(state.cash + getWardrobeValue(state.ownedItems));
}

export function getRankInfo(netWorth: number): RankInfo {
  if (netWorth >= 50000) {
    return {
      name: 'Mogul',
      tierLabel: 'TIER III • APEX',
      min: 50000,
      next: null,
      progress: 100,
      perk: 'Aura Halo + Street Icon',
    };
  }
  if (netWorth >= 10000) {
    const progress = Math.min(100, Math.round(((netWorth - 10000) / 40000) * 100));
    return {
      name: 'Hustler',
      tierLabel: 'TIER II • RISING',
      min: 10000,
      next: 50000,
      progress,
      perk: 'Grail Access Unlocked',
    };
  }
  const progress = Math.min(100, Math.round((netWorth / 10000) * 100));
  return {
    name: 'Rookie',
    tierLabel: 'TIER I • FRESH',
    min: 0,
    next: 10000,
    progress,
    perk: 'Stack ₹10k for Hustler',
  };
}

export function formatINR(amount: number): string {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function createInitialState(): GameState {
  const starterIds = SHOP_ITEMS.filter((i) => i.starter).map((i) => i.id);
  const serial = String(Math.floor(100 + Math.random() * 899)).padStart(4, '0');
  return {
    hasOnboarded: false,
    theme: 'editorial',
    customAccent: null,
    cash: 3800,
    aura: 1200,
    energy: 100,
    maxEnergy: 100,
    streak: 1,
    bestCombo: 0,
    totalHustles: 0,
    totalEarned: 0,
    totalKm: 0,
    runsCompleted: 0,
    lockInsCompleted: 0,
    flipsWon: 0,
    flipsPlayed: 0,
    ownedItems: starterIds,
    avatar: {
      name: 'KAI',
      gender: 'nb',
      bodyType: 'oversized',
      skinTone: 'honey',
      hairStyle: 'curtain',
      hairColor: '#14141B',
      expression: 'smirk',
      equipped: {
        hoodie: 'hoodie-chalk',
        pants: 'pants-obsidian',
        eyewear: 'eye-shades-smoke',
        sneakers: 'kicks-cloud',
      },
    },
    currentZone: 'hub',
    soundEnabled: true,
    dropEndsAt: Date.now() + 1000 * 60 * 47 + 1000 * 28,
    dropStock: 7,
    restCooldownUntil: 0,
    memberSerial: serial,
    history: [
      {
        id: 'init-1',
        title: 'Starter Bankroll Credited',
        amount: 3800,
        timestamp: Date.now(),
        type: 'hustle',
        aura: 200,
      },
    ],
  };
}
