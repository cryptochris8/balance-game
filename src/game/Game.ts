import * as THREE from 'three';
import { CONFIG } from './config';
import { Store, createInitialState } from './state';
import { createRenderer } from '../render/renderer';
import { createScene, applyTheme } from '../render/scene';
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
import { getTheme } from '../content/themes';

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
  private hapticOffset = 0;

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
    applyTheme(this.scene, getTheme(this.store.state.selectedTheme));

    // 3D
    const blockSet = getBlockSet(this.store.state.selectedBlockSet);
    this.blockManager = new StackBlockManager(this.scene, blockSet);
    this.particleSystem = new ParticleSystem(this.scene);
    this.particleSystem.setFxProfiles(blockSet.perfectFx, blockSet.collapseFx);
    this.particleSystem.setFeelProfile(blockSet.feel);

    // Audio & systems
    this.audioManager = new AudioManager(this.store);
    this.audioManager.setAudioProfile(blockSet.audioProfile);
    this.hapticsSystem = new HapticsSystem();
    this.adManager = new AdManager(this.store);
    this.adManager.init().catch(() => {});
    this.timeScaleSystem = new TimeScaleSystem();
    this.timeScaleSystem.setFeelProfile(blockSet.feel);
    this.hapticOffset = blockSet.feel.hapticOffset;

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
    this.overlays.setFeelProfile(blockSet.feel);
    this.shop = new Shop(container, this.store);
    this.hud = new HUD(container, this.store, () => this.toggleShop(), () => this.toggleMute(), () => this.onBoost(), () => this.toggleSettings());
    this.loginRewardUI = new LoginRewardUI(container, this.store, this.loginRewardSystem, this.audioManager);
    this.goalsPanel = new GoalsPanel(container, this.store,
      (id) => { const r = this.sessionGoalSystem.claimReward(id); if (r > 0) { this.store.update({ coins: this.store.state.coins + r }); this.audioManager.playDailyReward(); } this.updateGoals(); },
      (id) => { const r = this.retentionChallengeSystem.claimReward(id); if (r > 0) { this.store.update({ coins: this.store.state.coins + r }); this.audioManager.playDailyReward(); } this.updateGoals(); },
    );
    this.settingsUI = new SettingsUI(container, this.store, this.analytics, (v) => this.hapticsSystem.setEnabled(v));
    this.updateGoals();

    // Track selected block set and theme to sync on change
    let lastSelectedBlockSet = this.store.state.selectedBlockSet;
    let lastSelectedTheme = this.store.state.selectedTheme;

    // State reactions
    this.store.subscribe(() => {
      const { coins, combo, streak, bestHeight, jackpotActive, jackpotMultiplier, currentHeight, selectedBlockSet, selectedTheme } = this.store.state;

      // Sync theme when player equips a new one
      if (selectedTheme !== lastSelectedTheme) {
        lastSelectedTheme = selectedTheme;
        applyTheme(this.scene, getTheme(selectedTheme));
      }

      // Sync block set when player equips a new one
      if (selectedBlockSet !== lastSelectedBlockSet) {
        lastSelectedBlockSet = selectedBlockSet;
        const newSet = getBlockSet(selectedBlockSet);
        this.blockManager.setBlockSet(newSet);
        this.audioManager.setAudioProfile(newSet.audioProfile);
        this.particleSystem.setFxProfiles(newSet.perfectFx, newSet.collapseFx);
        this.particleSystem.setFeelProfile(newSet.feel);
        this.overlays.setFeelProfile(newSet.feel);
        this.timeScaleSystem.setFeelProfile(newSet.feel);
        this.hapticOffset = newSet.feel.hapticOffset;
      }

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
  private wasDanger = false;
  private dangerOverlay: HTMLDivElement | null = null;

  private onTap(): void {
    this.audioManager.unlock();

    if (this.store.state.gameOver) return;

    const result = this.stackSystem.drop();
    if (!result) return;

    this.lastQuality = result.quality;
    this.overlays.showQualityLabel(result.quality);

    // Haptic feedback scales with quality + theme feel
    const ho = this.hapticOffset;
    if (result.quality === 'perfect') this.hapticsSystem.impact(Math.min(1, 0.8 + ho));
    else if (result.quality === 'dangerous') this.hapticsSystem.notifyError();
    else if (result.quality === 'off-center') this.hapticsSystem.impact(Math.min(1, 0.6 + ho));
    else this.hapticsSystem.impact(Math.max(0, 0.4 + ho));

    // Only slow-mo on good placements — bad placements should feel immediate
    if (result.quality === 'perfect' || result.quality === 'great') {
      this.timeScaleSystem.triggerSlowmo();
    }

    this.adManager.onDrop();

    // Near-fail window: wait for wobble to play out, then check
    // Longer delay gives the "oh no" moment before collapse or recovery
    const checkDelay = result.quality === 'dangerous' ? 600 : 400;

    setTimeout(() => {
      if (this.stackSystem.checkCollapse()) {
        this.hapticsSystem.notifyError();
        this.overlays.screenShake(this.container, CONFIG.screenShakeIntensity * 3);
        this.overlays.showGameOver(this.store.state.currentHeight, this.store.state.bestHeight, () => {
          this.stackSystem.restart();
          this.clearDangerOverlay();
        }, () => {
          this.toggleShop();
        });
        if (this.adManager.shouldShowInterstitial()) this.adManager.showInterstitial();
      } else {
        this.stackSystem.spawnNext();
      }
    }, checkDelay);
  }

  // Camera follows stack height
  private cameraTargetY = CONFIG.cameraPosition[1];

  private updateCamera(dt: number): void {
    const stackTop = this.blockManager.getTopY();
    // Camera follows so both the stack top AND the swinging preview stay visible
    // Preview sits at stackTop + previewHeight, camera needs to see above that
    const targetFocusY = stackTop + CONFIG.previewHeight * 0.5;
    this.cameraTargetY = CONFIG.cameraPosition[1] + Math.max(0, targetFocusY - 2);
    this.camera.position.y += (this.cameraTargetY - this.camera.position.y) * CONFIG.cameraFollowSpeed * dt;
    // Look at a point between the stack top and the preview
    this.camera.lookAt(0, stackTop + CONFIG.previewHeight * 0.3, 0);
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

  private clearDangerOverlay(): void {
    if (this.dangerOverlay) {
      this.dangerOverlay.remove();
      this.dangerOverlay = null;
    }
    this.wasDanger = false;
  }

  private updateDangerState(): void {
    const inDanger = this.stackSystem.isInDanger() && !this.store.state.gameOver;

    if (inDanger && !this.wasDanger) {
      // Entering danger — show red vignette overlay
      this.wasDanger = true;
      if (!this.dangerOverlay) {
        this.dangerOverlay = document.createElement('div');
        Object.assign(this.dangerOverlay.style, {
          position: 'absolute', inset: '0', pointerEvents: 'none', zIndex: '8',
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(255,50,50,0.15) 100%)',
          transition: 'opacity 0.3s', opacity: '0',
        });
        this.container.appendChild(this.dangerOverlay);
      }
      this.dangerOverlay.style.opacity = '1';

      // Subtle camera micro-shake while in danger
      this.overlays.screenShake(this.container, 0.5);
    } else if (!inDanger && this.wasDanger) {
      // Exiting danger — recovery!
      this.wasDanger = false;
      if (this.dangerOverlay) {
        this.dangerOverlay.style.opacity = '0';
      }
    }
  }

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
    this.updateDangerState();

    this.renderer.render(this.scene, this.camera);
  }
}
