export type BlockSetId = string;
export type PlacementQuality = 'perfect' | 'great' | 'good' | 'off-center' | 'dangerous';

export interface BlockSetDef {
  id: string;
  name: string;
  color: number;
  cost: number;
}

export interface ThemeDef {
  id: string;
  name: string;
  bgColor: number;
  platformColor: number;
  cost: number;
}

export interface GameState {
  coins: number;
  combo: number;
  streak: number;
  bestHeight: number;
  currentHeight: number;
  isDropping: boolean;
  canDrop: boolean;
  gameOver: boolean;
  unlockedBlockSets: string[];
  selectedBlockSet: string;
  unlockedThemes: string[];
  selectedTheme: string;
  muted: boolean;
  shopOpen: boolean;
  totalDrops: number;
  totalPerfectDrops: number;
  // Ad boost
  adBoostActive: boolean;
  adBoostRemainingMs: number;
  adBoostCooldownMs: number;
  // Monetization
  starterPackPurchased: boolean;
  starterPackBoostExpiresAt: number;
  sessionCount: number;
  jackpotActive: boolean;
  jackpotMultiplier: number;
  // Upgrades
  stabilityLevel: number;
  precisionLevel: number;
  multiplierLevel: number;
  // Retention
  dailyStreak: number;
  jackpotBoostExpiresAt: number;
  // IAP
  adsRemoved: boolean;
}

export function createInitialState(): GameState {
  return {
    coins: 500,
    combo: 1,
    streak: 0,
    bestHeight: 0,
    currentHeight: 0,
    isDropping: false,
    canDrop: true,
    gameOver: false,
    unlockedBlockSets: ['classic'],
    selectedBlockSet: 'classic',
    unlockedThemes: ['default'],
    selectedTheme: 'default',
    muted: false,
    shopOpen: false,
    totalDrops: 0,
    totalPerfectDrops: 0,
    adBoostActive: false,
    adBoostRemainingMs: 0,
    adBoostCooldownMs: 0,
    starterPackPurchased: false,
    starterPackBoostExpiresAt: 0,
    sessionCount: 0,
    jackpotActive: false,
    jackpotMultiplier: 1,
    stabilityLevel: 0,
    precisionLevel: 0,
    multiplierLevel: 0,
    dailyStreak: 0,
    jackpotBoostExpiresAt: 0,
    adsRemoved: false,
  };
}

type Listener = () => void;

export class Store {
  state: GameState;
  private listeners: Set<Listener> = new Set();
  private isNotifying = false;

  constructor(initial: GameState) { this.state = initial; }

  update(partial: Partial<GameState>) {
    Object.assign(this.state, partial);
    if (this.isNotifying) return;
    this.notify();
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private notify() {
    this.isNotifying = true;
    this.listeners.forEach(fn => fn());
    this.isNotifying = false;
  }
}
