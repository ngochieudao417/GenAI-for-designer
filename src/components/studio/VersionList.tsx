"use client";

import { Bot, User } from "lucide-react";
import type { Project } from "@/lib/types";
import { useStore } from "@/lib/store";
import { fmtDateTime } from "@/lib/format";

export function VersionList({ project }: { project: Project }) {
  const { restoreVersion } = useStore();
  const list = [...project.versions].reverse();
  if (!list.length) return <p className="px-4 py-6 text-sm text-stone-500">Agent đang dựng phiên bản đầu tiên…</p>;
  return (
    <ol className="space-y-1 p-3">
      {list.map((v) => {
        const active = v.n === project.activeVersionN;
        return (
          <li key={v.id}>
            <button
              onClick={() => restoreVersion(v.n)}
              className={`flex w-full gap-3 rounded-xl border p-3 text-left transition ${
                active ? "border-orange-300 bg-orange-50/60" : "border-transparent hover:bg-stone-100"
              }`}
            >
              <span
                className="mt-0.5 h-8 w-8 shrink-0 rounded-lg border border-black/10"
                style={{ background: `linear-gradient(135deg, ${v.color}, ${v.color}cc)` }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-stone-900">v{v.n}</span>
                  <span className="text-[11px] tabular-nums text-stone-400">{fmtDateTime(v.createdAt)}</span>
                </div>
                <p className="truncate text-xs text-stone-600">{v.note}</p>
                <p className="mt-1 flex items-center gap-1 text-[11px] text-stone-400">
                  {v.author === "agent" ? <Bot className="h-3 w-3" /> : <User className="h-3 w-3" />}
                  {v.author === "agent" ? "Agent sửa theo chat" : "Bạn chỉnh tay"} · {v.material}
                  {project.status === "approved" && active && <span className="ml-1 font-medium text-emerald-600">· Đã duyệt</span>}
                </p>
              </div>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
