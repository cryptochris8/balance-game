import * as THREE from 'three';
import { CONFIG } from './config';
import { Store, createInitialState } from './state';
import { createRenderer } from '../render/renderer';
import { createScene } from '../render/scene';
import { createCamera } from '../render/camera';
import { setupLighting, SceneLights } from '../render/lighting';
import { StackBlockManager } from '../render/objects/stackBlock';
import { InputSystem } from '../systems/input';
import { StackSystem } from '../systems/stack';
import { ParticleSystem } from '../systems/particles';
import { AudioManager } from '../audio/AudioManager';
import { SaveSystem } from '../systems/save';
import { HapticsSystem } from '../systems/haptics';
import { AdManager } from '../ads/AdManager';
import { TimeScaleSystem } from '../systems/timescale';
import { LoginRewardSystem } from '../systems/login-reward';
import { SessionGoalSystem } from '../systems/session-goals';
import { RetentionChallengeSystem } from '../systems/retention-challenges';
import { EventSystem } from '../systems/events';
import { GameAnalytics } from '../systems/analytics';
import { initNative } from '../systems/native';
import { HUD } from '../ui/hud';
import { Overlays } from '../ui/overlays';
import { Shop } from '../ui/shop';
import { Tutorial } from '../ui/tutorial';
import { LoginRewardUI } from '../ui/login-reward';
import { GoalsPanel } from '../ui/goals-panel';
import { SettingsUI } from '../ui/settings';
import { getBlockSet } from '../content/blocksets';

export class Game {
  private store: Store;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private lights: SceneLights;
  private blockManager: StackBlockManager;
  private particleSystem: ParticleSystem;
  private stackSystem: StackSystem;
  private inputSystem: InputSystem;
  private audioManager: AudioManager;
  private saveSystem: SaveSystem;
  private hapticsSystem: HapticsSystem;
  private adManager: AdManager;
  private timeScaleSystem: TimeScaleSystem;
  private loginRewardSystem: LoginRewardSystem;
  private sessionGoalSystem: SessionGoalSystem;
  private retentionChallengeSystem: RetentionChallengeSystem;
  private eventSystem: EventSystem;
  private analytics: GameAnalytics;
  private hud: HUD;
  private overlays: Overlays;
  private shop: Shop;
  private loginRewardUI: LoginRewardUI;
  private goalsPanel: GoalsPanel;
  private settingsUI: SettingsUI;
  private clock: THREE.Clock;
  private container: HTMLElement;

  private prevCoins = 0;
  private lastCombo = 1;
  private lastStreak = 0;
  private lastBestHeight = 0;
  private streakIdleTimer = 0;
  private readonly streakTimeoutSec = 6;

  constructor(container: HTMLElement) {
    this.container = container;
    this.store = new Store(createInitialState());
    this.clock = new THREE.Clock();

    this.saveSystem = new SaveSystem(this.store);
    this.saveSystem.load();
    this.saveSystem.autoSave();

    this.analytics = new GameAnalytics();
    this.prevCoins = this.store.state.coins;
    this.lastCombo = this.store.state.combo;
    this.lastStreak = this.store.state.streak;
    this.lastBestHeight = this.store.state.bestHeight;

    // Rendering
    this.renderer = createRenderer(container);
    this.scene = createScene();
    this.camera = createCamera(container);
    this.lights = setupLighting(this.scene);

    // 3D
    const blockSet = getBlockSet(this.store.state.selectedBlockSet);
    this.blockManager = new StackBlockManager(this.scene, blockSet);
    this.particleSystem = new ParticleSystem(this.scene);

    // Audio & systems
    this.audioManager = new AudioManager(this.store);
    this.hapticsSystem = new HapticsSystem();
    this.adManager = new AdManager(this.store);
    this.adManager.init().catch(() => {});
    this.timeScaleSystem = new TimeScaleSystem();

    // Retention
    this.loginRewardSystem = new LoginRewardSystem();
    this.store.update({ dailyStreak: this.loginRewardSystem.getStreak(), jackpotBoostExpiresAt: this.loginRewardSystem.getJackpotBoostExpiresAt() });
    this.sessionGoalSystem = new SessionGoalSystem();
    this.retentionChallengeSystem = new RetentionChallengeSystem();
    this.eventSystem = new EventSystem();

    // Core
    this.stackSystem = new StackSystem(this.store, this.blockManager, this.particleSystem, this.audioManager);
    this.inputSystem = new InputSystem(container, { onTap: () => this.onTap() });

    // UI
    this.overlays = new Overlays(container);
    this.shop = new Shop(container, this.store);
    this.hud = new HUD(container, this.store, () => this.toggleShop(), () => this.toggleMute(), () => this.onBoost(), () => this.toggleSettings());
    this.loginRewardUI = new LoginRewardUI(container, this.store, this.loginRewardSystem, this.audioManager);
    this.goalsPanel = new GoalsPanel(container, this.store,
      (id) => { const r = this.sessionGoalSystem.claimReward(id); if (r > 0) { this.store.update({ coins: this.store.state.coins + r }); this.audioManager.playDailyReward(); } this.updateGoals(); },
      (id) => { const r = this.retentionChallengeSystem.claimReward(id); if (r > 0) { this.store.update({ coins: this.store.state.coins + r }); this.audioManager.playDailyReward(); } this.updateGoals(); },
    );
    this.settingsUI = new SettingsUI(container, this.store, this.analytics, (v) => this.hapticsSystem.setEnabled(v));
    this.updateGoals();

    // State reactions
    this.store.subscribe(() => {
      const { coins, combo, streak, bestHeight, jackpotActive, jackpotMultiplier, currentHeight } = this.store.state;

      if (coins > this.prevCoins) {
        this.streakIdleTimer = 0;
        const earned = coins - this.prevCoins;
        this.adManager.trackCoinsEarned(earned);
        this.analytics.recordDrop();
        this.analytics.recordCoins(earned);
        this.analytics.recordStreak(streak);
        this.analytics.recordHeight(currentHeight);
        this.overlays.showCoinPopup(earned);
        this.overlays.screenShake(container, CONFIG.screenShakeIntensity + (combo - 1) * 0.5);
        this.overlays.showImpactFlash();
        this.triggerZoomPunch();

        const isPerfect = this.lastQuality === 'perfect';
        const completedGoals = this.sessionGoalSystem.recordDrop(earned, currentHeight, isPerfect, jackpotActive);
        for (const g of completedGoals) this.goalsPanel.showGoalComplete(g.label);
        const completedCh = this.retentionChallengeSystem.recordDrop(earned, currentHeight, isPerfect, jackpotActive);
        for (const c of completedCh) this.goalsPanel.showGoalComplete(c.label);
        this.updateGoals();
      }
      this.prevCoins = coins;

      if (jackpotActive) {
        this.overlays.showJackpotLabel(jackpotMultiplier);
        this.overlays.showImpactFlash('rgba(255,215,0,0.3)');
        this.overlays.screenShake(container, CONFIG.screenShakeIntensity * 2);
        this.audioManager.playJackpotSound();
        this.particleSystem.emitJackpotBurst(new THREE.Vector3(0, this.blockManager.getTopY(), 0));
        this.store.update({ jackpotActive: false });
      }

      if (combo > this.lastCombo && combo > 1) { this.overlays.showCombo(combo); this.hud.pulseCombo(); this.audioManager.playCombo(); }
      this.lastCombo = combo;

      if (streak > this.lastStreak) {
        this.overlays.showComboLabel(streak);
        if ((CONFIG.confettiComboThresholds as readonly number[]).includes(streak)) { this.particleSystem.emitConfetti(); this.hapticsSystem.notifySuccess(); }
      }
      this.lastStreak = streak;
      this.updateStreakHeat(streak);

      if (bestHeight > this.lastBestHeight && bestHeight > 1) this.overlays.showNewBest();
      this.lastBestHeight = bestHeight;
    });

    // Tutorial
    if (Tutorial.shouldShow()) {
      this.store.update({ canDrop: false });
      new Tutorial(container, () => this.store.update({ canDrop: true }));
    }

    // Audio unlock
    const unlock = () => { this.audioManager.unlock(); container.removeEventListener('pointerdown', unlock); };
    container.addEventListener('pointerdown', unlock);

    window.addEventListener('beforeunload', () => this.analytics.endSession());

    // Start
    this.blockManager.createPreview();
    this.animate();
    initNative();

    if (this.loginRewardSystem.canClaim()) setTimeout(() => this.loginRewardUI.show(), 300);
  }

  private lastQuality = 'good';

  private onTap(): void {
    this.audioManager.unlock();

    if (this.store.state.gameOver) return;

    const result = this.stackSystem.drop();
    if (!result) return;

    this.lastQuality = result.quality;
    this.overlays.showQualityLabel(result.quality);

    if (result.quality === 'perfect') this.hapticsSystem.impact(0.8);
    else if (result.quality === 'dangerous') this.hapticsSystem.notifyError();
    else this.hapticsSystem.impact(0.4);

    this.timeScaleSystem.triggerSlowmo();
    this.adManager.onDrop();

    // Check collapse after a brief delay (let wobble settle)
    setTimeout(() => {
      if (this.stackSystem.checkCollapse()) {
        this.hapticsSystem.notifyError();
        this.overlays.showGameOver(this.store.state.currentHeight, this.store.state.bestHeight, () => {
          this.stackSystem.restart();
        });
        if (this.adManager.shouldShowInterstitial()) this.adManager.showInterstitial();
      } else {
        this.stackSystem.spawnNext();
      }
    }, 400);
  }

  // Camera follows stack height
  private cameraTargetY = CONFIG.cameraPosition[1];

  private updateCamera(dt: number): void {
    const stackTop = this.blockManager.getTopY();
    this.cameraTargetY = CONFIG.cameraPosition[1] + Math.max(0, stackTop - 3);
    this.camera.position.y += (this.cameraTargetY - this.camera.position.y) * CONFIG.cameraFollowSpeed * dt;
    this.camera.lookAt(0, this.camera.position.y - 2, 0);
  }

  private triggerZoomPunch(): void {
    const base = CONFIG.cameraFov;
    const punch = base - CONFIG.zoomPunchFov;
    this.camera.fov = punch;
    this.camera.updateProjectionMatrix();
    const start = performance.now();
    const anim = (now: number) => {
      const t = Math.min((now - start) / CONFIG.zoomPunchDuration, 1);
      this.camera.fov = punch + (base - punch) * (1 - Math.pow(1 - t, 3));
      this.camera.updateProjectionMatrix();
      if (t < 1) requestAnimationFrame(anim);
    };
    requestAnimationFrame(anim);
  }

  private updateStreakHeat(streak: number): void {
    const th = CONFIG.streakHeatThresholds as readonly number[];
    let tier = 0;
    for (let i = 0; i < th.length; i++) { if (streak >= th[i]) tier = i + 1; }
    const ac = CONFIG.streakHeatColors.ambient as readonly number[];
    const dc = CONFIG.streakHeatColors.directional as readonly number[];
    this.lights.ambient.color.setHex(ac[Math.min(tier, ac.length - 1)]);
    this.lights.directional.color.setHex(dc[Math.min(tier, dc.length - 1)]);
  }

  private updateGoals(): void {
    this.goalsPanel.update(this.sessionGoalSystem.getGoals(), this.retentionChallengeSystem.getChallenges(), this.eventSystem.getCurrentEvent());
  }

  private toggleShop(): void { this.audioManager.playUIButton(); if (this.store.state.shopOpen) this.shop.hide(); else this.shop.show(); }
  private toggleMute(): void { this.store.update({ muted: !this.store.state.muted }); }
  private toggleSettings(): void { this.audioManager.playUIButton(); if (this.settingsUI.isOpen()) this.settingsUI.hide(); else this.settingsUI.show(); }
  private onBoost(): void {
    if (this.store.state.adBoostActive) return;
    this.audioManager.playUIButton();
    this.adManager.showRewarded('boost_2x_main').then(ok => { if (ok) { this.retentionChallengeSystem.recordAdWatch(); this.updateGoals(); this.audioManager.playBoostActivate(); } });
  }

  private showCombo(_combo: number): void { /* handled by overlays */ }

  private animate(): void {
    requestAnimationFrame(() => this.animate());
    const rawDt = this.clock.getDelta();
    this.timeScaleSystem.update(rawDt);
    const dt = this.timeScaleSystem.getDt(rawDt);

    if (this.store.state.streak > 0 && !this.store.state.isDropping && !this.store.state.gameOver) {
      this.streakIdleTimer += rawDt;
      if (this.streakIdleTimer >= this.streakTimeoutSec) {
        this.store.update({ streak: 0, combo: 1 });
        this.lastStreak = 0; this.lastCombo = 1; this.streakIdleTimer = 0;
      }
    }

    this.adManager.update(rawDt);
    this.blockManager.update(dt);
    this.particleSystem.update(dt);
    this.updateCamera(dt);

    this.renderer.render(this.scene, this.camera);
  }
}
