import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface LoadedModel {
  scene: THREE.Group;
  boundingBox: THREE.Box3;
  size: THREE.Vector3;
}

const cache = new Map<string, LoadedModel>();
const pending = new Map<string, Promise<LoadedModel>>();
const loader = new GLTFLoader();

function cloneModel(model: LoadedModel): LoadedModel {
  const cloned = model.scene.clone(true);
  return {
    scene: cloned,
    boundingBox: model.boundingBox.clone(),
    size: model.size.clone(),
  };
}

export function loadModel(path: string): Promise<LoadedModel> {
  const cached = cache.get(path);
  if (cached) return Promise.resolve(cloneModel(cached));

  const inflight = pending.get(path);
  if (inflight) return inflight.then(() => cloneModel(cache.get(path)!));

  const promise = new Promise<LoadedModel>((resolve, reject) => {
    loader.load(
      path,
      (gltf) => {
        const scene = gltf.scene;

        // Compute bounding box for scaling
        const box = new THREE.Box3().setFromObject(scene);
        const size = new THREE.Vector3();
        box.getSize(size);

        // Center the model at origin
        const center = new THREE.Vector3();
        box.getCenter(center);
        scene.position.sub(center);

        const model: LoadedModel = { scene, boundingBox: box, size };
        cache.set(path, model);
        pending.delete(path);
        resolve(cloneModel(model));
      },
      undefined,
      (error) => {
        pending.delete(path);
        reject(error);
      },
    );
  });

  pending.set(path, promise);
  return promise;
}

export function preloadModels(paths: string[]): Promise<void> {
  return Promise.all(paths.map(p => loadModel(p))).then(() => {});
}

/** Scale a loaded model group to match target dimensions (stretches to fill) */
export function scaleModelToFit(
  group: THREE.Group,
  modelSize: THREE.Vector3,
  targetWidth: number,
  targetHeight: number,
  targetDepth: number,
): void {
  group.scale.set(
    targetWidth / modelSize.x,
    targetHeight / modelSize.y,
    targetDepth / modelSize.z,
  );
}

/** Set opacity on all meshes within a group */
export function setModelOpacity(group: THREE.Group, opacity: number): void {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh && child.material) {
      const mat = child.material as THREE.MeshStandardMaterial;
      if (opacity < 1) {
        mat.transparent = true;
        mat.opacity = opacity;
      } else {
        mat.transparent = false;
        mat.opacity = 1;
      }
    }
  });
}

/** Dispose all geometries and materials in a group */
export function disposeModel(group: THREE.Group): void {
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.geometry?.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(m => m.dispose());
        } else {
          child.material.dispose();
        }
      }
    }
  });
}
