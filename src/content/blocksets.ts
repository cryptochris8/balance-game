export type RarityTier = 'common' | 'uncommon' | 'rare' | 'premium';
export type UnlockType = 'default' | 'coins' | 'progression' | 'ad' | 'premium' | 'event';

export type AudioProfile = 'neutral' | 'wood' | 'festive' | 'stone' | 'ice' | 'digital' | 'glass' | 'goofy';
export type FxProfile = 'minimal' | 'dust' | 'sparkle' | 'chips' | 'shimmer' | 'glow' | 'flash' | 'pop';

/** Concrete multipliers that make each theme feel different without changing physics */
export interface FeelProfile {
  /** Screen shake and camera punch multiplier (heavy = stronger) */
  shakeMul: number;
  /** Hit-stop duration multiplier (sharp = longer freeze frame) */
  hitStopMul: number;
  /** Impact flash opacity multiplier */
  flashMul: number;
  /** Wobble rotation visual multiplier (loose = more visible rotation) */
  wobbleRotMul: number;
  /** Wobble X displacement visual multiplier */
  wobbleDisplaceMul: number;
  /** Particle speed multiplier (high energy = faster) */
  particleSpeedMul: number;
  /** Particle count multiplier */
  particleCountMul: number;
  /** Haptic power offset added to base haptic strength (-0.2 to +0.2) */
  hapticOffset: number;
  /** Slow-mo duration multiplier (crisp = shorter, heavy = longer) */
  slowmoMul: number;
}

export interface BlockSetConfig {
  id: string;
  name: string;
  color: number;
  edgeColor: number;
  cost: number;
  roughness: number;
  metalness: number;
  /** Path to a .glb model file in public/models/. When set, uses the 3D model instead of a box. */
  modelPath?: string;
  rarity: RarityTier;
  audioProfile: AudioProfile;
  perfectFx: FxProfile;
  collapseFx: FxProfile;
  unlockType: UnlockType;
  /** For progression unlocks: e.g. { type: 'height', value: 15 } */
  unlockRequirement?: { type: string; value: number };
  isEventOnly?: boolean;
  feel: FeelProfile;
}

export const BLOCK_SETS: BlockSetConfig[] = [
  // --- Common ---
  {
    id: 'classic', name: 'Classic Block', color: 0xbbbbcc, edgeColor: 0x999aaa, cost: 0,
    roughness: 0.5, metalness: 0.05,
    rarity: 'common', audioProfile: 'neutral', perfectFx: 'minimal', collapseFx: 'minimal',
    unlockType: 'default',
    feel: {
      shakeMul: 1.0, hitStopMul: 1.0, flashMul: 1.0,
      wobbleRotMul: 1.0, wobbleDisplaceMul: 1.0,
      particleSpeedMul: 1.0, particleCountMul: 1.0,
      hapticOffset: 0, slowmoMul: 1.0,
    },
  },
  {
    id: 'wood', name: 'Wooden Crate', color: 0xc9a96e, edgeColor: 0xa88644, cost: 200,
    roughness: 0.7, metalness: 0.0, modelPath: '/models/wooden-crate.glb',
    rarity: 'common', audioProfile: 'wood', perfectFx: 'dust', collapseFx: 'dust',
    unlockType: 'coins',
    // medium weight, soft impact, slightly loose wobble, low energy, subtle feedback
    feel: {
      shakeMul: 1.0, hitStopMul: 0.8, flashMul: 0.8,
      wobbleRotMul: 1.15, wobbleDisplaceMul: 1.1,
      particleSpeedMul: 0.85, particleCountMul: 1.0,
      hapticOffset: 0, slowmoMul: 1.0,
    },
  },

  // --- Uncommon ---
  {
    id: 'gift', name: 'Gift Box', color: 0xffb3c6, edgeColor: 0xff8fab, cost: 600,
    roughness: 0.4, metalness: 0.0, modelPath: '/models/gift-box.glb',
    rarity: 'uncommon', audioProfile: 'festive', perfectFx: 'sparkle', collapseFx: 'sparkle',
    unlockType: 'coins',
    // light, very soft, slightly bouncy, medium energy, playful feedback
    feel: {
      shakeMul: 0.7, hitStopMul: 0.6, flashMul: 0.7,
      wobbleRotMul: 1.25, wobbleDisplaceMul: 1.2,
      particleSpeedMul: 1.1, particleCountMul: 1.3,
      hapticOffset: -0.15, slowmoMul: 0.8,
    },
  },
  {
    id: 'stone', name: 'Stone Brick', color: 0x8899aa, edgeColor: 0x667788, cost: 800,
    roughness: 0.8, metalness: 0.1, modelPath: '/models/stone-brick.glb',
    rarity: 'uncommon', audioProfile: 'stone', perfectFx: 'chips', collapseFx: 'chips',
    unlockType: 'coins',
    // heavy, hard impact, rigid wobble, low energy, strong feedback
    feel: {
      shakeMul: 1.5, hitStopMul: 1.4, flashMul: 1.3,
      wobbleRotMul: 0.7, wobbleDisplaceMul: 0.75,
      particleSpeedMul: 0.8, particleCountMul: 0.9,
      hapticOffset: 0.2, slowmoMul: 1.3,
    },
  },

  // --- Rare ---
  {
    id: 'ice', name: 'Ice Block', color: 0xaaddff, edgeColor: 0x88bbdd, cost: 1500,
    roughness: 0.15, metalness: 0.25, modelPath: '/models/ice-block.glb',
    rarity: 'rare', audioProfile: 'ice', perfectFx: 'shimmer', collapseFx: 'shimmer',
    unlockType: 'coins',
    // light-medium, sharp impact, slightly unstable, medium energy, crisp feedback
    feel: {
      shakeMul: 0.9, hitStopMul: 1.2, flashMul: 1.2,
      wobbleRotMul: 1.1, wobbleDisplaceMul: 1.15,
      particleSpeedMul: 1.2, particleCountMul: 1.1,
      hapticOffset: -0.05, slowmoMul: 0.7,
    },
  },
  {
    id: 'neon', name: 'Neon Cube', color: 0x00ff88, edgeColor: 0x00cc66, cost: 2000,
    roughness: 0.2, metalness: 0.3, modelPath: '/models/neon-cube.glb',
    rarity: 'rare', audioProfile: 'digital', perfectFx: 'glow', collapseFx: 'glow',
    unlockType: 'coins',
    // light, clean impact, precise wobble, high energy, strong feedback
    feel: {
      shakeMul: 1.1, hitStopMul: 1.0, flashMul: 1.4,
      wobbleRotMul: 0.85, wobbleDisplaceMul: 0.9,
      particleSpeedMul: 1.3, particleCountMul: 1.2,
      hapticOffset: 0.1, slowmoMul: 0.9,
    },
  },

  // --- Premium / Special ---
  {
    id: 'glass', name: 'Crystal Prism', color: 0xeeeef4, edgeColor: 0xccccdd, cost: 3000,
    roughness: 0.1, metalness: 0.4,
    rarity: 'premium', audioProfile: 'glass', perfectFx: 'flash', collapseFx: 'flash',
    unlockType: 'coins',
    // medium, sharp impact, stable wobble, medium energy, refined feedback
    feel: {
      shakeMul: 0.85, hitStopMul: 1.3, flashMul: 1.5,
      wobbleRotMul: 0.8, wobbleDisplaceMul: 0.85,
      particleSpeedMul: 1.15, particleCountMul: 1.0,
      hapticOffset: 0.05, slowmoMul: 1.1,
    },
  },
  {
    id: 'meme', name: 'Meme Cube', color: 0xffee00, edgeColor: 0xddcc00, cost: 0,
    roughness: 0.5, metalness: 0.0,
    rarity: 'premium', audioProfile: 'goofy', perfectFx: 'pop', collapseFx: 'pop',
    unlockType: 'event', isEventOnly: true,
    // light, exaggerated everything, bouncy wobble, high energy, over-the-top feedback
    feel: {
      shakeMul: 1.3, hitStopMul: 0.5, flashMul: 1.6,
      wobbleRotMul: 1.4, wobbleDisplaceMul: 1.3,
      particleSpeedMul: 1.4, particleCountMul: 1.5,
      hapticOffset: 0.15, slowmoMul: 0.6,
    },
  },
];

export function getBlockSet(id: string): BlockSetConfig {
  return BLOCK_SETS.find(b => b.id === id) ?? BLOCK_SETS[0];
}
