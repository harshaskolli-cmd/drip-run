import { type GameState, THEMES, type ThemeId, type ZoneId, createInitialState } from '../data/gameData';

const STORAGE_KEY = 'driprun_state_v1';

export function loadGameState(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<Omit<GameState, 'currentZone'>> & { currentZone?: string };
    const defaults = createInitialState();

    // Migrate old 'arena' zone id gracefully to 'move'
    let zone: ZoneId = 'hub';
    if (parsed.currentZone === 'arena') zone = 'move';
    else if (
      parsed.currentZone === 'hub' ||
      parsed.currentZone === 'move' ||
      parsed.currentZone === 'hustle' ||
      parsed.currentZone === 'vault' ||
      parsed.currentZone === 'flex'
    ) {
      zone = parsed.currentZone;
    }

    const theme: ThemeId =
      parsed.theme && parsed.theme in THEMES ? (parsed.theme as ThemeId) : defaults.theme;

    const merged: GameState = {
      ...defaults,
      ...parsed,
      theme,
      currentZone: zone,
      customAccent: typeof parsed.customAccent === 'string' ? parsed.customAccent : null,
      aura: typeof parsed.aura === 'number' ? parsed.aura : defaults.aura,
      totalKm: typeof parsed.totalKm === 'number' ? parsed.totalKm : 0,
      runsCompleted: typeof parsed.runsCompleted === 'number' ? parsed.runsCompleted : 0,
      lockInsCompleted: typeof parsed.lockInsCompleted === 'number' ? parsed.lockInsCompleted : 0,
      avatar: {
        ...defaults.avatar,
        ...(parsed.avatar || {}),
        gender: parsed.avatar?.gender || defaults.avatar.gender,
        bodyType: parsed.avatar?.bodyType || defaults.avatar.bodyType,
        equipped: {
          ...defaults.avatar.equipped,
          ...(parsed.avatar?.equipped || {}),
          pants: parsed.avatar?.equipped?.pants || defaults.avatar.equipped.pants,
        },
      },
      ownedItems: Array.isArray(parsed.ownedItems)
        ? Array.from(new Set([...defaults.ownedItems, ...parsed.ownedItems]))
        : defaults.ownedItems,
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 20) : defaults.history,
    };

    if (!merged.dropEndsAt || merged.dropEndsAt < Date.now() + 1000 * 30) {
      merged.dropEndsAt = Date.now() + 1000 * 60 * 45;
      merged.dropStock = Math.max(3, Math.floor(Math.random() * 8) + 2);
    }
    return merged;
  } catch {
    return createInitialState();
  }
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGameState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
