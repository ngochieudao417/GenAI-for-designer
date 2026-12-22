import type { DesignState, TemplateId } from "@/lib/types";
import { TEMPLATES, colorLabel } from "@/lib/templates";

export function SpecList({ template, design }: { template: TemplateId; design: DesignState }) {
  const def = TEMPLATES[template];
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
      {def.params.map((p) => (
        <div key={p.key} className="flex justify-between gap-2">
          <dt className="truncate text-stone-500">{p.label}</dt>
          <dd className="shrink-0 font-medium tabular-nums text-stone-900">
            {p.kind === "range"
              ? `${design.params[p.key]} ${p.unit}`
              : p.kind === "toggle"
                ? design.params[p.key] ? "Có" : "Không"
                : p.options.find((o) => o.value === design.params[p.key])?.label}
          </dd>
        </div>
      ))}
      <div className="flex justify-between gap-2">
        <dt className="text-stone-500">Vật liệu</dt>
        <dd className="flex items-center gap-1.5 font-medium text-stone-900">
          <span className="h-3 w-3 rounded-full border border-black/10" style={{ background: design.color }} />
          {design.material} {colorLabel(design.color).toLowerCase()}
        </dd>
      </div>
    </dl>
  );
}
