import type { Params, TemplateId, DesignState } from "./types";

export type ParamDef =
  | {
      key: string;
      label: string;
      kind: "range";
      min: number;
      max: number;
      step: number;
      unit: string;
      hint?: string;
    }
  | { key: string; label: string; kind: "toggle"; hint?: string }
  | {
      key: string;
      label: string;
      kind: "select";
      options: { value: number; label: string }[];
    };

export interface TemplateDef {
  id: TemplateId;
  name: string;
  short: string;
  emoji: string;
  params: ParamDef[];
  defaults: Params;
  /** key of the param that acts as the minimum wall / thickness for checks */
  wallKey: string;
}

export const COLORS: { value: string; label: string }[] = [
  { value: "#52525b", label: "Than chì" },
  { value: "#f97316", label: "Cam" },
  { value: "#f5f5f4", label: "Trắng" },
  { value: "#27272a", label: "Đen" },
  { value: "#64748b", label: "Xám" },
  { value: "#0ea5e9", label: "Xanh dương" },
  { value: "#10b981", label: "Xanh lá" },
  { value: "#e11d48", label: "Đỏ" },
];

export const colorLabel = (hex: string) =>
  COLORS.find((c) => c.value === hex)?.label ?? hex;

export const TEMPLATES: Record<TemplateId, TemplateDef> = {
  "phone-stand": {
    id: "phone-stand",
    name: "Giá đỡ điện thoại",
    short: "Giá đỡ",
    emoji: "📱",
    wallKey: "thickness",
    params: [
      { key: "width", label: "Độ rộng", kind: "range", min: 60, max: 120, step: 1, unit: "mm" },
      { key: "depth", label: "Chiều sâu đế", kind: "range", min: 70, max: 130, step: 1, unit: "mm" },
      { key: "backHeight", label: "Chiều cao tựa lưng", kind: "range", min: 60, max: 140, step: 1, unit: "mm" },
      { key: "angle", label: "Góc nghiêng", kind: "range", min: 50, max: 80, step: 1, unit: "°" },
      { key: "thickness", label: "Độ dày thành", kind: "range", min: 0.6, max: 8, step: 0.2, unit: "mm", hint: "Tối thiểu 1.0 mm cho FDM" },
      { key: "lip", label: "Gờ chặn trước", kind: "range", min: 6, max: 20, step: 1, unit: "mm" },
      { key: "cableSlot", label: "Khe luồn cáp sạc", kind: "toggle" },
    ],
    defaults: { width: 80, depth: 90, backHeight: 100, angle: 65, thickness: 4, lip: 10, cableSlot: true },
  },
  "pen-holder": {
    id: "pen-holder",
    name: "Hộp đựng bút",
    short: "Hộp bút",
    emoji: "✏️",
    wallKey: "wall",
    params: [
      { key: "diameter", label: "Đường kính", kind: "range", min: 50, max: 110, step: 1, unit: "mm" },
      { key: "height", label: "Chiều cao", kind: "range", min: 60, max: 140, step: 1, unit: "mm" },
      { key: "wall", label: "Độ dày thành", kind: "range", min: 0.6, max: 5, step: 0.2, unit: "mm", hint: "Tối thiểu 1.0 mm cho FDM" },
      { key: "base", label: "Độ dày đáy", kind: "range", min: 1.5, max: 6, step: 0.5, unit: "mm" },
      {
        key: "sides",
        label: "Kiểu thân",
        kind: "select",
        options: [
          { value: 6, label: "Lục giác" },
          { value: 8, label: "Bát giác" },
          { value: 64, label: "Tròn" },
        ],
      },
    ],
    defaults: { diameter: 75, height: 100, wall: 2.4, base: 3, sides: 6 },
  },
  "wall-hook": {
    id: "wall-hook",
    name: "Móc treo tường",
    short: "Móc treo",
    emoji: "🪝",
    wallKey: "thickness",
    params: [
      { key: "plateHeight", label: "Chiều cao tấm", kind: "range", min: 50, max: 120, step: 1, unit: "mm" },
      { key: "plateWidth", label: "Bề ngang tấm", kind: "range", min: 20, max: 50, step: 1, unit: "mm" },
      { key: "reach", label: "Độ vươn móc", kind: "range", min: 20, max: 60, step: 1, unit: "mm" },
      { key: "thickness", label: "Độ dày", kind: "range", min: 0.6, max: 10, step: 0.2, unit: "mm", hint: "Tối thiểu 1.0 mm cho FDM" },
      {
        key: "holes",
        label: "Số lỗ vít",
        kind: "select",
        options: [
          { value: 1, label: "1 lỗ" },
          { value: 2, label: "2 lỗ" },
          { value: 3, label: "3 lỗ" },
        ],
      },
    ],
    defaults: { plateHeight: 80, plateWidth: 30, reach: 35, thickness: 6, holes: 2 },
  },
  "spur-gear": {
    id: "spur-gear",
    name: "Bánh răng trụ",
    short: "Bánh răng",
    emoji: "⚙️",
    wallKey: "thickness",
    params: [
      { key: "teeth", label: "Số răng", kind: "range", min: 8, max: 60, step: 1, unit: "răng" },
      { key: "module", label: "Module", kind: "range", min: 1, max: 3, step: 0.25, unit: "mm" },
      { key: "thickness", label: "Bề dày", kind: "range", min: 3, max: 20, step: 0.5, unit: "mm" },
      { key: "bore", label: "Đường kính lỗ trục", kind: "range", min: 2, max: 12, step: 0.5, unit: "mm" },
    ],
    defaults: { teeth: 20, module: 2, thickness: 6, bore: 5 },
  },
};

export function guessTemplate(prompt: string): TemplateId {
  const p = prompt.toLowerCase();
  if (/(bánh răng|banh rang|gear|nhông|nhong)/.test(p)) return "spur-gear";
  if (/(bút|but|pen|cốc|cup|lọ)/.test(p)) return "pen-holder";
  if (/(móc|moc|hook|treo)/.test(p)) return "wall-hook";
  return "phone-stand";
}

const n = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

/** Pseudo build123d code that the real agent would generate on the server. */
export function generateCode(template: TemplateId, d: DesignState): string {
  const p = d.params as Record<string, number & boolean>;
  if (template === "phone-stand") {
    return `from build123d import *

# Tham số do agent sinh ra – khách chỉnh bằng chat hoặc thanh kéo
W, D, H = ${n(p.width)}, ${n(p.depth)}, ${n(p.backHeight)}   # mm
ANGLE   = ${n(p.angle)}        # độ so với mặt bàn
T       = ${n(p.thickness)}       # độ dày thành
LIP     = ${n(p.lip)}
SLOT    = ${p.cableSlot ? "True" : "False"}

with BuildPart() as stand:
    Box(W, D, T, align=(Align.CENTER, Align.CENTER, Align.MIN))
    with Locations((0, D/2 - T/2, T)):
        Box(W, T, LIP, align=(Align.CENTER, Align.CENTER, Align.MIN))
    with Locations(Location((0, D/2 - T - 18, T), (ANGLE - 90, 0, 0))):
        Box(W, T, H, align=(Align.CENTER, Align.CENTER, Align.MIN))
    if SLOT:
        with Locations((0, D/2 - T/2, T)):
            Box(14, T * 2, LIP, mode=Mode.SUBTRACT,
                align=(Align.CENTER, Align.CENTER, Align.MIN))
    fillet(stand.edges().filter_by(Axis.Y), radius=T * 0.4)

export_stl(stand.part, "phone_stand.stl")`;
  }
  if (template === "pen-holder") {
    return `from build123d import *

DIA, H  = ${n(p.diameter)}, ${n(p.height)}   # mm
WALL    = ${n(p.wall)}
BASE    = ${n(p.base)}
SIDES   = ${p.sides}          # 64 = gần như tròn

with BuildPart() as cup:
    with BuildSketch():
        RegularPolygon(DIA / 2, SIDES)
    extrude(amount=H)
    top = cup.faces().sort_by(Axis.Z)[-1]
    offset(amount=-WALL, openings=top)
    # đảm bảo đáy đủ dày
    with Locations((0, 0, 0)):
        with BuildSketch():
            RegularPolygon(DIA / 2 - WALL, SIDES)
        extrude(amount=BASE)

export_stl(cup.part, "pen_holder.stl")`;
  }
  if (template === "spur-gear") {
    return `from build123d import *
from bd_warehouse.gear import SpurGear

TEETH   = ${p.teeth}
MODULE  = ${n(p.module)}      # mm
T       = ${n(p.thickness)}       # bề dày
BORE    = ${n(p.bore)}       # lỗ trục

with BuildPart() as gear:
    SpurGear(module=MODULE, tooth_count=TEETH, pressure_angle=20, root_fillet=MODULE * 0.25, thickness=T)
    Hole(radius=BORE / 2)

export_stl(gear.part, "spur_gear.stl")`;
  }
  return `from build123d import *

PH, PW  = ${n(p.plateHeight)}, ${n(p.plateWidth)}   # mm
REACH   = ${n(p.reach)}
T       = ${n(p.thickness)}
HOLES   = ${p.holes}

with BuildPart() as hook:
    Box(PW, T, PH, align=(Align.CENTER, Align.MIN, Align.MIN))
    with BuildLine(Plane.YZ) as path:
        CenterArc((T + REACH/2, PH * 0.35), REACH/2, 180, 180)
    with BuildSketch(Plane.XZ.shift_origin((0, T, PH * 0.35))):
        Circle(T / 2)
    sweep(path=path)
    with Locations(*[(0, 0, PH * 0.55 + PH * 0.4 * (i + 0.5) / HOLES)
                     for i in range(HOLES)]):
        CounterSinkHole(radius=2, counter_sink_radius=4)

export_stl(hook.part, "wall_hook.stl")`;
}
