export type ChallengeType = 'drop_count' | 'perfect_drop_count' | 'coin_earn_total' | 'height_reach' | 'jackpot_trigger_count';

export interface GoalProgress {
  id: string; type: ChallengeType; target: number; current: number; reward: number; label: string; completed: boolean; claimed: boolean;
}

const POOL = [
  { type: 'drop_count' as ChallengeType, target: 10, reward: 150, label: 'Place 10 blocks' },
  { type: 'drop_count' as ChallengeType, target: 20, reward: 300, label: 'Place 20 blocks' },
  { type: 'perfect_drop_count' as ChallengeType, target: 3, reward: 250, label: 'Get 3 perfect stacks' },
  { type: 'perfect_drop_count' as ChallengeType, target: 5, reward: 500, label: 'Get 5 perfect stacks' },
  { type: 'coin_earn_total' as ChallengeType, target: 500, reward: 250, label: 'Earn 500 coins' },
  { type: 'height_reach' as ChallengeType, target: 10, reward: 300, label: 'Reach height 10' },
  { type: 'height_reach' as ChallengeType, target: 15, reward: 500, label: 'Reach height 15' },
  { type: 'jackpot_trigger_count' as ChallengeType, target: 1, reward: 500, label: 'Trigger a jackpot' },
];

export class SessionGoalSystem {
  private goals: GoalProgress[] = [];
  private drops = 0; private coins = 0; private perfects = 0; private jackpots = 0; private maxHeight = 0;

  constructor() { this.pick(); }
  private pick() {
    const shuffled = [...POOL].sort(() => Math.random() - 0.5);
    this.goals = shuffled.slice(0, 3).map((g, i) => ({ ...g, id: `goal-${i}`, current: 0, completed: false, claimed: false }));
  }

  getGoals(): GoalProgress[] { return this.goals; }

  recordDrop(coins: number, height: number, isPerfect: boolean, isJackpot: boolean): GoalProgress[] {
    this.drops++; this.coins += coins; if (isPerfect) this.perfects++; if (isJackpot) this.jackpots++; this.maxHeight = Math.max(this.maxHeight, height);
    const done: GoalProgress[] = [];
    for (const g of this.goals) {
      if (g.completed) continue;
      switch (g.type) {
        case 'drop_count': g.current = this.drops; break;
        case 'coin_earn_total': g.current = this.coins; break;
        case 'perfect_drop_count': g.current = this.perfects; break;
        case 'jackpot_trigger_count': g.current = this.jackpots; break;
        case 'height_reach': g.current = this.maxHeight; break;
      }
      if (g.current >= g.target) { g.completed = true; done.push(g); }
    }
    return done;
  }

  claimReward(id: string): number {
    const g = this.goals.find(x => x.id === id);
    if (!g || !g.completed || g.claimed) return 0;
    g.claimed = true; return g.reward;
  }
}
