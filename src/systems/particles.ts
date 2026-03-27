import * as THREE from 'three';
import { CONFIG } from '../game/config';
import type { PlacementQuality } from '../game/state';

interface Particle {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  age: number;
  lifetime: number;
  baseScale: number;
}

const DRAG = 0.95;
const QUALITY_COLORS: Record<string, number> = {
  perfect: 0xffd700,
  great: 0x34d399,
  good: 0x60a5fa,
  'off-center': 0xfbbf24,
  dangerous: 0xef4444,
};

export class ParticleSystem {
  private scene: THREE.Scene;
  private particles: Particle[] = [];

  constructor(scene: THREE.Scene) { this.scene = scene; }

  emitPlacement(position: THREE.Vector3, quality: PlacementQuality): void {
    const color = QUALITY_COLORS[quality] ?? 0xffffff;
    const count = quality === 'perfect' ? 12 : quality === 'great' ? 8 : 5;
    for (let i = 0; i < count; i++) {
      const size = 0.03 + Math.random() * 0.05;
      const geo = new THREE.BoxGeometry(size, size, size);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(position);
      mesh.scale.setScalar(0.01);
      const theta = Math.random() * Math.PI * 2;
      const speed = CONFIG.particleSpread * (0.3 + Math.random() * 0.7);
      const velocity = new THREE.Vector3(Math.cos(theta) * speed, 1 + Math.random() * 1.5, Math.sin(theta) * speed);
      this.scene.add(mesh);
      this.particles.push({ mesh, velocity, age: 0, lifetime: CONFIG.particleLifetime, baseScale: 1 });
    }
  }

  emitCoinBurst(position: THREE.Vector3): void {
    for (let i = 0; i < CONFIG.coinBurstCount; i++) {
      const size = 0.04 + Math.random() * 0.03;
      const geo = new THREE.CylinderGeometry(size, size, size * 0.2, 8);
      const mat = new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(position);
      mesh.scale.setScalar(0.01);
      const theta = Math.random() * Math.PI * 2;
      const velocity = new THREE.Vector3(Math.cos(theta) * 0.8, 1.5 + Math.random() * 1.5, Math.sin(theta) * 0.8);
      this.scene.add(mesh);
      this.particles.push({ mesh, velocity, age: 0, lifetime: 0.5, baseScale: 1 });
    }
  }

  emitConfetti(): void {
    const colors = CONFIG.confettiColors;
    for (let i = 0; i < CONFIG.confettiCount; i++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      const geo = new THREE.PlaneGeometry(0.05, 0.03);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set((Math.random() - 0.5) * 5, 6 + Math.random() * 2, (Math.random() - 0.5) * 3);
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      mesh.scale.setScalar(0.01);
      const velocity = new THREE.Vector3((Math.random() - 0.5) * 2, -(1 + Math.random() * 2), (Math.random() - 0.5));
      this.scene.add(mesh);
      this.particles.push({ mesh, velocity, age: 0, lifetime: 1.5, baseScale: 1 });
    }
  }

  emitJackpotBurst(position: THREE.Vector3): void {
    for (let i = 0; i < CONFIG.jackpotParticleCount; i++) {
      const size = 0.07 + Math.random() * 0.05;
      const geo = new THREE.BoxGeometry(size, size, size);
      const mat = new THREE.MeshBasicMaterial({ color: CONFIG.jackpotParticleColor, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(position);
      mesh.scale.setScalar(0.01);
      const theta = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 2;
      const velocity = new THREE.Vector3(Math.cos(theta) * speed * 0.6, 2 + Math.random() * 3, Math.sin(theta) * speed * 0.6);
      this.scene.add(mesh);
      this.particles.push({ mesh, velocity, age: 0, lifetime: 0.8, baseScale: 1.3 });
    }
  }

  update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.lifetime) {
        this.scene.remove(p.mesh);
        p.mesh.geometry.dispose();
        (p.mesh.material as THREE.Material).dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.mesh.position.x += p.velocity.x * dt;
      p.mesh.position.y += p.velocity.y * dt;
      p.mesh.position.z += p.velocity.z * dt;
      p.velocity.y += CONFIG.particleGravity * dt;
      p.velocity.multiplyScalar(DRAG);
      const t = p.age / p.lifetime;
      (p.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (1 - t) * 0.9);
      const scale = t < 0.2 ? p.baseScale * (t / 0.2) : p.baseScale * (1 - (t - 0.2) / 0.8);
      p.mesh.scale.setScalar(Math.max(scale, 0));
    }
  }
}
