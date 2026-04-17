export interface FeaturedEvent { id: string; name: string; blockSet: string; rewardBonus: number; description: string; }

const EVENTS: FeaturedEvent[] = [
  { id: 'wood-day', name: 'Wooden Tower Day', blockSet: 'wood', rewardBonus: 0.25, description: 'Wooden Crates +25% coins' },
  { id: 'stone-day', name: 'Stone Stack', blockSet: 'stone', rewardBonus: 0.25, description: 'Stone Bricks +25% coins' },
  { id: 'gift-party', name: 'Gift Party', blockSet: 'gift', rewardBonus: 0.25, description: 'Gift Boxes +25% coins' },
  { id: 'jackpot-tower', name: 'Jackpot Tower', blockSet: '', rewardBonus: 0, description: 'Double jackpot chance today' },
];

export class EventSystem {
  private currentEvent: FeaturedEvent;
  constructor() {
    const now = new Date();
    const day = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
    this.currentEvent = EVENTS[day % EVENTS.length];
  }
  getCurrentEvent(): FeaturedEvent { return this.currentEvent; }
  getRewardBonus(blockSet: string): number { return this.currentEvent.blockSet === blockSet ? this.currentEvent.rewardBonus : 0; }
  isJackpotBoosted(): boolean { return this.currentEvent.id === 'jackpot-tower'; }
}
