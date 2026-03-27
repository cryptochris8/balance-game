import { CONFIG } from '../game/config';
const KEY = 'stack-balance-login';

interface LoginState { lastClaimTimestamp: number; currentDayIndex: number; totalDaysClaimed: number; consecutiveStreak: number; jackpotBoostExpiresAt: number; }
export interface DayReward { amount: number; claimed: boolean; claimable: boolean; locked: boolean; dayIndex: number; }

export class LoginRewardSystem {
  private state: LoginState;
  constructor() {
    try { const r = localStorage.getItem(KEY); this.state = r ? JSON.parse(r) : this.defaults(); } catch { this.state = this.defaults(); }
    this.checkReset();
  }
  private defaults(): LoginState { return { lastClaimTimestamp: 0, currentDayIndex: 0, totalDaysClaimed: 0, consecutiveStreak: 0, jackpotBoostExpiresAt: 0 }; }
  private save() { localStorage.setItem(KEY, JSON.stringify(this.state)); }
  private checkReset() { if (this.state.lastClaimTimestamp > 0 && Date.now() - this.state.lastClaimTimestamp > 48 * 3600000) { this.state.consecutiveStreak = 0; this.state.currentDayIndex = 0; this.save(); } }

  canClaim(): boolean { return this.state.lastClaimTimestamp === 0 || Date.now() - this.state.lastClaimTimestamp >= CONFIG.loginRewardCooldownMs; }

  claim(): { coins: number; dayIndex: number; isDay7: boolean; streak: number } {
    const idx = this.state.currentDayIndex;
    const coins = CONFIG.loginRewards[idx];
    this.state.lastClaimTimestamp = Date.now(); this.state.totalDaysClaimed++; this.state.consecutiveStreak++;
    this.state.currentDayIndex = (idx + 1) % CONFIG.loginRewards.length;
    const isDay7 = idx === 6;
    if (isDay7) this.state.jackpotBoostExpiresAt = Date.now() + 3600000;
    this.save();
    return { coins, dayIndex: idx, isDay7, streak: this.state.consecutiveStreak };
  }

  getDayRewards(): DayReward[] {
    const can = this.canClaim();
    return CONFIG.loginRewards.map((amount, i) => ({ amount, claimed: i < this.state.currentDayIndex, claimable: i === this.state.currentDayIndex && can, locked: i > this.state.currentDayIndex, dayIndex: i }));
  }

  getStreak(): number { return this.state.consecutiveStreak; }
  getJackpotBoostExpiresAt(): number { return this.state.jackpotBoostExpiresAt; }
}
