import { CONFIG } from '../game/config';
import type { FeelProfile } from '../content/blocksets';

export class TimeScaleSystem {
  private currentScale = 1.0;
  private slowmoRemaining = 0;
  private freezeRemaining = 0;
  private hitStopMul = 1.0;
  private slowmoMul = 1.0;
  private baseDuration: number = CONFIG.slowmoDuration;

  setFeelProfile(feel: FeelProfile): void {
    this.hitStopMul = feel.hitStopMul;
    this.slowmoMul = feel.slowmoMul;
  }

  triggerSlowmo(): void {
    this.freezeRemaining = CONFIG.hitStopDuration * this.hitStopMul;
    this.baseDuration = CONFIG.slowmoDuration * this.slowmoMul;
    this.currentScale = 0;
  }

  getDt(rawDt: number): number { return rawDt * this.currentScale; }

  update(rawDt: number): void {
    if (this.freezeRemaining > 0) {
      this.freezeRemaining -= rawDt;
      if (this.freezeRemaining <= 0) { this.freezeRemaining = 0; this.currentScale = CONFIG.slowmoScale; this.slowmoRemaining = this.baseDuration; }
      else { this.currentScale = 0; }
      return;
    }
    if (this.slowmoRemaining > 0) {
      this.slowmoRemaining -= rawDt;
      if (this.slowmoRemaining <= 0) { this.slowmoRemaining = 0; this.currentScale = 1.0; }
      else { const t = 1 - this.slowmoRemaining / this.baseDuration; this.currentScale = CONFIG.slowmoScale + (1.0 - CONFIG.slowmoScale) * t * t; }
    }
  }
}
