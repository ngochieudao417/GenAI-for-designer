"use client";

import { useMemo, useState } from "react";
import { CheckIcon, MinusIcon, PlusIcon, QrCodeIcon, StarIcon } from "@/components/icons";
import type { Project } from "@/lib/types";
import { SHOPS } from "@/lib/mock";
import { computeMetrics } from "@/lib/geometry";
import { fmtHours, fmtNum, fmtVnd } from "@/lib/format";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SpecList } from "@/components/SpecList";
import { cn } from "@/lib/utils";

/** Hoa văn trang trí giống mã QR. KHÔNG quét được, chỉ minh họa vị trí mã VietQR. */
function FakeQr({ seed }: { seed: number }) {
  const n = 25;
  const cells = useMemo(() => {
    let s = seed % 2147483646 || 1;
    const out: boolean[] = [];
    for (let i = 0; i < n * n; i++) {
      s = (s * 16807) % 2147483647;
      out.push(s / 2147483647 > 0.52);
    }
    return out;
  }, [seed]);
  const corners = [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ];
  const inFinder = (x: number, y: number) => corners.some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  return (
    <svg viewBox={`0 0 ${n} ${n}`} className="size-full" shapeRendering="crispEdges">
      {cells.map((on, i) => {
        const x = i % n;
        const y = Math.floor(i / n);
        return on && !inFinder(x, y) ? <rect key={i} x={x} y={y} width={1} height={1} fill="currentColor" /> : null;
      })}
      {corners.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width={7} height={7} fill="currentColor" />
          <rect x={x + 1} y={y + 1} width={5} height={5} fill="var(--background)" />
          <rect x={x + 2} y={y + 2} width={3} height={3} fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

export function ApproveDialog({
  project,
  open,
  onOpenChange,
  onConfirm,
}: {
  project: Project;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onConfirm: (shopId: string, qty: number) => void;
}) {
  const [shopId, setShopId] = useState(SHOPS[0].id);
  const [qty, setQty] = useState(1);
  const [step, setStep] = useState<"review" | "pay">("review");
  const v = project.versions.find((x) => x.n === project.activeVersionN);
  const design = useMemo(() => (v ? { params: v.params, color: v.color, material: v.material } : project.working), [v, project.working]);
  const m = useMemo(() => computeMetrics(project.template, design), [project.template, design]);
  const ship = 30000;
  const total = m.price * qty + ship;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o);
        if (!o) setStep("review");
      }}
    >
      <DialogContent className="max-h-[92dvh] gap-0 overflow-y-auto p-0 sm:max-w-[480px]">
        <DialogHeader className="border-b border-border/50 px-5 py-4 text-left">
          <DialogTitle className="text-[15px]">{step === "review" ? "Duyệt thiết kế và đặt in" : "Thanh toán VietQR"}</DialogTitle>
          <DialogDescription className="text-[12px]">
            {project.title} · phiên bản {v?.n}
          </DialogDescription>
        </DialogHeader>

        {step === "review" ? (
          <div className="space-y-5 px-5 py-5 text-[13px]">
            <SpecList template={project.template} design={design} />

            <div>
              <p className="mb-2 text-[12px] font-medium text-muted-foreground">Xưởng in</p>
              <div className="space-y-1.5">
                {SHOPS.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setShopId(s.id)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors",
                      shopId === s.id ? "border-foreground/40 bg-muted/40" : "border-border/60 hover:bg-muted/30",
                    )}
                  >
                    <span
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded-full border",
                        shopId === s.id ? "border-foreground bg-foreground text-background" : "border-border",
                      )}
                    >
                      {shopId === s.id && <CheckIcon className="size-2.5" weight="bold" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{s.name}</span>
                      <span className="block text-[12px] text-muted-foreground">
                        {s.city} · {s.printers}
                      </span>
                    </span>
                    <span className="flex items-center gap-0.5 text-[12px] text-muted-foreground">
                      <StarIcon className="size-3" weight="fill" />
                      {s.rating}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[12px] font-medium text-muted-foreground">Số lượng</span>
              <div className="flex items-center rounded-lg border border-border/60">
                <Button variant="ghost" size="icon-sm" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Giảm">
                  <MinusIcon />
                </Button>
                <span className="w-8 text-center font-medium tabular-nums">{qty}</span>
                <Button variant="ghost" size="icon-sm" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Tăng">
                  <PlusIcon />
                </Button>
              </div>
            </div>

            <div className="space-y-1.5 rounded-xl bg-muted/50 p-3.5">
              <div className="flex justify-between text-muted-foreground">
                <span>
                  In {qty} cái · {fmtNum(m.grams * qty, 0)} g · {fmtHours(m.hours * qty)}
                </span>
                <span className="tabular-nums">{fmtVnd(m.price * qty)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Giao hàng (ước tính)</span>
                <span className="tabular-nums">{fmtVnd(ship)}</span>
              </div>
              <div className="flex justify-between border-t border-border/60 pt-2 font-medium">
                <span>Tổng</span>
                <span className="tabular-nums">{fmtVnd(total)}</span>
              </div>
            </div>

            <Button className="h-10 w-full rounded-xl" onClick={() => setStep("pay")}>
              Duyệt phiên bản {v?.n} và thanh toán
            </Button>
            <p className="-mt-2 text-center text-[11px] text-muted-foreground/70">Sau khi duyệt, thiết kế được khóa và file in gửi cho xưởng.</p>
          </div>
        ) : (
          <div className="space-y-5 px-5 py-6 text-center">
            <div className="mx-auto w-52 rounded-2xl border border-border/60 bg-card p-4 text-foreground shadow-[var(--shadow-card)]">
              <div className="relative aspect-square">
                <FakeQr seed={total} />
                <span className="absolute inset-0 m-auto flex size-9 items-center justify-center rounded-lg bg-background shadow">
                  <QrCodeIcon className="size-4" />
                </span>
              </div>
            </div>
            <div>
              <p className="text-2xl font-semibold tracking-tight tabular-nums">{fmtVnd(total)}</p>
              <p className="mt-1 text-[12px] text-muted-foreground">Nội dung chuyển khoản: PHAC {project.id.slice(-6).toUpperCase()}</p>
            </div>
            <p className="mx-auto max-w-sm rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2 text-[12px] text-amber-700 dark:text-amber-400">
              Mã minh họa, không quét được. Bản thật tạo mã VietQR qua payOS hoặc SePay và tự xác nhận khi tiền về.
            </p>
            <Button className="h-10 w-full rounded-xl" onClick={() => onConfirm(shopId, qty)}>
              Mô phỏng: đã nhận tiền
            </Button>
            <button onClick={() => setStep("review")} className="text-[12px] text-muted-foreground hover:text-foreground">
              Quay lại
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
