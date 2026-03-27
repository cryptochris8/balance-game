import * as THREE from 'three';
import { CONFIG } from '../game/config';

export function createCamera(container: HTMLElement): THREE.PerspectiveCamera {
  const aspect = container.clientWidth / container.clientHeight;
  const camera = new THREE.PerspectiveCamera(CONFIG.cameraFov, aspect, 0.1, 200);
  camera.position.set(...CONFIG.cameraPosition);
  camera.lookAt(...CONFIG.cameraLookAt);
  window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
  });
  return camera;
}
