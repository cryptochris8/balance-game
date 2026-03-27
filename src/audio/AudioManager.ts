import { Store, PlacementQuality } from '../game/state';

export class AudioManager {
  private store: Store;
  private ctx: AudioContext | null = null;
  private unlocked = false;

  constructor(store: Store) { this.store = store; }

  unlock(): void {
    if (this.unlocked) return;
    try { this.ctx = new AudioContext(); this.unlocked = true; } catch {}
  }

  private playTone(freq: number, dur: number, vol = 0.12, type: OscillatorType = 'sine'): void {
    if (!this.ctx || this.store.state.muted) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type; osc.frequency.value = freq;
      gain.gain.value = vol;
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      osc.connect(gain); gain.connect(this.ctx.destination);
      osc.start(); osc.stop(this.ctx.currentTime + dur);
    } catch {}
  }

  playPlacement(quality: PlacementQuality): void {
    switch (quality) {
      case 'perfect':
        this.playTone(800, 0.1, 0.12, 'triangle');
        setTimeout(() => this.playTone(1200, 0.08, 0.1, 'triangle'), 50);
        this.playCoin();
        break;
      case 'great':
        this.playTone(700, 0.1, 0.1, 'triangle');
        this.playCoin();
        break;
      case 'good':
        this.playTone(500, 0.1, 0.08, 'triangle');
        break;
      case 'off-center':
        this.playTone(350, 0.12, 0.08, 'sawtooth');
        break;
      case 'dangerous':
        this.playTone(200, 0.15, 0.1, 'sawtooth');
        this.playTone(180, 0.12, 0.06, 'square');
        break;
    }
  }

  playCollapse(): void {
    this.playTone(150, 0.3, 0.12, 'sawtooth');
    setTimeout(() => this.playTone(100, 0.25, 0.1, 'square'), 100);
    setTimeout(() => this.playTone(80, 0.2, 0.08, 'sawtooth'), 200);
  }

  playCoin(): void {
    this.playTone(1800 + Math.random() * 400, 0.08, 0.07, 'sine');
    setTimeout(() => this.playTone(2200, 0.06, 0.05, 'sine'), 30);
  }

  playCombo(): void {
    this.playTone(900, 0.1, 0.08, 'triangle');
    setTimeout(() => this.playTone(1400, 0.08, 0.07, 'triangle'), 50);
  }

  playUIButton(): void { this.playTone(1100, 0.05, 0.05, 'sine'); }

  playJackpotSound(): void {
    this.playTone(700, 0.15, 0.1, 'triangle');
    setTimeout(() => this.playTone(1100, 0.12, 0.08, 'triangle'), 80);
    setTimeout(() => this.playTone(1500, 0.1, 0.08, 'triangle'), 160);
  }

  playDailyReward(): void {
    this.playTone(600, 0.12, 0.08, 'sine');
    setTimeout(() => this.playTone(900, 0.1, 0.07, 'sine'), 100);
    setTimeout(() => this.playTone(1200, 0.08, 0.06, 'sine'), 200);
  }

  playBoostActivate(): void {
    this.playTone(500, 0.15, 0.08, 'triangle');
    setTimeout(() => this.playTone(1000, 0.1, 0.08, 'triangle'), 100);
  }
}
