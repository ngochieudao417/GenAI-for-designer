import type { DesignState, TemplateId } from "@/lib/types";
import { TEMPLATES, colorLabel } from "@/lib/templates";

export function SpecList({ template, design }: { template: TemplateId; design: DesignState }) {
  const def = TEMPLATES[template];
  const rows: [string, React.ReactNode][] = def.params.map((p) => [
    p.label,
    p.kind === "range"
      ? `${design.params[p.key]} ${p.unit}`
      : p.kind === "toggle"
        ? design.params[p.key] ? "Có" : "Không"
        : p.options.find((o) => o.value === design.params[p.key])?.label,
  ]);
  rows.push([
    "Vật liệu",
    <span key="m" className="inline-flex items-center gap-1.5">
      <span className="size-2.5 rounded-full ring-1 ring-black/10" style={{ background: design.color }} />
      {design.material} {colorLabel(design.color).toLowerCase()}
    </span>,
  ]);
  return (
    <dl className="divide-y divide-border/50 rounded-xl border border-border/50 text-[13px]">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-center justify-between gap-3 px-3 py-2">
          <dt className="truncate text-muted-foreground">{k}</dt>
          <dd className="shrink-0 font-medium tabular-nums">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
