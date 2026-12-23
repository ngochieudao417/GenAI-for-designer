import * as THREE from "three";
import type { DesignState, TemplateId } from "./types";
import { buildModel, disposeModel } from "./geometry";

// Một renderer dùng chung để chụp ảnh nhỏ cho thẻ dự án, tránh mở nhiều WebGL context.
let renderer: THREE.WebGLRenderer | null = null;
let failed = false;
const cache = new Map<string, string>();
const W = 480;
const H = 320;

function getRenderer() {
  if (renderer || failed) return renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1);
    renderer.setSize(W, H, false);
  } catch {
    failed = true;
  }
  return renderer;
}

export function renderThumbnail(template: TemplateId, design: DesignState): string | null {
  const key = template + JSON.stringify(design);
  const hit = cache.get(key);
  if (hit) return hit;
  const r = getRenderer();
  if (!r) return null;

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight("#ffffff", "#cfcfcf", 1.1));
  const sun = new THREE.DirectionalLight("#ffffff", 1.5);
  sun.position.set(150, 260, 120);
  scene.add(sun);
  const fill = new THREE.DirectionalLight("#ffffff", 0.4);
  fill.position.set(-160, 120, -100);
  scene.add(fill);

  const model = buildModel(template, design);
  scene.add(model);
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const radius = Math.max(size.x, size.y, size.z) * 0.62;

  const camera = new THREE.PerspectiveCamera(30, W / H, 1, 5000);
  const dist = radius / Math.sin(THREE.MathUtils.degToRad(15));
  camera.position.copy(center).add(new THREE.Vector3(1, 0.75, 1.15).normalize().multiplyScalar(dist));
  camera.lookAt(center);

  r.setClearColor(0x000000, 0);
  r.render(scene, camera);
  const url = r.domElement.toDataURL("image/png");
  disposeModel(model);
  cache.set(key, url);
  return url;
}
