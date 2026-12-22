"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquareIcon, PackageCheckIcon, TruckIcon } from "@/components/icons";
import ModelViewer from "@/components/ModelViewer";
import { OrderTimeline } from "@/components/OrderTimeline";
import { StatusBadge } from "@/components/StatusBadge";
import { SpecList } from "@/components/SpecList";
import { PageHeader, Surface } from "@/components/page-frame";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { SHOPS } from "@/lib/mock";
import { TEMPLATES } from "@/lib/templates";
import { fmtDateTime, fmtHours, fmtNum, fmtVnd } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

type Filter = "all" | "active" | "done";
const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "active", label: "Đang xử lý" },
  { key: "done", label: "Hoàn tất" },
];

export default function Orders() {
  const { orders, advanceOrder, setCurrent } = useStore();
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    const h = window.location.hash.slice(1);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (h) setSelected(h);
  }, []);

  const list = orders.filter((o) => (filter === "all" ? true : filter === "done" ? o.status === "delivered" : o.status !== "delivered"));
  const order = orders.find((o) => o.id === selected) ?? list[0] ?? orders[0];
  const shop = SHOPS.find((s) => s.id === order?.shopId);

  const demoNext: Partial<Record<OrderStatus, [OrderStatus, string]>> = {
    sent: ["printing", "Xưởng đã nhận đơn và bắt đầu in (mô phỏng)"],
    printing: ["shipped", "Bàn giao GHN (mô phỏng)"],
  };

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <PageHeader>
        <span className="text-[13px] font-medium">Đơn hàng</span>
      </PageHeader>
      <Surface>
        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <div className="flex min-h-0 flex-col border-border/50 lg:w-[340px] lg:shrink-0 lg:border-r">
            <div className="px-4 pt-4">
              <div className="grid grid-cols-3 gap-0.5 rounded-lg bg-muted/70 p-0.5">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setFilter(f.key)}
                    className={cn(
                      "rounded-md px-2 py-1 text-[12px] transition-all",
                      filter === f.key ? "bg-background font-medium shadow-[var(--shadow-card)]" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            <ul className="scrollbar-thin space-y-1 overflow-y-auto p-2 lg:flex-1">
              {list.map((o) => (
                <li key={o.id}>
                  <button
                    onClick={() => setSelected(o.id)}
                    className={cn(
                      "w-full rounded-xl px-3 py-2.5 text-left transition-colors",
                      order?.id === o.id ? "bg-muted/70" : "hover:bg-muted/40",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[13px] font-medium">{o.title}</span>
                      <StatusBadge status={o.status} />
                    </div>
                    <p className="mt-1 text-[12px] text-muted-foreground">
                      <span className="font-mono">{o.code}</span> · {o.quantity} cái · {fmtVnd(o.price)}
                    </p>
                    <p className="text-[11px] text-muted-foreground/70">Cập nhật {fmtDateTime(o.events[o.events.length - 1].at)}</p>
                  </button>
                </li>
              ))}
              {list.length === 0 && <li className="px-3 py-8 text-center text-[13px] text-muted-foreground">Chưa có đơn nào.</li>}
            </ul>
          </div>

          {order && (
            <div className="scrollbar-thin min-w-0 flex-1 overflow-y-auto">
              <div className="mx-auto max-w-4xl p-4 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[12px] text-muted-foreground">{order.code}</p>
                    <h1 className="mt-0.5 text-xl font-semibold tracking-tight">{order.title}</h1>
                    <p className="mt-1 text-[13px] text-muted-foreground">
                      {TEMPLATES[order.template].name} · phiên bản {order.versionN} · {order.quantity} cái · {shop?.name}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {order.projectId && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setCurrent(order.projectId!);
                          router.push("/studio");
                        }}
                      >
                        <MessageSquareIcon /> Mở thiết kế
                      </Button>
                    )}
                    {order.status === "shipped" && (
                      <Button size="sm" onClick={() => advanceOrder(order.id, "delivered", { note: "Khách xác nhận đã nhận" })}>
                        <PackageCheckIcon /> Đã nhận hàng
                      </Button>
                    )}
                    {demoNext[order.status] && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="border border-dashed border-border text-muted-foreground"
                        title="Chỉ có trong prototype để mô phỏng bước tiếp theo"
                        onClick={() => {
                          const [s, note] = demoNext[order.status]!;
                          const tracking = `GHN-DEMO-${order.code.slice(3)}`;
                          advanceOrder(order.id, s, s === "shipped" ? { note: `${note} · mã ${tracking}`, tracking } : { note });
                        }}
                      >
                        Mô phỏng bước tiếp
                      </Button>
                    )}
                  </div>
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div className="h-64 overflow-hidden rounded-xl border border-border/50 bg-gradient-to-b from-muted/30 to-muted/70">
                      <ModelViewer template={order.template} design={order.design} compact autoRotate />
                    </div>
                    <SpecList template={order.template} design={order.design} />
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        ["Nhựa", `${fmtNum(order.grams, 0)} g`],
                        ["Thời gian in", fmtHours(order.hours)],
                        ["Đã thanh toán", fmtVnd(order.price)],
                      ].map(([k, v]) => (
                        <div key={k} className="rounded-lg bg-muted/50 px-2.5 py-2">
                          <p className="text-[11px] text-muted-foreground">{k}</p>
                          <p className="mt-0.5 text-[12.5px] font-medium tabular-nums">{v}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h2 className="mb-4 text-[11px] font-medium text-muted-foreground">Tiến độ đơn</h2>
                    <OrderTimeline order={order} />
                    {order.tracking && (
                      <div className="mt-6 flex items-center gap-3 rounded-xl border border-border/50 px-3 py-2.5">
                        <TruckIcon className="size-4 text-muted-foreground" />
                        <div>
                          <p className="text-[11px] text-muted-foreground">Mã vận đơn</p>
                          <p className="font-mono text-[13px] font-medium">{order.tracking}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Surface>
    </div>
  );
}
