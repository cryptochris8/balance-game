import { Store } from '../game/state';
import { CONFIG } from '../game/config';

export class AdManager {
  private store: Store;
  private sessionCoins = 0;
  private dropsSinceAd = 0;
  private lastInterstitial = 0;

  constructor(store: Store) { this.store = store; }
  async init(): Promise<void> {}
  trackCoinsEarned(c: number) { this.sessionCoins += c; }
  getSessionCoinsEarned(): number { return this.sessionCoins; }
  onDrop() { this.dropsSinceAd++; }

  shouldShowInterstitial(): boolean {
    if (this.store.state.adsRemoved) return false;
    if (Date.now() - this.lastInterstitial < 60000) return false;
    return this.dropsSinceAd >= 10;
  }

  async showInterstitial(): Promise<void> { this.lastInterstitial = Date.now(); this.dropsSinceAd = 0; }

  canShowRewarded(_p: string): boolean { return true; }

  async showRewarded(placement: string): Promise<boolean> {
    if (placement === 'boost_2x_main') {
      this.store.update({ adBoostActive: true, adBoostRemainingMs: CONFIG.adRewardDuration * 1000 });
    }
    return true;
  }

  update(rawDt: number): void {
    if (this.store.state.adBoostActive) {
      const r = this.store.state.adBoostRemainingMs - rawDt * 1000;
      if (r <= 0) this.store.update({ adBoostActive: false, adBoostRemainingMs: 0 });
      else this.store.update({ adBoostRemainingMs: r });
    }
  }
}
