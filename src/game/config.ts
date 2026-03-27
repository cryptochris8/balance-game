export const CONFIG = {
  // Economy
  baseCoins: 12,
  perfectPlacementBonus: 15,
  heightMilestoneBonus: 50,
  heightMilestoneInterval: 5,
  comboStep: 3,
  comboMultiplierIncrement: 0.15,

  // Gameplay
  dropSpeed: 4,
  swingSpeed: 2.5,
  swingAmplitude: 2.0,
  wobbleDecay: 0.92,
  wobbleThreshold: 0.15,
  collapseThreshold: 0.45,
  blockHeight: 0.3,
  blockWidth: 0.8,
  blockDepth: 0.8,
  spawnDelay: 0.3,
  previewHeight: 3.0,

  // Placement quality thresholds (offset from center, 0 = perfect)
  perfectThreshold: 0.08,
  greatThreshold: 0.2,
  goodThreshold: 0.35,
  offCenterThreshold: 0.5,

  // Rendering
  cameraFov: 60,
  cameraPosition: [0, 4, 7] as [number, number, number],
  cameraLookAt: [0, 2, 0] as [number, number, number],
  cameraFollowSpeed: 2.0,

  // Colors — deep purple/blue, distinct from both Rage Smash and Slice Game
  bgColor: 0x1a1a3e,
  ambientLightColor: 0xccccff,
  ambientLightIntensity: 0.5,
  directionalLightColor: 0xfff0dd,
  directionalLightIntensity: 0.8,
  directionalLightPosition: [4, 8, 5] as [number, number, number],

  // Particles
  particleCount: 8,
  particleLifetime: 0.6,
  particleSpread: 1.5,
  particleGravity: -6,
  coinBurstCount: 5,

  // Juice
  screenShakeIntensity: 1.5,
  screenShakeDuration: 60,
  slowmoDuration: 0.1,
  slowmoScale: 0.25,
  hitStopDuration: 0.02,
  impactFlashDuration: 50,
  impactFlashOpacity: 0.15,
  zoomPunchFov: 2,
  zoomPunchDuration: 150,
  coinCounterDuration: 300,

  // Streak
  streakHeatThresholds: [3, 5, 10, 15] as number[],
  streakHeatColors: {
    ambient: [0xccccff, 0xddccff, 0xeeccff, 0xffccee, 0xffaadd] as number[],
    directional: [0xfff0dd, 0xffeedd, 0xffddcc, 0xffccbb, 0xffbbaa] as number[],
  },

  // Confetti
  confettiCount: 25,
  confettiColors: [0xa78bfa, 0xf472b6, 0xfbbf24, 0x34d399, 0x60a5fa, 0xfb923c] as number[],
  confettiComboThresholds: [5, 10, 15] as number[],

  // Combo labels — stack-specific
  comboLabels: [
    { threshold: 1, text: 'STACKED!' },
    { threshold: 2, text: 'STABLE!' },
    { threshold: 3, text: 'LOCKED IN!' },
    { threshold: 5, text: 'BALANCED!' },
    { threshold: 10, text: 'TOWERING!' },
    { threshold: 15, text: 'LEGENDARY!' },
  ] as { threshold: number; text: string }[],
  comboLabelDuration: 500,
  comboLabelFontSize: 34,
  comboLabelScaleMax: 1.3,

  // Daily login rewards
  loginRewards: [100, 500, 2000, 5000, 5000, 5000, 10000],
  loginRewardCooldownMs: 86400000,

  // Ads
  adRewardDuration: 30,

  // Starter pack
  starterPackCoins: 5000,
  starterPackBoostDurationMs: 86400000,
  starterPackShowAfterSessions: 3,
  starterPackBlockSetId: 'marble',

  // Jackpot
  jackpotChance: 0.06,
  jackpotMultiplierMin: 5,
  jackpotMultiplierMax: 10,
  jackpotLabelDuration: 1000,
  jackpotParticleCount: 20,
  jackpotParticleColor: 0xffd700,

  // Smart boost
  smartBoostBigDropThreshold: 25,
  smartBoostLowCoinThreshold: 50,
  smartBoostCooldownMs: 120000,

  // Upgrades
  upgradeBaseCost: 100,
  upgradeCostExponent: 2.2,
  upgradeMaxLevel: 6,
  upgradeStabilityBonus: 0.08,
  upgradePrecisionBonus: 0.07,
  upgradeMultiplierBonus: 0.07,

  // Coin randomization
  coinRandomRange: 0.15,
  comboBonuses: [
    { threshold: 2, bonus: 0.10 },
    { threshold: 3, bonus: 0.20 },
    { threshold: 5, bonus: 0.35 },
    { threshold: 10, bonus: 0.60 },
  ] as { threshold: number; bonus: number }[],
  streakBonus: 0.15,
  startingCoins: 500,
  fragmentGravity: -8,
} as const;
