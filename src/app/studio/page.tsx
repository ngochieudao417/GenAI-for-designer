"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CircleCheck, Download, History, Package, Pause, Rotate3d, SlidersHorizontal } from "lucide-react";
import ModelViewer from "@/components/ModelViewer";
import { ChatPanel } from "@/components/studio/ChatPanel";
import { DesignPanel, isDirty, useMetrics } from "@/components/studio/DesignPanel";
import { VersionList } from "@/components/studio/VersionList";
import { ApproveDialog } from "@/components/studio/ApproveDialog";
import { StatusBadge } from "@/components/StatusBadge";
import { useCurrentProject, useStore } from "@/lib/store";
import { TEMPLATES } from "@/lib/templates";
import { downloadStl } from "@/lib/exportStl";
import { fmtNum } from "@/lib/format";

export default function Studio() {
  const project = useCurrentProject();
  const { orders, approve, thinking } = useStore();
  const router = useRouter();
  const [tab, setTab] = useState<"params" | "versions">("params");
  const [spin, setSpin] = useState(false);
  const [approving, setApproving] = useState(false);
  const m = useMetrics(project);
  const dirty = isDirty(project);
  const order = orders.find((o) => o.id === project.orderId);
  const hasVersion = project.versions.length > 0;
  const canApprove = hasVersion && !dirty && project.status !== "approved" && !thinking;

  return (
    <div className="flex h-full flex-col lg:flex-row">
      {/* Chat */}
      <section className="order-2 flex min-h-[520px] flex-col border-stone-200 lg:order-1 lg:h-full lg:min-h-0 lg:w-[380px] lg:shrink-0 lg:border-r">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-stone-200/70 px-4">
          <span className="text-lg">{TEMPLATES[project.template].emoji}</span>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold text-stone-900">{project.title}</h1>
            <p className="text-[11px] text-stone-500">{TEMPLATES[project.template].name}</p>
          </div>
        </header>
        <div className="min-h-0 flex-1">
          <ChatPanel project={project} />
        </div>
      </section>

      {/* Viewer */}
      <section className="order-1 flex min-w-0 flex-col lg:order-2 lg:h-full lg:flex-1">
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-stone-200/70 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="rounded-md bg-stone-900 px-2 py-0.5 font-mono text-xs font-medium text-white">
              v{project.activeVersionN || "–"}
              {dirty && "*"}
            </span>
            <StatusBadge status={order ? order.status : project.status === "draft" ? "draft" : "revising"} />
          </div>
          <div className="flex items-center gap-2">
            {order ? (
              <Link
                href="/orders"
                className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-sm font-medium text-stone-800 hover:bg-stone-50"
              >
                <Package className="h-4 w-4" /> Xem đơn {order.code}
              </Link>
            ) : (
              <button
                disabled={!canApprove}
                onClick={() => setApproving(true)}
                title={dirty ? "Lưu thay đổi thành phiên bản trước khi duyệt" : undefined}
                className="flex items-center gap-1.5 rounded-lg bg-orange-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:bg-stone-300"
              >
                <CircleCheck className="h-4 w-4" /> Duyệt & đặt in
              </button>
            )}
          </div>
        </header>
        <div className="relative h-[52vh] min-h-[340px] lg:h-auto lg:flex-1">
          {hasVersion ? (
            <ModelViewer template={project.template} design={project.working} autoRotate={spin} />
          ) : (
            <div className="flex h-full items-center justify-center bg-[#f4f2ee]">
              <div className="text-center">
                <div className="mx-auto h-12 w-12 animate-spin rounded-xl border-2 border-orange-200 border-t-orange-600" />
                <p className="mt-3 text-sm text-stone-500">{thinking ?? "Đang dựng mô hình…"}</p>
              </div>
            </div>
          )}
          {hasVersion && (
            <>
              <div className="pointer-events-none absolute left-3 top-3 rounded-lg bg-white/85 px-2.5 py-1.5 text-xs text-stone-600 shadow-sm backdrop-blur">
                <span className="font-mono tabular-nums">
                  {fmtNum(m.size.x, 0)} × {fmtNum(m.size.y, 0)} × {fmtNum(m.size.z, 0)} mm
                </span>
                <span className="ml-2 text-stone-400">bàn in 220 × 220</span>
              </div>
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl bg-white/90 p-1 shadow-md backdrop-blur">
                <button
                  onClick={() => setSpin((s) => !s)}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                >
                  {spin ? <Pause className="h-3.5 w-3.5" /> : <Rotate3d className="h-3.5 w-3.5" />}
                  {spin ? "Dừng xoay" : "Tự xoay"}
                </button>
                <span className="h-4 w-px bg-stone-200" />
                <button
                  onClick={() => downloadStl(project.template, project.working, `${project.template}-v${project.activeVersionN}.stl`)}
                  className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                >
                  <Download className="h-3.5 w-3.5" /> Tải STL
                </button>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Right panel */}
      <aside className="order-3 flex flex-col border-stone-200 bg-[#faf8f4] lg:h-full lg:w-[320px] lg:shrink-0 lg:border-l">
        <div className="flex h-14 shrink-0 items-center gap-1 border-b border-stone-200/70 px-3">
          {(
            [
              ["params", "Thiết kế", SlidersHorizontal],
              ["versions", `Phiên bản (${project.versions.length})`, History],
            ] as const
          ).map(([k, label, Icon]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm transition ${
                tab === k ? "bg-stone-200/70 font-medium text-stone-900" : "text-stone-500 hover:text-stone-800"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
        <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
          {tab === "params" ? <DesignPanel project={project} /> : <VersionList project={project} />}
        </div>
      </aside>

      {approving && (
        <ApproveDialog
          project={project}
          onClose={() => setApproving(false)}
          onConfirm={(shopId, qty) => {
            const id = approve(shopId, qty);
            setApproving(false);
            if (id) router.push(`/orders#${id}`);
          }}
        />
      )}
    </div>
  );
}
