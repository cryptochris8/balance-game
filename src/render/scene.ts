import * as THREE from 'three';
import { CONFIG } from '../game/config';

export function createScene(): THREE.Scene {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(CONFIG.bgColor);

  // Base platform
  const platGeo = new THREE.BoxGeometry(3, 0.3, 3);
  const platMat = new THREE.MeshStandardMaterial({ color: 0x333355, roughness: 0.6, metalness: 0.1 });
  const platform = new THREE.Mesh(platGeo, platMat);
  platform.position.set(0, -0.15, 0);
  scene.add(platform);

  // Subtle grid floor far below for depth
  const gridGeo = new THREE.PlaneGeometry(40, 40);
  const gridMat = new THREE.MeshStandardMaterial({ color: 0x111128, roughness: 1 });
  const grid = new THREE.Mesh(gridGeo, gridMat);
  grid.rotation.x = -Math.PI / 2;
  grid.position.y = -5;
  scene.add(grid);

  return scene;
}
