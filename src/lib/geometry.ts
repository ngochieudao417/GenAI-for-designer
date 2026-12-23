import * as THREE from "three";
import type { DesignState, TemplateId } from "./types";

export const BED = { x: 220, y: 220, z: 250 }; // mm, máy FDM phổ biến

function mat(color: string, flat = false) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.55,
    metalness: 0.05,
    flatShading: flat,
  });
}

function box(w: number, h: number, d: number, m: THREE.Material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildPhoneStand(d: DesignState) {
  const p = d.params as Record<string, number>;
  const slot = Boolean(d.params.cableSlot);
  const g = new THREE.Group();
  const m = mat(d.color);
  const { width: W, depth: D, backHeight: H, thickness: T, lip: L } = p;
  const A = THREE.MathUtils.degToRad(p.angle);

  const base = box(W, T, D, m);
  base.position.set(0, T / 2, 0);
  g.add(base);

  // gờ chặn trước (chia đôi nếu có khe cáp)
  if (slot) {
    const gap = 14;
    const seg = (W - gap) / 2;
    for (const s of [-1, 1]) {
      const lip = box(seg, L, T, m);
      lip.position.set(s * (gap / 2 + seg / 2), T + L / 2, D / 2 - T / 2);
      g.add(lip);
    }
  } else {
    const lip = box(W, L, T, m);
    lip.position.set(0, T + L / 2, D / 2 - T / 2);
    g.add(lip);
  }

  // tấm tựa lưng nghiêng
  const zBack = D / 2 - T - 18;
  const pivot = new THREE.Group();
  pivot.position.set(0, T, zBack);
  pivot.rotation.x = -(Math.PI / 2 - A);
  const back = box(W, H, T, m);
  back.position.set(0, H / 2, -T / 2);
  pivot.add(back);
  g.add(pivot);

  // thanh chống phía sau
  const B = new THREE.Vector3(0, T, -D / 2 + T);
  const Q = new THREE.Vector3(0, T + 0.7 * H * Math.sin(A), zBack - 0.7 * H * Math.cos(A) - T / 2);
  const dir = new THREE.Vector3().subVectors(Q, B);
  const len = dir.length();
  if (len > 1) {
    const brace = box(W * 0.6, len, T, m);
    brace.position.copy(B).addScaledVector(dir, 0.5);
    brace.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    g.add(brace);
  }
  return g;
}

function buildPenHolder(d: DesignState) {
  const p = d.params as Record<string, number>;
  const R = p.diameter / 2;
  const w = Math.min(p.wall, R - 2);
  const b = p.base;
  const H = p.height;
  const sides = p.sides;
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(R, 0),
    new THREE.Vector2(R, H),
    new THREE.Vector2(R - w, H),
    new THREE.Vector2(R - w, b),
    new THREE.Vector2(0, b),
  ];
  const geo = new THREE.LatheGeometry(pts, sides, Math.PI / sides);
  const mesh = new THREE.Mesh(geo, mat(d.color, sides < 16));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const g = new THREE.Group();
  g.add(mesh);
  return g;
}

function buildWallHook(d: DesignState) {
  const p = d.params as Record<string, number>;
  const { plateHeight: PH, plateWidth: PW, reach, thickness: T, holes } = p;
  const m = mat(d.color);
  const g = new THREE.Group();

  const plate = box(PW, PH, T, m);
  plate.position.set(0, PH / 2, T / 2);
  g.add(plate);

  const R = reach / 2;
  const yAttach = PH * 0.3;
  const arm = new THREE.Mesh(new THREE.TorusGeometry(R, T / 2, 16, 48, Math.PI), m);
  arm.castShadow = true;
  arm.rotation.z = Math.PI;
  const armGroup = new THREE.Group();
  armGroup.rotation.y = -Math.PI / 2;
  armGroup.position.set(0, yAttach + R, T + R);
  arm.position.set(0, 0, 0);
  armGroup.add(arm);
  // dịch để đầu móc nối vào tấm: tâm cung cao hơn điểm nối R
  arm.position.y = 0;
  g.add(armGroup);

  const tip = new THREE.Mesh(new THREE.SphereGeometry(T * 0.6, 24, 16), m);
  tip.position.set(0, yAttach + R, T + 2 * R);
  tip.castShadow = true;
  g.add(tip);

  const holeMat = new THREE.MeshStandardMaterial({ color: "#1c1917", roughness: 0.9 });
  for (let i = 0; i < holes; i++) {
    const y = PH * 0.55 + PH * 0.4 * ((i + 0.5) / holes);
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 4, 0.6, 24), holeMat);
    hole.rotation.x = Math.PI / 2;
    hole.position.set(0, y, T + 0.2);
    hole.userData.visualOnly = true;
    g.add(hole);
  }
  return g;
}

function buildSpurGear(d: DesignState) {
  const p = d.params as Record<string, number>;
  const z = Math.round(p.teeth);
  const m = p.module;
  const rp = (m * z) / 2; // bán kính vòng chia
  const ra = rp + m; // đỉnh răng
  const rf = Math.max(rp - 1.25 * m, p.bore / 2 + 1.5); // chân răng
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / z;
  // răng dạng hình thang gần đúng biên dạng thân khai
  for (let i = 0; i < z; i++) {
    const a = i * step;
    const pts: [number, number][] = [
      [rf, a - step * 0.3],
      [ra, a - step * 0.13],
      [ra, a + step * 0.13],
      [rf, a + step * 0.3],
      [rf, a + step * 0.7],
    ];
    pts.forEach(([r, t], k) => {
      const x = r * Math.cos(t);
      const y = r * Math.sin(t);
      if (i === 0 && k === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, p.bore / 2, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: p.thickness, bevelEnabled: false, curveSegments: 32 });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat(d.color, true));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  const g = new THREE.Group();
  g.add(mesh);
  return g;
}

/** Dựng mô hình 3D (đơn vị mm) và đặt nằm giữa bàn in, đáy chạm z=0. */
export function buildModel(template: TemplateId, d: DesignState): THREE.Group {
  const inner =
    template === "phone-stand"
      ? buildPhoneStand(d)
      : template === "pen-holder"
        ? buildPenHolder(d)
        : template === "spur-gear"
          ? buildSpurGear(d)
          : buildWallHook(d);
  inner.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(inner);
  const c = bb.getCenter(new THREE.Vector3());
  inner.position.set(-c.x, -bb.min.y, -c.z);
  const root = new THREE.Group();
  root.add(inner);
  root.updateMatrixWorld(true);
  return root;
}

export function disposeModel(g: THREE.Object3D) {
  g.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach((x) => x.dispose());
    }
  });
}

function meshVolume(mesh: THREE.Mesh) {
  const geo = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
  const pos = geo.attributes.position;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  let v = 0;
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
    b.fromBufferAttribute(pos, i + 1).applyMatrix4(mesh.matrixWorld);
    c.fromBufferAttribute(pos, i + 2).applyMatrix4(mesh.matrixWorld);
    v += a.dot(b.clone().cross(c)) / 6;
  }
  if (geo !== mesh.geometry) geo.dispose();
  return Math.abs(v);
}

export interface Metrics {
  size: { x: number; y: number; z: number };
  volumeCm3: number;
  grams: number;
  hours: number;
  price: number;
  fitsBed: boolean;
}

export function computeMetrics(template: TemplateId, d: DesignState): Metrics {
  const g = buildModel(template, d);
  let vol = 0;
  g.traverse((o) => {
    if (o instanceof THREE.Mesh && !o.userData.visualOnly) vol += meshVolume(o);
  });
  const bb = new THREE.Box3().setFromObject(g);
  const s = bb.getSize(new THREE.Vector3());
  disposeModel(g);
  const volumeCm3 = vol / 1000;
  const density = d.material === "PETG" ? 1.27 : 1.24;
  // ~45% thể tích thực được in (thành + infill 20%)
  const grams = Math.max(3, volumeCm3 * density * 0.45);
  const hours = Math.max(0.3, grams / 11);
  const raw = 20000 + grams * (d.material === "PETG" ? 1800 : 1500) + hours * 12000;
  const price = Math.ceil(raw / 1000) * 1000;
  return {
    size: { x: s.x, y: s.z, z: s.y }, // đổi sang hệ trục máy in (Z hướng lên)
    volumeCm3,
    grams,
    hours,
    price,
    fitsBed: s.x <= BED.x && s.z <= BED.y && s.y <= BED.z,
  };
}
