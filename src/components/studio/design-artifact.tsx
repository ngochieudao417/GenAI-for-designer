"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, DownloadIcon, PauseIcon, Rotate3dIcon, SlidersHorizontalIcon, XIcon } from "@/components/icons";
import ModelViewer from "@/components/ModelViewer";
import { DesignInspector, isDirty, useMetrics } from "@/components/studio/design-inspector";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useStore } from "@/lib/store";
import { TEMPLATES } from "@/lib/templates";
import { downloadStl } from "@/lib/exportStl";
import { fmtNum, fmtTime } from "@/lib/format";
import type { Order, Project } from "@/lib/types";
import { cn } from "@/lib/utils";

function IconAction({ label, onClick, children, active }: { label: string; onClick: () => void; children: React.ReactNode; active?: boolean }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" onClick={onClick} aria-label={label} className={cn(active && "bg-muted text-foreground")}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function DesignArtifact({
  project,
  order,
  onClose,
  onApprove,
  onOpenOrder,
}: {
  project: Project;
  order?: Order;
  onClose: () => void;
  onApprove: () => void;
  onOpenOrder: () => void;
}) {
  const { restoreVersion, restoreAsLatest, thinking } = useStore();
  const [spin, setSpin] = useState(false);
  const [inspector, setInspector] = useState(true);
  const def = TEMPLATES[project.template];
  const m = useMetrics(project);
  const dirty = isDirty(project);
  const total = project.versions.length;
  const n = project.activeVersionN;
  const current = project.versions.find((v) => v.n === n);
  const viewingOld = n < total && !dirty;
  const canApprove = total > 0 && !dirty && project.status !== "approved" && !thinking;

  return (
    <div className="flex h-full min-w-0 flex-col bg-background">
      <div className="flex h-[calc(3.5rem+1px)] shrink-0 items-center justify-between gap-2 border-b border-border/50 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Đóng mẫu 3D">
            <XIcon />
          </Button>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold leading-tight tracking-tight">{def.name}</p>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
              {thinking ? (
                <span className="flex items-center gap-1.5">
                  <span className="size-1.5 animate-pulse rounded-full bg-amber-500" />
                  Đang cập nhật
                </span>
              ) : current ? (
                <span>Cập nhật {fmtTime(current.createdAt)}</span>
              ) : null}
              <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium tabular-nums">
                v{n || "–"}
                {dirty && "*"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          <IconAction label={spin ? "Dừng xoay" : "Tự xoay"} onClick={() => setSpin((s) => !s)} active={spin}>
            {spin ? <PauseIcon /> : <Rotate3dIcon />}
          </IconAction>
          <IconAction label="Tải file STL" onClick={() => downloadStl(project.template, project.working, `${project.template}-v${n}.stl`)}>
            <DownloadIcon />
          </IconAction>
          <IconAction label={inspector ? "Ẩn bảng tham số" : "Hiện bảng tham số"} onClick={() => setInspector((s) => !s)} active={inspector}>
            <SlidersHorizontalIcon />
          </IconAction>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
        <div className="relative min-h-[300px] flex-1 bg-gradient-to-b from-muted/30 to-muted/70">
          {total > 0 ? (
            <ModelViewer template={project.template} design={project.working} autoRotate={spin} />
          ) : (
            <div className="flex h-full items-center justify-center text-[13px] text-muted-foreground">{thinking ?? "Đang dựng mô hình…"}</div>
          )}
          {total > 0 && (
            <div className="pointer-events-none absolute top-3 left-3 rounded-lg border border-border/50 bg-background/80 px-2 py-1 font-mono text-[11px] text-muted-foreground backdrop-blur">
              {fmtNum(m.size.x, 0)} × {fmtNum(m.size.y, 0)} × {fmtNum(m.size.z, 0)} mm
            </div>
          )}
        </div>
        {inspector && (
          <aside className="scrollbar-thin max-h-[45%] shrink-0 overflow-y-auto border-t border-border/50 xl:max-h-none xl:w-[300px] xl:border-t-0 xl:border-l">
            <DesignInspector project={project} />
          </aside>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border/50 bg-background px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => restoreVersion(n - 1)}
              disabled={n <= 1}
              aria-label="Phiên bản trước"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            <span className="min-w-[4.5rem] text-center text-xs tabular-nums text-muted-foreground">
              {n || 0} / {total}
            </span>
            <button
              onClick={() => restoreVersion(n + 1)}
              disabled={n >= total}
              aria-label="Phiên bản sau"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronRightIcon className="size-4" />
            </button>
          </div>
          <p className="hidden truncate text-xs text-muted-foreground md:block">
            {viewingOld ? "Bạn đang xem phiên bản cũ" : current?.note}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          {viewingOld && project.status !== "approved" && (
            <Button variant="outline" onClick={() => restoreAsLatest(n)}>
              Khôi phục bản này
            </Button>
          )}
          {order ? (
            <Button onClick={onOpenOrder}>Xem đơn {order.code}</Button>
          ) : (
            <Button onClick={onApprove} disabled={!canApprove} title={dirty ? "Lưu thay đổi thành phiên bản trước khi duyệt" : undefined}>
              Duyệt và đặt in
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
