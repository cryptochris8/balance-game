import * as THREE from 'three';
import { CONFIG } from '../../game/config';
import type { BlockSetConfig } from '../../content/blocksets';
import { loadModel, scaleModelToFit, setModelOpacity, disposeModel } from '../ModelLoader';

export interface StackedBlock {
  obj: THREE.Object3D;
  wobble: number;
  wobbleVelocity: number;
  settled: boolean;
  y: number;
  placedX: number;
  instability: number;
}

export class StackBlockManager {
  private scene: THREE.Scene;
  private stack: StackedBlock[] = [];
  private preview: THREE.Object3D | null = null;
  private previewIsModel = false;
  private previewTime = 0;
  private blockSet: BlockSetConfig;
  private stabilityMul = 1.0;
  private inDanger = false;

  constructor(scene: THREE.Scene, blockSet: BlockSetConfig) {
    this.scene = scene;
    this.blockSet = blockSet;
  }

  setBlockSet(blockSet: BlockSetConfig): void { this.blockSet = blockSet; }
  setStabilityMul(mul: number): void { this.stabilityMul = mul; }
  getStackHeight(): number { return this.stack.length; }
  isInDanger(): boolean { return this.inDanger; }

  getTopY(): number {
    if (this.stack.length === 0) return 0;
    return this.stack[this.stack.length - 1].y + CONFIG.blockHeight;
  }

  getMaxInstability(): number {
    let max = 0;
    for (const block of this.stack) {
      max = Math.max(max, Math.abs(block.wobble), block.instability);
    }
    return max;
  }

  private getBlockWidth(): number {
    const height = this.stack.length;
    if (height < CONFIG.blockWidthShrinkStart) return CONFIG.blockBaseWidth;
    const shrinkSteps = height - CONFIG.blockWidthShrinkStart;
    const scale = Math.max(CONFIG.blockWidthMinScale, 1 - shrinkSteps * CONFIG.blockWidthShrinkRate);
    return CONFIG.blockBaseWidth * scale;
  }

  private getSwingSpeed(): number {
    const height = this.stack.length;
    return Math.min(
      CONFIG.swingBaseSpeed + height * CONFIG.swingSpeedIncrement,
      CONFIG.swingSpeedCap,
    );
  }

  private getSwingAmplitude(): number {
    const height = this.stack.length;
    return Math.min(
      CONFIG.swingBaseAmplitude + height * CONFIG.swingAmplitudeIncrement,
      CONFIG.swingAmplitudeCap,
    );
  }

  // --- Block creation ---

  private createBoxBlock(width: number, opacity: number): THREE.Mesh {
    const geo = new THREE.BoxGeometry(width, CONFIG.blockHeight, CONFIG.blockDepth);
    const mat = new THREE.MeshStandardMaterial({
      color: this.blockSet.color,
      roughness: this.blockSet.roughness,
      metalness: this.blockSet.metalness,
      transparent: opacity < 1,
      opacity,
    });
    return new THREE.Mesh(geo, mat);
  }

  private async createModelBlock(width: number, opacity: number): Promise<THREE.Group> {
    const model = await loadModel(this.blockSet.modelPath!);
    scaleModelToFit(model.scene, model.size, width, CONFIG.blockHeight, CONFIG.blockDepth);
    setModelOpacity(model.scene, opacity);
    return model.scene;
  }

  // --- Preview ---

  createPreview(): void {
    this.removePreview();

    const width = this.getBlockWidth();

    if (this.blockSet.modelPath) {
      // Async model load — show a fallback box while loading
      const fallback = this.createBoxBlock(width, 0.7);
      fallback.position.set(0, this.getTopY() + CONFIG.previewHeight, 0);
      this.preview = fallback;
      this.previewIsModel = false;
      this.previewTime = Math.random() * Math.PI * 2;
      this.scene.add(fallback);

      this.createModelBlock(width, 0.7).then((group) => {
        // Only swap if the fallback is still the active preview
        if (this.preview !== fallback) return;
        group.position.copy(fallback.position);
        this.scene.remove(fallback);
        fallback.geometry.dispose();
        (fallback.material as THREE.Material).dispose();
        this.preview = group;
        this.previewIsModel = true;
        this.scene.add(group);
      });
    } else {
      const box = this.createBoxBlock(width, 0.7);
      box.position.set(0, this.getTopY() + CONFIG.previewHeight, 0);
      this.preview = box;
      this.previewIsModel = false;
      this.previewTime = Math.random() * Math.PI * 2;
      this.scene.add(box);
    }
  }

  dropPreview(): { offsetX: number; block: StackedBlock } | null {
    if (!this.preview) return null;

    const x = this.preview.position.x;
    const targetY = this.getTopY();

    // Make solid and place
    if (this.previewIsModel) {
      setModelOpacity(this.preview as THREE.Group, 1);
    } else {
      ((this.preview as THREE.Mesh).material as THREE.MeshStandardMaterial).opacity = 1;
      ((this.preview as THREE.Mesh).material as THREE.MeshStandardMaterial).transparent = false;
    }
    this.preview.position.y = targetY + CONFIG.blockHeight / 2;
    this.preview.position.x = x;

    const block: StackedBlock = {
      obj: this.preview,
      wobble: 0,
      wobbleVelocity: 0,
      settled: false,
      y: targetY,
      placedX: x,
      instability: 0,
    };

    const offsetX = Math.abs(x);

    // Initial wobble proportional to offset
    block.wobbleVelocity = offsetX * 2.5;
    block.instability = offsetX * 0.6;

    // Propagate wobble down the stack — cascading instability
    const propagation = CONFIG.wobblePropagation;
    for (let i = 0; i < propagation.length && i < this.stack.length; i++) {
      const below = this.stack[this.stack.length - 1 - i];
      const factor = propagation[i] * offsetX;
      below.wobbleVelocity += factor * 1.5;
      below.instability += factor * 0.3;
      below.settled = false;
    }

    this.stack.push(block);
    this.preview = null;

    return { offsetX, block };
  }

  applyStabilize(amount: number): void {
    for (const block of this.stack) {
      block.instability = Math.max(0, block.instability - amount);
    }
  }

  isCollapsed(): boolean {
    for (const block of this.stack) {
      if (Math.abs(block.wobble) > CONFIG.collapseThreshold) return true;
      if (block.instability > CONFIG.collapseThreshold) return true;
    }
    return false;
  }

  update(dt: number): void {
    // Animate preview swing
    if (this.preview) {
      this.previewTime += dt * this.getSwingSpeed();
      this.preview.position.x = Math.sin(this.previewTime) * this.getSwingAmplitude();
      this.preview.position.y = this.getTopY() + CONFIG.previewHeight;
    }

    this.inDanger = false;

    // Wobble physics
    for (const block of this.stack) {
      if (block.settled) continue;

      block.wobble += block.wobbleVelocity * dt;
      block.wobbleVelocity *= CONFIG.wobbleDecay;

      const springForce = CONFIG.wobbleSpringStrength * this.stabilityMul;
      block.wobbleVelocity -= block.wobble * springForce * dt;

      block.instability *= 1 - (0.3 * this.stabilityMul * dt);

      if (Math.abs(block.wobble) > CONFIG.dangerThreshold || block.instability > CONFIG.dangerThreshold) {
        this.inDanger = true;
      }

      // Visual: rotation from wobble + preserve overhang position
      // Feel profile modulates visual wobble without changing physics
      const rotFactor = CONFIG.wobbleRotationFactor * this.blockSet.feel.wobbleRotMul;
      const dispFactor = CONFIG.wobbleDisplacementFactor * this.blockSet.feel.wobbleDisplaceMul;
      block.obj.rotation.z = block.wobble * rotFactor;
      block.obj.position.x = block.placedX + block.wobble * dispFactor;

      // Settle check
      if (
        Math.abs(block.wobble) < CONFIG.wobbleSettleThreshold &&
        Math.abs(block.wobbleVelocity) < CONFIG.wobbleSettleVelocityThreshold &&
        block.instability < CONFIG.wobbleSettleThreshold
      ) {
        block.wobble = 0;
        block.wobbleVelocity = 0;
        block.settled = true;
        block.obj.rotation.z = 0;
        block.obj.position.x = block.placedX;
      }
    }
  }

  private removePreview(): void {
    if (!this.preview) return;
    this.scene.remove(this.preview);
    this.disposeObject(this.preview);
    this.preview = null;
  }

  private disposeObject(obj: THREE.Object3D): void {
    if (obj instanceof THREE.Group) {
      disposeModel(obj);
    } else if (obj instanceof THREE.Mesh) {
      obj.geometry?.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => m.dispose());
        } else {
          (obj.material as THREE.Material).dispose();
        }
      }
    }
  }

  reset(): void {
    for (const block of this.stack) {
      this.scene.remove(block.obj);
      this.disposeObject(block.obj);
    }
    this.stack = [];
    this.removePreview();
  }

  collapseAll(): void {
    for (const block of this.stack) {
      block.wobbleVelocity = (Math.random() - 0.5) * 8;
      block.settled = false;
    }
  }
}
