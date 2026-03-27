import { Store } from '../game/state';

const SAVE_KEY = 'stack-balance-save';

interface SaveData {
  coins: number; bestHeight: number;
  unlockedBlockSets: string[]; selectedBlockSet: string;
  unlockedThemes: string[]; selectedTheme: string;
  muted: boolean; totalDrops: number; totalPerfectDrops: number;
  starterPackPurchased: boolean; starterPackBoostExpiresAt: number;
  sessionCount: number; stabilityLevel: number; precisionLevel: number;
  multiplierLevel: number; dailyStreak: number; jackpotBoostExpiresAt: number;
}

export class SaveSystem {
  private store: Store;
  private unsubscribe: (() => void) | null = null;
  constructor(store: Store) { this.store = store; }

  load(): void {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const d: Partial<SaveData> = JSON.parse(raw);
      const u: Partial<SaveData> = {};
      if (typeof d.coins === 'number') u.coins = d.coins;
      if (typeof d.bestHeight === 'number') u.bestHeight = d.bestHeight;
      if (Array.isArray(d.unlockedBlockSets)) u.unlockedBlockSets = d.unlockedBlockSets;
      if (typeof d.selectedBlockSet === 'string') u.selectedBlockSet = d.selectedBlockSet;
      if (Array.isArray(d.unlockedThemes)) u.unlockedThemes = d.unlockedThemes;
      if (typeof d.selectedTheme === 'string') u.selectedTheme = d.selectedTheme;
      if (typeof d.muted === 'boolean') u.muted = d.muted;
      if (typeof d.totalDrops === 'number') u.totalDrops = d.totalDrops;
      if (typeof d.totalPerfectDrops === 'number') u.totalPerfectDrops = d.totalPerfectDrops;
      if (typeof d.starterPackPurchased === 'boolean') u.starterPackPurchased = d.starterPackPurchased;
      if (typeof d.starterPackBoostExpiresAt === 'number') u.starterPackBoostExpiresAt = d.starterPackBoostExpiresAt;
      if (typeof d.sessionCount === 'number') u.sessionCount = d.sessionCount;
      if (typeof d.stabilityLevel === 'number') u.stabilityLevel = d.stabilityLevel;
      if (typeof d.precisionLevel === 'number') u.precisionLevel = d.precisionLevel;
      if (typeof d.multiplierLevel === 'number') u.multiplierLevel = d.multiplierLevel;
      if (typeof d.dailyStreak === 'number') u.dailyStreak = d.dailyStreak;
      if (typeof d.jackpotBoostExpiresAt === 'number') u.jackpotBoostExpiresAt = d.jackpotBoostExpiresAt;
      if (Object.keys(u).length > 0) this.store.update(u);
    } catch {}
  }

  save(): void {
    try {
      const s = this.store.state;
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        coins: s.coins, bestHeight: s.bestHeight,
        unlockedBlockSets: s.unlockedBlockSets, selectedBlockSet: s.selectedBlockSet,
        unlockedThemes: s.unlockedThemes, selectedTheme: s.selectedTheme,
        muted: s.muted, totalDrops: s.totalDrops, totalPerfectDrops: s.totalPerfectDrops,
        starterPackPurchased: s.starterPackPurchased, starterPackBoostExpiresAt: s.starterPackBoostExpiresAt,
        sessionCount: s.sessionCount, stabilityLevel: s.stabilityLevel, precisionLevel: s.precisionLevel,
        multiplierLevel: s.multiplierLevel, dailyStreak: s.dailyStreak, jackpotBoostExpiresAt: s.jackpotBoostExpiresAt,
      }));
    } catch {}
  }

  autoSave(): void {
    if (this.unsubscribe) return;
    this.unsubscribe = this.store.subscribe(() => this.save());
  }
}
