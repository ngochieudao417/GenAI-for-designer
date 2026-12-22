import * as THREE from "three";
import { STLExporter } from "three/examples/jsm/exporters/STLExporter.js";
import type { DesignState, TemplateId } from "./types";
import { buildModel, disposeModel } from "./geometry";

export function downloadStl(template: TemplateId, design: DesignState, filename: string) {
  const g = buildModel(template, design);
  // bỏ các chi tiết chỉ để hiển thị, xoay sang hệ trục máy in (Z hướng lên)
  const remove: THREE.Object3D[] = [];
  g.traverse((o) => o.userData.visualOnly && remove.push(o));
  remove.forEach((o) => o.parent?.remove(o));
  g.rotation.x = Math.PI / 2;
  g.updateMatrixWorld(true);
  const data = new STLExporter().parse(g, { binary: true }) as DataView;
  disposeModel(g);
  const blob = new Blob([data.buffer as ArrayBuffer], { type: "model/stl" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
