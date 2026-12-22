"use client";

import { useMemo, useState } from "react";
import { CircleCheck, Minus, Plus, QrCode, Star, X } from "lucide-react";
import type { Project } from "@/lib/types";
import { SHOPS } from "@/lib/mock";
import { TEMPLATES, colorLabel } from "@/lib/templates";
import { computeMetrics } from "@/lib/geometry";
import { fmtHours, fmtNum, fmtVnd } from "@/lib/format";

/** Hoa văn trang trí giống mã QR. KHÔNG quét được, chỉ để minh họa vị trí mã VietQR. */
function FakeQr({ seed }: { seed: number }) {
  const cells = useMemo(() => {
    let s = seed || 1;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const n = 25;
    const out: boolean[] = [];
    for (let i = 0; i < n * n; i++) out.push(rnd() > 0.52);
    return out;
  }, [seed]);
  const n = 25;
  const finder = (x: number, y: number) =>
    [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="h-full w-full" shapeRendering="crispEdges">
      {cells.map((on, i) => {
        const x = i % n, y = Math.floor(i / n);
        if (finder(x, y) || !on) return null;
        return <rect key={i} x={x} y={y} width={1} height={1} fill="#1c1917" />;
      })}
      {[[0, 0], [n - 7, 0], [0, n - 7]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={7} height={7} fill="#1c1917" />
          <rect x={x + 1} y={y + 1} width={5} height={5} fill="#fff" />
          <rect x={x + 2} y={y + 2} width={3} height={3} fill="#1c1917" />
        </g>
      ))}
    </svg>
  );
}

export function ApproveDialog({
  project,
  onClose,
  onConfirm,
}: {
  project: Project;
  onClose: () => void;
  onConfirm: (shopId: string, qty: number) => void;
}) {
  const [shopId, setShopId] = useState(SHOPS[0].id);
  const [qty, setQty] = useState(1);
  const [step, setStep] = useState<"review" | "pay">("review");
  const v = project.versions.find((x) => x.n === project.activeVersionN)!;
  const m = useMemo(
    () => computeMetrics(project.template, { params: v.params, color: v.color, material: v.material }),
    [project.template, v],
  );
  const ship = 30000;
  const total = m.price * qty + ship;
  const def = TEMPLATES[project.template];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-stone-900/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
      <div className="animate-rise max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-[#faf8f4] shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-stone-900">{step === "review" ? "Duyệt thiết kế và đặt in" : "Thanh toán VietQR"}</h2>
            <p className="text-xs text-stone-500">
              {project.title} · phiên bản {v.n}
            </p>
          </div>
          <button onClick={onClose} className="rounded-md p-1.5 text-stone-500 hover:bg-stone-200" aria-label="Đóng">
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === "review" ? (
          <div className="space-y-5 px-5 py-5">
            <div className="rounded-xl border border-stone-200 bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Thông số chốt</p>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
                {def.params.map((p) => (
                  <div key={p.key} className="flex justify-between gap-2">
                    <dt className="text-stone-500">{p.label}</dt>
                    <dd className="font-medium text-stone-900">
                      {p.kind === "range"
                        ? `${v.params[p.key]} ${p.unit}`
                        : p.kind === "toggle"
                          ? v.params[p.key] ? "Có" : "Không"
                          : p.options.find((o) => o.value === v.params[p.key])?.label}
                    </dd>
                  </div>
                ))}
                <div className="flex justify-between gap-2">
                  <dt className="text-stone-500">Vật liệu</dt>
                  <dd className="font-medium text-stone-900">
                    {v.material} {colorLabel(v.color).toLowerCase()}
                  </dd>
                </div>
              </dl>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-stone-800">Chọn xưởng in</p>
              <div className="space-y-2">
                {SHOPS.map((s) => (
                  <label
                    key={s.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                      shopId === s.id ? "border-orange-400 bg-orange-50/50" : "border-stone-200 bg-white hover:border-stone-300"
                    }`}
                  >
                    <input type="radio" name="shop" className="accent-orange-600" checked={shopId === s.id} onChange={() => setShopId(s.id)} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-stone-900">{s.name}</p>
                      <p className="text-xs text-stone-500">
                        {s.city} · {s.printers}
                      </p>
                    </div>
                    <span className="flex items-center gap-0.5 text-xs text-stone-600">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {s.rating}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-stone-800">Số lượng</span>
              <div className="flex items-center rounded-lg border border-stone-200 bg-white">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-2 text-stone-600 hover:bg-stone-50" aria-label="Giảm">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-sm font-medium tabular-nums">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(20, q + 1))} className="p-2 text-stone-600 hover:bg-stone-50" aria-label="Tăng">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl bg-stone-100 p-4 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>In {qty} cái · {fmtNum(m.grams * qty, 0)} g · {fmtHours(m.hours * qty)}</span>
                <span className="tabular-nums">{fmtVnd(m.price * qty)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Phí giao hàng (ước tính)</span>
                <span className="tabular-nums">{fmtVnd(ship)}</span>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-2 font-semibold text-stone-900">
                <span>Tổng</span>
                <span className="tabular-nums">{fmtVnd(total)}</span>
              </div>
            </div>

            <button
              onClick={() => setStep("pay")}
              className="w-full rounded-xl bg-orange-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700"
            >
              Duyệt phiên bản {v.n} và thanh toán
            </button>
            <p className="text-center text-[11px] text-stone-400">Sau khi duyệt, thiết kế được khóa và file in gửi cho xưởng.</p>
          </div>
        ) : (
          <div className="space-y-5 px-5 py-6 text-center">
            <div className="mx-auto w-56 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
              <div className="relative aspect-square">
                <FakeQr seed={total} />
                <span className="absolute inset-0 m-auto flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow">
                  <QrCode className="h-5 w-5 text-orange-600" />
                </span>
              </div>
            </div>
            <div>
              <p className="text-2xl font-semibold tabular-nums text-stone-900">{fmtVnd(total)}</p>
              <p className="mt-1 text-xs text-stone-500">Nội dung chuyển khoản: PHAC {project.id.slice(-6).toUpperCase()}</p>
            </div>
            <p className="mx-auto max-w-sm rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Đây là mã minh họa, không quét được. Bản thật sẽ tạo mã VietQR qua payOS hoặc SePay và tự xác nhận khi tiền về.
            </p>
            <button
              onClick={() => onConfirm(shopId, qty)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
            >
              <CircleCheck className="h-4 w-4" />
              Mô phỏng: đã nhận tiền
            </button>
            <button onClick={() => setStep("review")} className="text-xs text-stone-500 hover:text-stone-800">
              Quay lại
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
