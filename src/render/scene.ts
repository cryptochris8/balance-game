import * as THREE from 'three';
import { CONFIG } from '../game/config';
import type { ThemeConfig } from '../content/themes';

let platform: THREE.Mesh;
const loader = new THREE.TextureLoader();

export function createScene(): THREE.Scene {
  const scene = new THREE.Scene();

  // Fallback color while skybox loads
  scene.background = new THREE.Color(CONFIG.bgColor);

  // Base platform — proportional to cubic blocks
  const platGeo = new THREE.BoxGeometry(1.6, 0.3, 1.6);
  const platMat = new THREE.MeshStandardMaterial({ color: 0x333355, roughness: 0.6, metalness: 0.1 });
  platform = new THREE.Mesh(platGeo, platMat);
  platform.position.set(0, -0.15, 0);
  scene.add(platform);

  return scene;
}

export function applyTheme(scene: THREE.Scene, theme: ThemeConfig): void {
  // Set fallback color immediately
  scene.background = new THREE.Color(theme.bgColor);

  // Load skybox
  loader.load(theme.skyboxPath, (texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.colorSpace = THREE.SRGBColorSpace;
    scene.background = texture;
  });

  // Update platform color
  if (platform) {
    (platform.material as THREE.MeshStandardMaterial).color.setHex(theme.platformColor);
  }
}
