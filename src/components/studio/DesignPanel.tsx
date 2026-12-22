"use client";

import { useMemo } from "react";
import { CircleCheck, RotateCcw, Save, TriangleAlert } from "lucide-react";
import type { Material, Project } from "@/lib/types";
import { COLORS, TEMPLATES } from "@/lib/templates";
import { BED, computeMetrics } from "@/lib/geometry";
import { useStore } from "@/lib/store";
import { fmtHours, fmtNum, fmtVnd } from "@/lib/format";

export function isDirty(p: Project) {
  const v = p.versions.find((x) => x.n === p.activeVersionN);
  if (!v) return false;
  return (
    v.color !== p.working.color ||
    v.material !== p.working.material ||
    JSON.stringify(v.params) !== JSON.stringify(p.working.params)
  );
}

export function useMetrics(p: Project) {
  return useMemo(() => computeMetrics(p.template, p.working), [p.template, p.working]);
}

function Section({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section className="border-b border-stone-200/70 px-4 py-4 last:border-0">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">{title}</h3>
        {right}
      </div>
      {children}
    </section>
  );
}

export function DesignPanel({ project }: { project: Project }) {
  const { setWorking, saveWorkingAsVersion, restoreVersion, thinking } = useStore();
  const def = TEMPLATES[project.template];
  const locked = project.status === "approved";
  const dirty = isDirty(project);
  const m = useMetrics(project);
  const wall = project.working.params[def.wallKey] as number;

  const checks = [
    { ok: true, label: "Mô hình kín (watertight)", detail: "Không có cạnh hở" },
    { ok: m.fitsBed, label: "Vừa bàn in", detail: `${fmtNum(m.size.x, 0)} × ${fmtNum(m.size.y, 0)} × ${fmtNum(m.size.z, 0)} mm trong ${BED.x} × ${BED.y} × ${BED.z}` },
    { ok: wall >= 1, label: "Độ dày thành ≥ 1.0 mm", detail: wall >= 1 ? `${wall} mm` : `${wall} mm, dễ gãy hoặc in lỗi` },
    {
      ok: project.template !== "wall-hook",
      warnOnly: true,
      label: project.template === "wall-hook" ? "Có phần treo lơ lửng" : "Không cần support",
      detail: project.template === "wall-hook" ? "Nên in nằm ngang hoặc bật support" : "In thẳng trên bàn",
    },
  ];

  return (
    <div className="divide-y-0">
      <Section
        title="Tham số"
        right={
          dirty && !locked ? (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">Chưa lưu</span>
          ) : null
        }
      >
        <div className="space-y-4">
          {def.params.map((p) => {
            const val = project.working.params[p.key];
            if (p.kind === "range") {
              return (
                <label key={p.key} className="block">
                  <div className="mb-1 flex items-baseline justify-between text-sm">
                    <span className="text-stone-700">{p.label}</span>
                    <span className={`font-mono text-xs tabular-nums ${p.key === def.wallKey && (val as number) < 1 ? "text-red-600" : "text-stone-900"}`}>
                      {val as number} {p.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={val as number}
                    disabled={locked}
                    onChange={(e) => setWorking({ params: { [p.key]: +e.target.value } })}
                    className="w-full disabled:opacity-50"
                  />
                  {p.hint && <p className="mt-0.5 text-[11px] text-stone-400">{p.hint}</p>}
                </label>
              );
            }
            if (p.kind === "toggle") {
              return (
                <label key={p.key} className="flex cursor-pointer items-center justify-between text-sm">
                  <span className="text-stone-700">{p.label}</span>
                  <button
                    type="button"
                    disabled={locked}
                    onClick={() => setWorking({ params: { [p.key]: !val } })}
                    className={`relative h-5 w-9 rounded-full transition disabled:opacity-50 ${val ? "bg-orange-600" : "bg-stone-300"}`}
                    aria-pressed={Boolean(val)}
                  >
                    <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${val ? "left-[18px]" : "left-0.5"}`} />
                  </button>
                </label>
              );
            }
            return (
              <div key={p.key}>
                <p className="mb-1.5 text-sm text-stone-700">{p.label}</p>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-stone-100 p-1">
                  {p.options.map((o) => (
                    <button
                      key={o.value}
                      disabled={locked}
                      onClick={() => setWorking({ params: { [p.key]: o.value } })}
                      className={`rounded-md px-2 py-1 text-xs transition ${val === o.value ? "bg-white font-medium text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"}`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {dirty && !locked && (
          <div className="mt-4 flex gap-2">
            <button
              onClick={saveWorkingAsVersion}
              disabled={!!thinking}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-stone-800"
            >
              <Save className="h-4 w-4" /> Lưu phiên bản mới
            </button>
            <button
              onClick={() => restoreVersion(project.activeVersionN)}
              title="Bỏ thay đổi"
              className="rounded-lg border border-stone-200 bg-white px-2.5 text-stone-600 hover:bg-stone-50"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        )}
      </Section>

      <Section title="Màu & vật liệu">
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button
              key={c.value}
              title={c.label}
              disabled={locked}
              onClick={() => setWorking({ color: c.value })}
              className={`h-7 w-7 rounded-full border border-black/10 transition ${project.working.color === c.value ? "ring-2 ring-orange-500 ring-offset-2 ring-offset-[#faf8f4]" : "hover:scale-110"}`}
              style={{ background: c.value }}
            />
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-stone-100 p-1">
          {(["PLA", "PETG"] as Material[]).map((mat) => (
            <button
              key={mat}
              disabled={locked}
              onClick={() => setWorking({ material: mat })}
              className={`rounded-md px-2 py-1.5 text-xs transition ${project.working.material === mat ? "bg-white font-medium text-stone-900 shadow-sm" : "text-stone-500"}`}
            >
              {mat}
              <span className="ml-1 text-stone-400">{mat === "PLA" ? "· dễ in" : "· bền, chịu nhiệt"}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Kiểm tra in được">
        <ul className="space-y-2">
          {checks.map((c) => (
            <li key={c.label} className="flex gap-2 text-sm">
              {c.ok ? (
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <TriangleAlert className={`mt-0.5 h-4 w-4 shrink-0 ${c.warnOnly ? "text-amber-500" : "text-red-500"}`} />
              )}
              <div>
                <p className="text-stone-800">{c.label}</p>
                <p className="text-xs text-stone-500">{c.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Ước tính">
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2.5 text-sm">
          <div>
            <dt className="text-xs text-stone-500">Nhựa</dt>
            <dd className="font-medium tabular-nums text-stone-900">{fmtNum(m.grams, 0)} g</dd>
          </div>
          <div>
            <dt className="text-xs text-stone-500">Thời gian in</dt>
            <dd className="font-medium tabular-nums text-stone-900">{fmtHours(m.hours)}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs text-stone-500">Giá dự kiến / cái (chưa gồm ship)</dt>
            <dd className="text-lg font-semibold tabular-nums text-stone-900">{fmtVnd(m.price)}</dd>
          </div>
        </dl>
        <p className="mt-2 text-[11px] leading-relaxed text-stone-400">
          Số liệu mô phỏng từ thể tích mô hình. Bản thật sẽ lấy từ slicer CLI.
        </p>
      </Section>
    </div>
  );
}
