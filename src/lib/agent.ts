import type { DesignState, TemplateId } from "./types";
import { COLORS, TEMPLATES, colorLabel } from "./templates";

export interface AgentResult {
  next: DesignState | null;
  text: string;
  changes: string[];
}

const w = (src: string) => new RegExp(`(?<!\\p{L})(?:${src})(?!\\p{L})`, "u");
const COLOR_WORDS: [RegExp, string][] = [
  [w("đen|den"), "#27272a"],
  [w("trắng|trang"), "#f5f5f4"],
  [w("cam"), "#f97316"],
  [w("xám|xam|ghi"), "#64748b"],
  [w("xanh dương|xanh duong|xanh biển|xanh bien"), "#0ea5e9"],
  [w("xanh lá|xanh la"), "#10b981"],
  [w("đỏ"), "#e11d48"],
];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const round = (v: number, step: number) => Math.round(v / step) * step;

/**
 * Agent giả lập: đọc góp ý tiếng Việt bằng luật đơn giản.
 * Bản thật sẽ gọi LLM để sửa mã build123d rồi chạy trên server.
 */
export function mockAgent(template: TemplateId, cur: DesignState, input: string): AgentResult {
  const t = input.toLowerCase();
  const def = TEMPLATES[template];
  const params = { ...cur.params };
  let color = cur.color;
  let material = cur.material;
  const changes: string[] = [];

  const ranges = Object.fromEntries(
    def.params.filter((p) => p.kind === "range").map((p) => [p.key, p]),
  ) as Record<string, Extract<(typeof def.params)[number], { kind: "range" }>>;

  const scale = (key: string, f: number) => {
    const r = ranges[key];
    if (!r) return;
    const before = params[key] as number;
    const after = clamp(round(before * f, r.step), r.min, r.max);
    if (after !== before) {
      params[key] = after;
      changes.push(`${r.label} ${before} → ${after} ${r.unit}`);
    }
  };
  const add = (key: string, d: number) => {
    const r = ranges[key];
    if (!r) return;
    const before = params[key] as number;
    const after = clamp(+(before + d).toFixed(1), r.min, r.max);
    if (after !== before) {
      params[key] = after;
      changes.push(`${r.label} ${before} → ${after} ${r.unit}`);
    }
  };

  const widthKey = template === "phone-stand" ? "width" : template === "pen-holder" ? "diameter" : "plateWidth";
  const heightKey = template === "phone-stand" ? "backHeight" : template === "pen-holder" ? "height" : "plateHeight";
  const wallKey = def.wallKey;

  if (/(rộng hơn|to hơn|lớn hơn|rong hon|to hon)/.test(t)) scale(widthKey, 1.15);
  if (/(hẹp hơn|nhỏ hơn|nho hon|hep hon)/.test(t)) scale(widthKey, 0.87);
  if (/(cao hơn|dài hơn|cao hon)/.test(t)) scale(heightKey, 1.15);
  if (/(thấp hơn|ngắn hơn|thap hon)/.test(t)) scale(heightKey, 0.87);
  if (/(dày hơn|chắc|cứng|day hon|chac)/.test(t)) add(wallKey, template === "pen-holder" ? 0.6 : 1);
  if (/(mỏng hơn|nhẹ hơn|mong hon|tiết kiệm)/.test(t)) add(wallKey, template === "pen-holder" ? -0.6 : -1);

  if (template === "phone-stand") {
    const deg = t.match(/(\d{2})\s*(độ|°)/);
    if (deg) {
      const before = params.angle as number;
      const after = clamp(+deg[1], 50, 80);
      if (after !== before) {
        params.angle = after;
        changes.push(`Góc nghiêng ${before}° → ${after}°`);
      }
    } else if (/(dựng đứng|đứng hơn|thẳng hơn)/.test(t)) add("angle", 5);
    else if (/(ngả|nằm hơn|nghiêng hơn)/.test(t)) add("angle", -5);
    if (/(bỏ khe|không cần khe|khong can khe)/.test(t) && params.cableSlot) {
      params.cableSlot = false;
      changes.push("Bỏ khe luồn cáp");
    } else if (/(khe|cáp|sạc|cap|sac)/.test(t) && !params.cableSlot) {
      params.cableSlot = true;
      changes.push("Thêm khe luồn cáp 14 mm");
    }
  }
  if (template === "pen-holder") {
    const map: [RegExp, number, string][] = [
      [/(lục giác|luc giac)/, 6, "Lục giác"],
      [/(bát giác|bat giac)/, 8, "Bát giác"],
      [/(tròn|tron)/, 64, "Tròn"],
    ];
    for (const [re, v, label] of map) {
      if (re.test(t) && params.sides !== v) {
        params.sides = v;
        changes.push(`Kiểu thân → ${label}`);
      }
    }
  }
  if (template === "wall-hook") {
    if (/(vươn|sâu hơn|xa hơn)/.test(t)) scale("reach", 1.25);
    const holes = t.match(/(\d)\s*lỗ/);
    if (holes) {
      const v = clamp(+holes[1], 1, 3);
      if (v !== params.holes) {
        changes.push(`Số lỗ vít ${params.holes} → ${v}`);
        params.holes = v;
      }
    }
  }

  for (const [re, hex] of COLOR_WORDS) {
    if (re.test(t) && hex !== color) {
      changes.push(`Màu ${colorLabel(color).toLowerCase()} → ${colorLabel(hex).toLowerCase()}`);
      color = hex;
      break;
    }
  }
  if (/petg/.test(t) && material !== "PETG") {
    material = "PETG";
    changes.push("Vật liệu PLA → PETG");
  } else if (w("pla").test(t) && material !== "PLA") {
    material = "PLA";
    changes.push("Vật liệu PETG → PLA");
  }

  if (changes.length === 0) {
    return {
      next: null,
      changes: [],
      text:
        "Mình chưa rõ bạn muốn sửa phần nào. Bạn thử nói cụ thể hơn, ví dụ “rộng hơn”, “nghiêng 60 độ”, “dày hơn cho chắc”, “màu đen” hoặc “dùng PETG”. Bạn cũng có thể kéo thanh tham số bên phải.",
    };
  }

  const wall = params[wallKey] as number;
  const warn = wall < 1 ? " Lưu ý: thành dưới 1.0 mm có thể in không chắc trên máy FDM." : "";
  return {
    next: { params, color, material },
    changes,
    text: `Đã cập nhật theo góp ý của bạn và chạy lại kiểm tra in.${warn} Xem bản mới bên cạnh nhé.`,
  };
}

export function firstDesignText(template: TemplateId) {
  const def = TEMPLATES[template];
  return `Mình chọn mẫu “${def.name}” và dựng bản đầu với thông số chuẩn. Mô hình kín, vừa bàn in 220 × 220 mm. Bạn cứ góp ý bằng lời hoặc kéo thanh tham số, mình sẽ sửa.`;
}

export const COLOR_OPTIONS = COLORS;
