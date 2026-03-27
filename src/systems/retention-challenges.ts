import type { ChallengeType } from './session-goals';

export interface ChallengeProgress {
  id: string; type: ChallengeType | 'ad_boost_use_count' | 'upgrade_purchase_count';
  target: number; current: number; reward: number; label: string;
  difficulty: 'easy' | 'medium' | 'hard'; completed: boolean; claimed: boolean;
}

const SAVE_KEY = 'stack-balance-daily-challenges';
const POOL = {
  easy: [
    { type: 'drop_count', target: 20, reward: 500, label: 'Place 20 blocks' },
    { type: 'coin_earn_total', target: 800, reward: 400, label: 'Earn 800 coins' },
    { type: 'ad_boost_use_count', target: 1, reward: 300, label: 'Use 2X boost once' },
  ],
  medium: [
    { type: 'perfect_drop_count', target: 5, reward: 750, label: 'Get 5 perfect stacks' },
    { type: 'coin_earn_total', target: 2000, reward: 1000, label: 'Earn 2,000 coins' },
    { type: 'height_reach', target: 15, reward: 800, label: 'Reach height 15' },
  ],
  hard: [
    { type: 'jackpot_trigger_count', target: 1, reward: 1000, label: 'Trigger a jackpot' },
    { type: 'upgrade_purchase_count', target: 1, reward: 750, label: 'Buy an upgrade' },
    { type: 'coin_earn_total', target: 4000, reward: 1500, label: 'Earn 4,000 coins' },
  ],
} as Record<string, { type: string; target: number; reward: number; label: string }[]>;

interface Totals { drops: number; coins: number; perfects: number; jackpots: number; adWatches: number; upgrades: number; maxHeight: number; }

export class RetentionChallengeSystem {
  private challenges: ChallengeProgress[] = [];
  private totals: Totals = { drops: 0, coins: 0, perfects: 0, jackpots: 0, adWatches: 0, upgrades: 0, maxHeight: 0 };
  private date: string;

  constructor() {
    this.date = new Date().toISOString().slice(0, 10);
    try {
      const r = localStorage.getItem(SAVE_KEY);
      if (r) { const d = JSON.parse(r); if (d.date === this.date) { this.challenges = d.challenges; this.totals = d.totals; return; } }
    } catch {}
    this.generate();
  }

  private generate() {
    this.totals = { drops: 0, coins: 0, perfects: 0, jackpots: 0, adWatches: 0, upgrades: 0, maxHeight: 0 };
    this.challenges = (['easy', 'medium', 'hard'] as const).map(diff => {
      const pool = POOL[diff]; const p = pool[Math.floor(Math.random() * pool.length)];
      return { id: `daily-${diff}`, type: p.type as ChallengeProgress['type'], target: p.target, current: 0, reward: p.reward, label: p.label, difficulty: diff, completed: false, claimed: false };
    });
    this.save();
  }

  private save() { localStorage.setItem(SAVE_KEY, JSON.stringify({ date: this.date, challenges: this.challenges, totals: this.totals })); }

  private check(): ChallengeProgress[] {
    const done: ChallengeProgress[] = [];
    for (const c of this.challenges) {
      if (c.completed) continue;
      switch (c.type) {
        case 'drop_count': c.current = this.totals.drops; break;
        case 'coin_earn_total': c.current = this.totals.coins; break;
        case 'perfect_drop_count': c.current = this.totals.perfects; break;
        case 'jackpot_trigger_count': c.current = this.totals.jackpots; break;
        case 'ad_boost_use_count': c.current = this.totals.adWatches; break;
        case 'upgrade_purchase_count': c.current = this.totals.upgrades; break;
        case 'height_reach': c.current = this.totals.maxHeight; break;
      }
      if (c.current >= c.target) { c.completed = true; done.push(c); }
    }
    if (done.length > 0) this.save();
    return done;
  }

  getChallenges(): ChallengeProgress[] { return this.challenges; }

  recordDrop(coins: number, height: number, isPerfect: boolean, isJackpot: boolean): ChallengeProgress[] {
    this.totals.drops++; this.totals.coins += coins; if (isPerfect) this.totals.perfects++; if (isJackpot) this.totals.jackpots++; this.totals.maxHeight = Math.max(this.totals.maxHeight, height);
    this.save(); return this.check();
  }

  recordAdWatch(): ChallengeProgress[] { this.totals.adWatches++; this.save(); return this.check(); }
  recordUpgrade(): ChallengeProgress[] { this.totals.upgrades++; this.save(); return this.check(); }
  claimReward(id: string): number { const c = this.challenges.find(x => x.id === id); if (!c || !c.completed || c.claimed) return 0; c.claimed = true; this.save(); return c.reward; }
}
