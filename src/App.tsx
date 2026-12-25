import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  Footprints,
  IdCard,
  ShoppingBag,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  type AvatarConfig,
  type GameState,
  type HustleTask,
  type ShopItem,
  type ThemeId,
  type ZoneId,
  createInitialState,
  formatINR,
  getEquippedBoosts,
  getNetWorth,
  getRankInfo,
} from './data/gameData';
import { sfx } from './utils/sound';
import { clearGameState, loadGameState, saveGameState } from './utils/storage';
import { AvatarStudio } from './components/AvatarStudio';
import { FloatingHUD } from './components/FloatingHUD';
import { CityHubMap } from './components/CityHubMap';
import { MoveRunMode } from './components/MoveRunMode';
import { HustleHub } from './components/HustleHub';
import { ReflexMiniGame } from './components/ReflexMiniGame';
import { DripVault } from './components/DripVault';
import { FlexCard } from './components/FlexCard';

const DOCK_ITEMS: { id: ZoneId; label: string; icon: React.ReactNode }[] = [
  { id: 'hub', label: 'Hub', icon: <Compass className="w-4 h-4" /> },
  { id: 'move', label: 'Move', icon: <Footprints className="w-4 h-4" /> },
  { id: 'hustle', label: 'Hustle', icon: <Zap className="w-4 h-4" /> },
  { id: 'vault', label: 'Vault', icon: <ShoppingBag className="w-4 h-4" /> },
  { id: 'flex', label: 'Flex', icon: <IdCard className="w-4 h-4" /> },
];

export function App() {
  const [state, setState] = useState<GameState>(() => loadGameState());
  const [editingAvatar, setEditingAvatar] = useState(false);
  const [moveTab, setMoveTab] = useState<'gps' | 'lockin'>('gps');
  const [activeMiniGame, setActiveMiniGame] = useState<{ task: HustleTask; cost: number } | null>(null);
  const [toast, setToast] = useState<{ id: number; text: string; tone?: 'good' | 'bad' | 'info' } | null>(null);
  const walletRef = useRef<HTMLDivElement | null>(null);
  const prevRankRef = useRef<string>(getRankInfo(getNetWorth(state)).name);

  // Sync theme + custom accent override to document root
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', state.theme);
    if (state.customAccent) {
      root.style.setProperty('--accent', state.customAccent);
      root.style.setProperty('--accent-ink', '#FFFFFF');
    } else {
      root.style.removeProperty('--accent');
      root.style.removeProperty('--accent-ink');
    }
  }, [state.theme, state.customAccent]);

  // Persist to localStorage
  useEffect(() => {
    saveGameState(state);
  }, [state]);

  // Passive gentle energy recharge (+1% every 10s when below max)
  useEffect(() => {
    const id = window.setInterval(() => {
      setState((prev) => {
        if (prev.energy >= prev.maxEnergy) return prev;
        return { ...prev, energy: Math.min(prev.maxEnergy, prev.energy + 1) };
      });
    }, 10000);
    return () => window.clearInterval(id);
  }, []);

  const showToast = useCallback((text: string, tone: 'good' | 'bad' | 'info' = 'info') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 2800);
  }, []);

  const netWorth = useMemo(() => getNetWorth(state), [state]);
  const rank = useMemo(() => getRankInfo(netWorth), [netWorth]);
  const boosts = useMemo(() => getEquippedBoosts(state.avatar), [state.avatar]);

  // Rank-up celebration toast
  useEffect(() => {
    if (state.hasOnboarded && prevRankRef.current !== rank.name) {
      if (
        (prevRankRef.current === 'Rookie' && (rank.name === 'Hustler' || rank.name === 'Mogul')) ||
        (prevRankRef.current === 'Hustler' && rank.name === 'Mogul')
      ) {
        sfx.finishWin(state.soundEnabled);
        showToast(`RANK UP! You hit ${rank.name.toUpperCase()}`, 'good');
      }
    }
    prevRankRef.current = rank.name;
  }, [rank.name, showToast, state.hasOnboarded, state.soundEnabled]);

  const handleThemeChange = (theme: ThemeId) => {
    sfx.themeSwitch(state.soundEnabled);
    setState((prev) => ({ ...prev, theme, customAccent: null }));
  };

  const handleCustomAccentChange = (hex: string | null) => {
    sfx.tap(state.soundEnabled);
    setState((prev) => ({ ...prev, customAccent: hex }));
  };

  const handleAvatarChange = (avatar: AvatarConfig) => {
    setState((prev) => ({ ...prev, avatar }));
  };

  const handleEnterWorld = () => {
    sfx.finishWin(state.soundEnabled);
    setEditingAvatar(false);
    setState((prev) => ({
      ...prev,
      hasOnboarded: true,
      avatar: {
        ...prev.avatar,
        name: prev.avatar.name.trim() || 'KAI',
      },
    }));
  };

  const handleNavigate = (zone: ZoneId, tabOverride?: 'gps' | 'lockin') => {
    if (tabOverride) setMoveTab(tabOverride);
    setState((prev) => ({ ...prev, currentZone: zone }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartTask = (task: HustleTask, actualCost: number) => {
    sfx.tap(state.soundEnabled);
    if (state.energy < actualCost) {
      showToast('Low energy! Grab a recovery boost first.', 'bad');
      return;
    }
    setState((prev) => ({
      ...prev,
      energy: Math.max(0, prev.energy - actualCost),
    }));
    setActiveMiniGame({ task, cost: actualCost });
  };

  const handleMiniGameFinish = useCallback(
    ({
      earned,
      maxCombo,
      task,
    }: {
      earned: number;
      hits: number;
      perfects: number;
      maxCombo: number;
      task: HustleTask;
    }) => {
      const auraGain = Math.max(60, maxCombo * 45);
      setState((prev) => ({
        ...prev,
        cash: prev.cash + earned,
        aura: prev.aura + auraGain,
        totalEarned: prev.totalEarned + earned,
        totalHustles: prev.totalHustles + 1,
        streak: maxCombo > 0 ? prev.streak + 1 : 0,
        bestCombo: Math.max(prev.bestCombo, maxCombo),
        history: [
          {
            id: `h-${Date.now()}`,
            title: `${task.title} (${maxCombo}× combo)`,
            amount: earned,
            aura: auraGain,
            timestamp: Date.now(),
            type: 'hustle',
            combo: maxCombo,
          },
          ...prev.history.slice(0, 19),
        ],
      }));
    },
    []
  );

  const handleCompleteRun = useCallback(
    ({
      km,
      cashEarned,
      auraEarned,
      isDemo,
    }: {
      km: number;
      paceStr: string;
      cashEarned: number;
      auraEarned: number;
      isDemo: boolean;
    }) => {
      setState((prev) => ({
        ...prev,
        cash: prev.cash + cashEarned,
        aura: prev.aura + auraEarned,
        totalEarned: prev.totalEarned + cashEarned,
        totalKm: Number((prev.totalKm + km).toFixed(2)),
        runsCompleted: prev.runsCompleted + 1,
        streak: prev.streak + 1,
        history: [
          {
            id: `run-${Date.now()}`,
            title: `${isDemo ? 'Demo' : 'GPS'} Run (${km.toFixed(2)} km)`,
            amount: cashEarned,
            aura: auraEarned,
            timestamp: Date.now(),
            type: 'run',
          },
          ...prev.history.slice(0, 19),
        ],
      }));
      showToast(`+${formatINR(cashEarned)} & +${auraEarned} Aura secured!`, 'good');
    },
    [showToast]
  );

  const handleCompleteLockIn = useCallback(
    ({
      label,
      cashEarned,
      auraEarned,
    }: {
      label: string;
      durationSec: number;
      cashEarned: number;
      auraEarned: number;
    }) => {
      setState((prev) => ({
        ...prev,
        cash: prev.cash + cashEarned,
        aura: prev.aura + auraEarned,
        totalEarned: prev.totalEarned + cashEarned,
        lockInsCompleted: prev.lockInsCompleted + 1,
        streak: prev.streak + 1,
        history: [
          {
            id: `lock-${Date.now()}`,
            title: `${label} Lock-In`,
            amount: cashEarned,
            aura: auraEarned,
            timestamp: Date.now(),
            type: 'lockin',
          },
          ...prev.history.slice(0, 19),
        ],
      }));
      showToast(`LOCKED IN! +${formatINR(cashEarned)} & +${auraEarned} Aura`, 'good');
    },
    [showToast]
  );

  const handleBuyRecovery = () => {
    if (state.cash < 180 || state.energy >= state.maxEnergy) return;
    sfx.buy(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      cash: prev.cash - 180,
      energy: Math.min(prev.maxEnergy, prev.energy + 45),
      history: [
        {
          id: `r-${Date.now()}`,
          title: 'Cold Brew Recovery (+45% NRG)',
          amount: -180,
          timestamp: Date.now(),
          type: 'recovery',
        },
        ...prev.history.slice(0, 19),
      ],
    }));
    showToast('+45% Energy restored!', 'good');
  };

  const handleFreeRest = () => {
    if (Date.now() < state.restCooldownUntil || state.energy >= state.maxEnergy) return;
    sfx.equip(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      energy: Math.min(prev.maxEnergy, prev.energy + 30),
      restCooldownUntil: Date.now() + 12000,
    }));
    showToast('+30% Energy from stretch break!', 'good');
  };

  const handleSneakerFlip = (stake: number) => {
    const won = Math.random() < 0.4;
    const payout = won ? stake * 2 : 0;
    setState((prev) => ({
      ...prev,
      cash: won ? prev.cash + payout : Math.max(0, prev.cash - stake),
      aura: won ? prev.aura + 250 : prev.aura,
      energy: Math.max(0, prev.energy - 10),
      flipsPlayed: prev.flipsPlayed + 1,
      flipsWon: prev.flipsWon + (won ? 1 : 0),
      totalEarned: won ? prev.totalEarned + payout : prev.totalEarned,
      history: [
        {
          id: `f-${Date.now()}`,
          title: won ? 'Sneaker Flip 3× HIT!' : 'Sneaker Flip Brick',
          amount: won ? payout : -stake,
          aura: won ? 250 : undefined,
          timestamp: Date.now(),
          type: won ? 'flip-win' : 'flip-loss',
        },
        ...prev.history.slice(0, 19),
      ],
    }));
    if (won) showToast(`3× HIT! Net +${formatINR(payout)}!`, 'good');
    else showToast(`Bricked the flip (-${formatINR(stake)})`, 'bad');
    return { won, payout };
  };

  const handleBuyAndEquip = (item: ShopItem) => {
    if (state.cash < item.price || state.ownedItems.includes(item.id)) return;
    sfx.buy(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      cash: prev.cash - item.price,
      aura: prev.aura + Math.round(item.hypeScore * 0.35),
      ownedItems: [...prev.ownedItems, item.id],
      dropStock: item.isLimitedDrop ? Math.max(0, prev.dropStock - 1) : prev.dropStock,
      avatar: {
        ...prev.avatar,
        equipped: {
          ...prev.avatar.equipped,
          [item.category]: item.id,
        },
      },
      history: [
        {
          id: `s-${Date.now()}`,
          title: `Copped ${item.name}`,
          amount: -item.price,
          timestamp: Date.now(),
          type: 'shop',
        },
        ...prev.history.slice(0, 19),
      ],
    }));
    showToast(`Copped & snapped on ${item.name}!`, 'good');
  };

  const handleEquip = (item: ShopItem) => {
    sfx.equip(state.soundEnabled);
    setState((prev) => ({
      ...prev,
      avatar: {
        ...prev.avatar,
        equipped: {
          ...prev.avatar.equipped,
          [item.category]: item.id,
        },
      },
    }));
    showToast(`Equipped ${item.name}`, 'info');
  };

  const handleResetGame = () => {
    if (!window.confirm('Reset all DRIP//RUN progress and return to Avatar Studio?')) return;
    clearGameState();
    setState(createInitialState());
    setEditingAvatar(false);
    setActiveMiniGame(null);
  };

  return (
    <div className="min-h-screen relative overflow-x-clip">
      {/* Ambient Animated Background Glow Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className="animate-orb-1 absolute -top-24 -left-24 w-[420px] h-[420px] sm:w-[560px] sm:h-[560px] rounded-full transition-colors duration-700"
          style={{
            background: 'radial-gradient(circle, var(--glow-1) 0%, transparent 68%)',
            filter: 'blur(54px)',
          }}
        />
        <div
          className="animate-orb-2 absolute top-[36%] -right-28 w-[380px] h-[380px] sm:w-[520px] sm:h-[520px] rounded-full transition-colors duration-700"
          style={{
            background: 'radial-gradient(circle, var(--glow-2) 0%, transparent 68%)',
            filter: 'blur(60px)',
          }}
        />
        <div
          className="absolute -bottom-32 left-[28%] w-[400px] h-[400px] rounded-full transition-colors duration-700"
          style={{
            background: 'radial-gradient(circle, var(--glow-3) 0%, transparent 70%)',
            filter: 'blur(64px)',
          }}
        />
        <div className="bg-noise absolute inset-0 opacity-70" />
      </div>

      {/* Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] glass-strong rounded-full px-4 py-2 text-xs font-bold flex items-center gap-2 shadow-2xl whitespace-nowrap"
            style={{
              borderColor:
                toast.tone === 'good'
                  ? 'var(--success)'
                  : toast.tone === 'bad'
                    ? 'var(--danger)'
                    : 'var(--border-strong)',
            }}
          >
            <Sparkles
              className="w-3.5 h-3.5"
              style={{
                color:
                  toast.tone === 'good'
                    ? 'var(--success)'
                    : toast.tone === 'bad'
                      ? 'var(--danger)'
                      : 'var(--accent)',
              }}
            />
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {!state.hasOnboarded || editingAvatar ? (
          <AvatarStudio
            key="studio"
            avatar={state.avatar}
            theme={state.theme}
            customAccent={state.customAccent}
            ownedItems={state.ownedItems}
            isEditing={editingAvatar}
            onThemeChange={handleThemeChange}
            onCustomAccentChange={handleCustomAccentChange}
            onAvatarChange={handleAvatarChange}
            onEnterWorld={handleEnterWorld}
            onPlayTap={() => sfx.tap(state.soundEnabled)}
            onPlayEquip={() => sfx.equip(state.soundEnabled)}
          />
        ) : (
          <div key="world" className="relative z-10 min-h-screen flex flex-col">
            <FloatingHUD
              cash={state.cash}
              aura={state.aura}
              energy={state.energy}
              maxEnergy={state.maxEnergy}
              rank={rank}
              theme={state.theme}
              customAccent={state.customAccent}
              soundEnabled={state.soundEnabled}
              payoutBoost={boosts.payoutBoost}
              walletRef={walletRef}
              onThemeChange={handleThemeChange}
              onCustomAccentChange={handleCustomAccentChange}
              onToggleSound={() => setState((p) => ({ ...p, soundEnabled: !p.soundEnabled }))}
              onLogoClick={() => {
                sfx.tap(state.soundEnabled);
                handleNavigate('hub');
              }}
              onRankClick={() => {
                sfx.tap(state.soundEnabled);
                handleNavigate('flex');
              }}
            />

            <main className="flex-1">
              <AnimatePresence mode="wait">
                {state.currentZone === 'hub' && (
                  <CityHubMap
                    key="hub"
                    state={state}
                    rank={rank}
                    onNavigate={handleNavigate}
                    onEditAvatar={() => {
                      sfx.tap(state.soundEnabled);
                      setEditingAvatar(true);
                    }}
                    onPlayTap={() => sfx.tap(state.soundEnabled)}
                  />
                )}

                {state.currentZone === 'move' && (
                  <MoveRunMode
                    key={`move-${moveTab}`}
                    state={state}
                    initialTab={moveTab}
                    onBack={() => {
                      sfx.tap(state.soundEnabled);
                      handleNavigate('hub');
                    }}
                    onCompleteRun={handleCompleteRun}
                    onCompleteLockIn={handleCompleteLockIn}
                    onPlayTap={() => sfx.tap(state.soundEnabled)}
                    onWinSfx={() => sfx.finishWin(state.soundEnabled)}
                    onAlertSfx={() => sfx.flipLose(state.soundEnabled)}
                  />
                )}

                {state.currentZone === 'hustle' && (
                  <HustleHub
                    key="hustle"
                    mode="hustle"
                    state={state}
                    onBack={() => {
                      sfx.tap(state.soundEnabled);
                      handleNavigate('hub');
                    }}
                    onStartTask={handleStartTask}
                    onBuyRecovery={handleBuyRecovery}
                    onFreeRest={handleFreeRest}
                    onSneakerFlip={handleSneakerFlip}
                    onFlipTickSfx={(i) => sfx.flipTick(state.soundEnabled, i)}
                    onFlipResultSfx={(won) =>
                      won ? sfx.finishWin(state.soundEnabled) : sfx.flipLose(state.soundEnabled)
                    }
                  />
                )}

                {state.currentZone === 'vault' && (
                  <DripVault
                    key="vault"
                    state={state}
                    onBack={() => {
                      sfx.tap(state.soundEnabled);
                      handleNavigate('hub');
                    }}
                    onBuyAndEquip={handleBuyAndEquip}
                    onEquip={handleEquip}
                    onPlayTap={() => sfx.tap(state.soundEnabled)}
                  />
                )}

                {state.currentZone === 'flex' && (
                  <FlexCard
                    key="flex"
                    state={state}
                    rank={rank}
                    onBack={() => {
                      sfx.tap(state.soundEnabled);
                      handleNavigate('hub');
                    }}
                    onEditAvatar={() => {
                      sfx.tap(state.soundEnabled);
                      setEditingAvatar(true);
                    }}
                    onResetGame={handleResetGame}
                    onPlayTap={() => sfx.tap(state.soundEnabled)}
                  />
                )}
              </AnimatePresence>
            </main>

            {/* Floating Bottom Navigation Dock */}
            <nav className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 px-2 max-w-md w-[calc(100%-24px)]">
              <div className="glass-strong rounded-full p-1.5 flex items-center justify-between gap-1 shadow-2xl">
                {DOCK_ITEMS.map((item) => {
                  const active = state.currentZone === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        sfx.tap(state.soundEnabled);
                        handleNavigate(item.id);
                      }}
                      className="relative flex-1 py-2 rounded-full flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors"
                      style={{ color: active ? 'var(--accent-ink)' : 'var(--text-muted)' }}
                    >
                      {active && (
                        <motion.span
                          layoutId="bottom-dock-active"
                          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                          className="absolute inset-0 rounded-full"
                          style={{
                            background: 'var(--accent)',
                            boxShadow: 'var(--accent-glow)',
                          }}
                        />
                      )}
                      <span className="relative z-10">{item.icon}</span>
                      <span className="relative z-10 leading-none">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>
        )}
      </AnimatePresence>

      {/* Playable 10s Reflex Mini-Game Overlay */}
      <AnimatePresence>
        {activeMiniGame && (
          <ReflexMiniGame
            task={activeMiniGame.task}
            avatar={state.avatar}
            theme={state.theme}
            payoutBoost={boosts.payoutBoost}
            actualEnergyCost={activeMiniGame.cost}
            walletRef={walletRef}
            onFinish={handleMiniGameFinish}
            onClose={() => setActiveMiniGame(null)}
            onHitSfx={(combo, perfect) => sfx.hit(state.soundEnabled, combo, perfect)}
            onMissSfx={() => sfx.miss(state.soundEnabled)}
            onWinSfx={() => sfx.finishWin(state.soundEnabled)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
