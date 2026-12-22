"use client";

import { useMemo } from "react";
import { CircleCheckIcon, RotateCcwIcon, TriangleAlertIcon } from "@/components/icons";
import type { Material, Project } from "@/lib/types";
import { COLORS, TEMPLATES } from "@/lib/templates";
import { BED, computeMetrics } from "@/lib/geometry";
import { useStore } from "@/lib/store";
import { fmtHours, fmtNum, fmtVnd } from "@/lib/format";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function isDirty(p: Project) {
  const v = p.versions.find((x) => x.n === p.activeVersionN);
  if (!v) return false;
  return v.color !== p.working.color || v.material !== p.working.material || JSON.stringify(v.params) !== JSON.stringify(p.working.params);
}

export function useMetrics(p: Project) {
  return useMemo(() => computeMetrics(p.template, p.working), [p.template, p.working]);
}

function Section({ title, children, right }: { title: string; children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <section className="border-b border-border/50 px-4 py-4 last:border-0">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-[11px] font-medium text-muted-foreground">{title}</h3>
        {right}
      </div>
      {children}
    </section>
  );
}

function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  disabled,
}: {
  value: T;
  options: { value: T; label: React.ReactNode }[];
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid auto-cols-fr grid-flow-col gap-0.5 rounded-lg bg-muted/70 p-0.5">
      {options.map((o) => (
        <button
          key={String(o.value)}
          disabled={disabled}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-md px-2 py-1 text-[12px] transition-all disabled:opacity-50",
            value === o.value ? "bg-background font-medium text-foreground shadow-[var(--shadow-card)]" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function DesignInspector({ project }: { project: Project }) {
  const { setWorking, saveWorkingAsVersion, restoreVersion, thinking } = useStore();
  const def = TEMPLATES[project.template];
  const locked = project.status === "approved";
  const dirty = isDirty(project);
  const m = useMetrics(project);
  const wall = project.working.params[def.wallKey] as number;

  const checks = [
    { ok: true, label: "Mô hình kín", detail: "Không có cạnh hở" },
    { ok: m.fitsBed, label: "Vừa bàn in", detail: `${fmtNum(m.size.x, 0)} × ${fmtNum(m.size.y, 0)} × ${fmtNum(m.size.z, 0)} mm, bàn ${BED.x} × ${BED.y} × ${BED.z}` },
    { ok: wall >= 1, label: "Thành dày từ 1.0 mm", detail: wall >= 1 ? `${wall} mm` : `${wall} mm, dễ gãy hoặc in lỗi` },
    {
      ok: project.template !== "wall-hook",
      warn: true,
      label: project.template === "wall-hook" ? "Có phần treo lơ lửng" : "Không cần support",
      detail: project.template === "wall-hook" ? "Nên in nằm ngang hoặc bật support" : "In thẳng trên bàn",
    },
  ];

  return (
    <div className="text-[13px]">
      {dirty && !locked && (
        <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-border/50 bg-background/95 px-4 py-2.5 backdrop-blur">
          <span className="size-1.5 rounded-full bg-amber-500" />
          <span className="flex-1 text-[12px] text-muted-foreground">Có thay đổi chưa lưu</span>
          <Button size="icon-xs" variant="ghost" onClick={() => restoreVersion(project.activeVersionN)} title="Hoàn tác" aria-label="Hoàn tác">
            <RotateCcwIcon />
          </Button>
          <Button size="xs" onClick={saveWorkingAsVersion} disabled={!!thinking}>
            Lưu phiên bản
          </Button>
        </div>
      )}

      <Section title="Tham số">
        <div className="space-y-4">
          {def.params.map((p) => {
            const val = project.working.params[p.key];
            if (p.kind === "range") {
              const low = p.key === def.wallKey && (val as number) < 1;
              return (
                <div key={p.key}>
                  <div className="mb-2 flex items-baseline justify-between">
                    <span className="text-foreground/80">{p.label}</span>
                    <span className={cn("font-mono text-[12px] tabular-nums", low ? "text-destructive" : "text-foreground")}>
                      {val as number}
                      <span className="text-muted-foreground"> {p.unit}</span>
                    </span>
                  </div>
                  <Slider
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={[val as number]}
                    disabled={locked}
                    onValueChange={([v]) => setWorking({ params: { [p.key]: v } })}
                    aria-label={p.label}
                  />
                </div>
              );
            }
            if (p.kind === "toggle") {
              return (
                <label key={p.key} className="flex items-center justify-between">
                  <span className="text-foreground/80">{p.label}</span>
                  <Switch checked={Boolean(val)} disabled={locked} onCheckedChange={(c) => setWorking({ params: { [p.key]: c } })} />
                </label>
              );
            }
            return (
              <div key={p.key}>
                <p className="mb-2 text-foreground/80">{p.label}</p>
                <Segmented
                  value={val as number}
                  disabled={locked}
                  options={p.options}
                  onChange={(v) => setWorking({ params: { [p.key]: v } })}
                />
              </div>
            );
          })}
        </div>
      </Section>

      <Section title="Màu và vật liệu">
        <div className="mb-3 flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button
              key={c.value}
              title={c.label}
              aria-label={c.label}
              disabled={locked}
              onClick={() => setWorking({ color: c.value })}
              className={cn(
                "size-6 rounded-full ring-1 ring-black/10 transition-transform",
                project.working.color === c.value ? "ring-2 ring-foreground ring-offset-2 ring-offset-background" : "hover:scale-110",
              )}
              style={{ background: c.value }}
            />
          ))}
        </div>
        <Segmented<Material>
          value={project.working.material}
          disabled={locked}
          onChange={(v) => setWorking({ material: v })}
          options={[
            { value: "PLA", label: "PLA · dễ in" },
            { value: "PETG", label: "PETG · bền hơn" },
          ]}
        />
      </Section>

      <Section title="Kiểm tra in được">
        <ul className="space-y-2.5">
          {checks.map((c) => (
            <li key={c.label} className="flex gap-2.5">
              {c.ok ? (
                <CircleCheckIcon className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              ) : (
                <TriangleAlertIcon className={cn("mt-0.5 size-4 shrink-0", c.warn ? "text-amber-500" : "text-destructive")} />
              )}
              <div className="min-w-0">
                <p className="text-foreground/90">{c.label}</p>
                <p className="text-[12px] text-muted-foreground">{c.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Ước tính">
        <div className="grid grid-cols-3 gap-2">
          {[
            ["Nhựa", `${fmtNum(m.grams, 0)} g`],
            ["Thời gian", fmtHours(m.hours)],
            ["Giá / cái", fmtVnd(m.price)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-muted/50 px-2.5 py-2">
              <p className="text-[11px] text-muted-foreground">{k}</p>
              <p className="mt-0.5 text-[12.5px] font-medium tabular-nums">{v}</p>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed text-muted-foreground/70">
          Số mô phỏng từ thể tích mô hình, chưa gồm ship. Bản thật lấy từ slicer.
        </p>
      </Section>
    </div>
  );
}
