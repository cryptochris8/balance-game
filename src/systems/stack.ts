import { Store, PlacementQuality } from '../game/state';
import { CONFIG } from '../game/config';
import { StackBlockManager } from '../render/objects/stackBlock';
import { ParticleSystem } from './particles';
import { AudioManager } from '../audio/AudioManager';
import * as THREE from 'three';

export class StackSystem {
  private store: Store;
  private blocks: StackBlockManager;
  private particles: ParticleSystem;
  private audio: AudioManager;

  constructor(store: Store, blocks: StackBlockManager, particles: ParticleSystem, audio: AudioManager) {
    this.store = store;
    this.blocks = blocks;
    this.particles = particles;
    this.audio = audio;
  }

  drop(): { quality: PlacementQuality; coins: number } | null {
    const { canDrop, isDropping, shopOpen, gameOver } = this.store.state;
    if (!canDrop || isDropping || shopOpen || gameOver) return null;

    this.store.update({ isDropping: true, canDrop: false });

    // Apply stability upgrade before drop
    const stabilityLevel = this.store.state.stabilityLevel;
    const stabilityMul = 1 + stabilityLevel * CONFIG.upgradeStabilityBonus;
    this.blocks.setStabilityMul(stabilityMul);

    const result = this.blocks.dropPreview();
    if (!result) {
      this.store.update({ isDropping: false, canDrop: true });
      return null;
    }

    const quality = this.getQuality(result.offsetX);
    const position = new THREE.Vector3(0, this.blocks.getTopY(), 0);

    // Good placements actively stabilize the tower
    if (quality === 'perfect') {
      this.blocks.applyStabilize(CONFIG.perfectStabilizeAmount);
      this.particles.emitCoinBurst(position);
    } else if (quality === 'great') {
      this.blocks.applyStabilize(CONFIG.greatStabilizeAmount);
    }

    // Particles based on quality
    this.particles.emitPlacement(position, quality);

    // Audio
    this.audio.playPlacement(quality);

    // Calculate reward with quality multipliers
    const coins = this.calculateReward(quality);

    // Update state
    const newHeight = this.blocks.getStackHeight();
    const newStreak = quality === 'dangerous' ? 0 : this.store.state.streak + 1;
    const newCombo = 1 + Math.floor(newStreak / CONFIG.comboStep) * CONFIG.comboMultiplierIncrement;

    this.store.update({
      currentHeight: newHeight,
      bestHeight: Math.max(this.store.state.bestHeight, newHeight),
      coins: this.store.state.coins + coins,
      streak: newStreak,
      combo: Math.round(newCombo * 100) / 100,
      totalDrops: this.store.state.totalDrops + 1,
      totalPerfectDrops: this.store.state.totalPerfectDrops + (quality === 'perfect' ? 1 : 0),
      isDropping: false,
    });

    // Height milestone bonus
    if (newHeight > 0 && newHeight % CONFIG.heightMilestoneInterval === 0) {
      this.store.update({ coins: this.store.state.coins + CONFIG.heightMilestoneBonus });
    }

    // Jackpot check
    const jackpotBoosted = this.store.state.jackpotBoostExpiresAt > Date.now();
    const effectiveChance = jackpotBoosted ? CONFIG.jackpotChance * 2 : CONFIG.jackpotChance;
    if (Math.random() < effectiveChance) {
      const mul = CONFIG.jackpotMultiplierMin + Math.floor(Math.random() * (CONFIG.jackpotMultiplierMax - CONFIG.jackpotMultiplierMin + 1));
      this.store.update({
        coins: this.store.state.coins + coins * (mul - 1),
        jackpotActive: true,
        jackpotMultiplier: mul,
      });
    }

    return { quality, coins };
  }

  checkCollapse(): boolean {
    if (this.blocks.isCollapsed()) {
      this.store.update({ gameOver: true, canDrop: false });
      this.blocks.collapseAll();
      this.audio.playCollapse();
      return true;
    }
    return false;
  }

  isInDanger(): boolean {
    return this.blocks.isInDanger();
  }

  spawnNext(): void {
    this.blocks.createPreview();
    this.store.update({ canDrop: true });
  }

  restart(): void {
    this.blocks.reset();
    this.store.update({
      currentHeight: 0,
      streak: 0,
      combo: 1,
      gameOver: false,
      canDrop: true,
      isDropping: false,
    });
    this.blocks.createPreview();
  }

  private getQuality(offset: number): PlacementQuality {
    if (offset <= CONFIG.perfectThreshold) return 'perfect';
    if (offset <= CONFIG.greatThreshold) return 'great';
    if (offset <= CONFIG.goodThreshold) return 'good';
    if (offset <= CONFIG.offCenterThreshold) return 'off-center';
    return 'dangerous';
  }

  private calculateReward(quality: PlacementQuality): number {
    let earned: number = CONFIG.baseCoins;
    const randomMul = 1 + (Math.random() - 0.5) * 2 * CONFIG.coinRandomRange;
    earned = Math.round(earned * randomMul);

    // Quality multiplier — perfect earns 1.5x, dangerous earns 0.6x
    const qualityMul = CONFIG.qualityRewardMultipliers[quality] ?? 1;
    earned = Math.round(earned * qualityMul);

    if (quality === 'perfect') earned += CONFIG.perfectPlacementBonus;

    const combo = this.store.state.combo;
    for (const cb of CONFIG.comboBonuses) {
      if (combo >= cb.threshold) earned = Math.round(earned * (1 + cb.bonus));
    }

    if (this.store.state.streak > 0) earned = Math.round(earned * (1 + CONFIG.streakBonus));

    if (this.store.state.stabilityLevel > 0) {
      earned = Math.round(earned * (1 + this.store.state.stabilityLevel * CONFIG.upgradeStabilityBonus));
    }

    if (this.store.state.adBoostActive) earned *= 2;

    return earned;
  }
}
