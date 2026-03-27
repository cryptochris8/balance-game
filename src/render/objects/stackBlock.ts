import * as THREE from 'three';
import { CONFIG } from '../../game/config';
import type { BlockSetConfig } from '../../content/blocksets';

export interface StackedBlock {
  mesh: THREE.Mesh;
  wobble: number;
  wobbleVelocity: number;
  settled: boolean;
  y: number;
}

export class StackBlockManager {
  private scene: THREE.Scene;
  private stack: StackedBlock[] = [];
  private preview: THREE.Mesh | null = null;
  private previewTime = 0;
  private blockSet: BlockSetConfig;

  constructor(scene: THREE.Scene, blockSet: BlockSetConfig) {
    this.scene = scene;
    this.blockSet = blockSet;
  }

  setBlockSet(blockSet: BlockSetConfig): void {
    this.blockSet = blockSet;
  }

  getStackHeight(): number {
    return this.stack.length;
  }

  getTopY(): number {
    if (this.stack.length === 0) return 0;
    return this.stack[this.stack.length - 1].y + CONFIG.blockHeight;
  }

  createPreview(): void {
    if (this.preview) {
      this.scene.remove(this.preview);
      this.preview.geometry.dispose();
      (this.preview.material as THREE.Material).dispose();
    }

    const geo = new THREE.BoxGeometry(CONFIG.blockWidth, CONFIG.blockHeight, CONFIG.blockDepth);
    const mat = new THREE.MeshStandardMaterial({
      color: this.blockSet.color,
      roughness: this.blockSet.roughness,
      metalness: this.blockSet.metalness,
      transparent: true,
      opacity: 0.7,
    });
    this.preview = new THREE.Mesh(geo, mat);
    this.preview.position.set(0, this.getTopY() + CONFIG.previewHeight, 0);
    this.previewTime = 0;
    this.scene.add(this.preview);
  }

  getPreviewX(): number {
    return this.preview?.position.x ?? 0;
  }

  dropPreview(): { offsetX: number; block: StackedBlock } | null {
    if (!this.preview) return null;

    const x = this.preview.position.x;
    const targetY = this.getTopY();

    // Make it solid
    (this.preview.material as THREE.MeshStandardMaterial).opacity = 1;
    this.preview.position.y = targetY + CONFIG.blockHeight / 2;
    this.preview.position.x = x;

    const block: StackedBlock = {
      mesh: this.preview,
      wobble: 0,
      wobbleVelocity: 0,
      settled: false,
      y: targetY,
    };

    // Calculate offset from center for quality
    const offsetX = Math.abs(x);

    // Apply initial wobble based on placement
    block.wobbleVelocity = offsetX * 2;

    // Also wobble blocks below
    if (this.stack.length > 0) {
      const below = this.stack[this.stack.length - 1];
      below.wobbleVelocity += offsetX * 0.8;
      below.settled = false;
    }

    this.stack.push(block);
    this.preview = null;

    return { offsetX, block };
  }

  isCollapsed(): boolean {
    for (const block of this.stack) {
      if (Math.abs(block.wobble) > CONFIG.collapseThreshold) return true;
    }
    return false;
  }

  update(dt: number): void {
    // Animate preview swing
    if (this.preview) {
      this.previewTime += dt * CONFIG.swingSpeed;
      this.preview.position.x = Math.sin(this.previewTime) * CONFIG.swingAmplitude;
    }

    // Wobble physics for stacked blocks
    const stabilityMul = 1.0; // Can be upgraded
    for (const block of this.stack) {
      if (block.settled) continue;

      block.wobble += block.wobbleVelocity * dt;
      block.wobbleVelocity *= CONFIG.wobbleDecay;

      // Spring back toward center
      block.wobbleVelocity -= block.wobble * 3 * dt * stabilityMul;

      // Apply visual rotation
      block.mesh.rotation.z = block.wobble * 0.3;
      block.mesh.position.x = block.wobble * 0.5;

      // Settle when wobble is tiny
      if (Math.abs(block.wobble) < 0.005 && Math.abs(block.wobbleVelocity) < 0.01) {
        block.wobble = 0;
        block.wobbleVelocity = 0;
        block.settled = true;
        block.mesh.rotation.z = 0;
      }
    }
  }

  reset(): void {
    for (const block of this.stack) {
      this.scene.remove(block.mesh);
      block.mesh.geometry.dispose();
      (block.mesh.material as THREE.Material).dispose();
    }
    this.stack = [];
    if (this.preview) {
      this.scene.remove(this.preview);
      this.preview.geometry.dispose();
      (this.preview.material as THREE.Material).dispose();
      this.preview = null;
    }
  }

  collapseAll(): void {
    for (const block of this.stack) {
      block.wobbleVelocity = (Math.random() - 0.5) * 5;
      block.settled = false;
    }
  }
}
