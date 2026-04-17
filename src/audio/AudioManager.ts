import { Store, PlacementQuality } from '../game/state';
import type { AudioProfile } from '../content/blocksets';

const AUDIO_FILES: Record<string, string> = {
  coin: '/audio/coin.mp3',
  combo: '/audio/combo.mp3',
  jackpot: '/audio/jackpot.mp3',
  dailyReward: '/audio/daily-reward.mp3',
  uiButton: '/audio/ui-button.mp3',
  boostActivate: '/audio/boost-activate.mp3',
  placePerfect: '/audio/place-perfect.mp3',
  placeGreat: '/audio/place-great.mp3',
  placeGood: '/audio/place-good.mp3',
  placeOffcenter: '/audio/place-offcenter.mp3',
  collapse: '/audio/collapse.mp3',
};

// Default quality → sound key mapping
const QUALITY_MAP: Record<PlacementQuality, string> = {
  perfect: 'placePerfect',
  great: 'placeGreat',
  good: 'placeGood',
  'off-center': 'placeOffcenter',
  dangerous: 'placeOffcenter',
};

// Per-profile pitch multiplier to differentiate themes audibly
const PROFILE_PITCH: Record<AudioProfile, number> = {
  neutral: 1.0,
  wood: 0.85,
  festive: 1.1,
  stone: 0.7,
  ice: 1.25,
  digital: 1.15,
  glass: 1.3,
  goofy: 0.6,
};

// Per-profile volume accent
const PROFILE_VOLUME: Record<AudioProfile, number> = {
  neutral: 1.0,
  wood: 1.0,
  festive: 0.9,
  stone: 1.1,
  ice: 0.85,
  digital: 0.9,
  glass: 0.8,
  goofy: 1.1,
};

export class AudioManager {
  private store: Store;
  private ctx: AudioContext | null = null;
  private unlocked = false;
  private buffers: Map<string, AudioBuffer> = new Map();
  private loading: Set<string> = new Set();
  private audioProfile: AudioProfile = 'neutral';

  constructor(store: Store) { this.store = store; }

  setAudioProfile(profile: AudioProfile): void { this.audioProfile = profile; }

  unlock(): void {
    if (this.unlocked) return;
    try { this.ctx = new AudioContext(); this.unlocked = true; this.preloadAll(); } catch {}
  }

  private async preloadAll(): Promise<void> {
    for (const [key, url] of Object.entries(AUDIO_FILES)) this.loadSound(key, url);
  }

  private async loadSound(key: string, url: string): Promise<void> {
    if (this.buffers.has(key) || this.loading.has(key) || !this.ctx) return;
    this.loading.add(key);
    try { const r = await fetch(url); const ab = await r.arrayBuffer(); this.buffers.set(key, await this.ctx.decodeAudioData(ab)); } catch {}
    this.loading.delete(key);
  }

  private play(key: string, vol = 0.5, pitchOverride?: number): void {
    if (!this.ctx || this.store.state.muted) return;
    const buf = this.buffers.get(key);
    if (buf) {
      try {
        const s = this.ctx.createBufferSource();
        s.buffer = buf;
        s.playbackRate.value = pitchOverride ?? 1.0;
        const g = this.ctx.createGain();
        g.gain.value = vol;
        s.connect(g);
        g.connect(this.ctx.destination);
        s.start();
      } catch {}
    } else { this.fallback(key); }
  }

  private fallback(key: string): void {
    if (!this.ctx) return;
    const tones: Record<string, [number, number]> = {
      coin: [1800, 0.08], combo: [900, 0.1], jackpot: [700, 0.15], dailyReward: [600, 0.12],
      uiButton: [1100, 0.05], boostActivate: [500, 0.12], placePerfect: [800, 0.1],
      placeGreat: [700, 0.1], placeGood: [500, 0.1], placeOffcenter: [350, 0.12], collapse: [150, 0.3],
    };
    const t = tones[key]; if (!t) return;
    try { const o = this.ctx.createOscillator(); const g = this.ctx.createGain(); o.type = 'triangle'; o.frequency.value = t[0]; g.gain.value = 0.1; g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + t[1]); o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(this.ctx.currentTime + t[1]); } catch {}
  }

  playPlacement(quality: PlacementQuality): void {
    const pitch = PROFILE_PITCH[this.audioProfile];
    const volMul = PROFILE_VOLUME[this.audioProfile];
    const baseVol = quality === 'perfect' ? 0.6 : 0.5;
    this.play(QUALITY_MAP[quality], baseVol * volMul, pitch);
    if (quality === 'perfect' || quality === 'great') setTimeout(() => this.playCoin(), 40);
  }

  playCollapse(): void {
    const pitch = PROFILE_PITCH[this.audioProfile];
    const volMul = PROFILE_VOLUME[this.audioProfile];
    this.play('collapse', 0.6 * volMul, pitch * 0.9);
  }

  playCoin(): void { this.play('coin', 0.4); }
  playCombo(): void { this.play('combo', 0.5); }
  playUIButton(): void { this.play('uiButton', 0.3); }
  playJackpotSound(): void { this.play('jackpot', 0.6); }
  playDailyReward(): void { this.play('dailyReward', 0.5); }
  playBoostActivate(): void { this.play('boostActivate', 0.5); }
}
