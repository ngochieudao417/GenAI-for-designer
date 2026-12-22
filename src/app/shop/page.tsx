"use client";

import { useState } from "react";
import { BanIcon, CheckIcon, ChevronDownIcon, DownloadIcon, FactoryIcon, InboxIcon, PrinterIcon, TruckIcon, XIcon } from "@/components/icons";
import ModelViewer from "@/components/ModelViewer";
import { SpecList } from "@/components/SpecList";
import { StatusBadge } from "@/components/StatusBadge";
import { PageHeader, Surface } from "@/components/page-frame";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useStore } from "@/lib/store";
import { SHOPS } from "@/lib/mock";
import { downloadStl } from "@/lib/exportStl";
import { fmtDateTime, fmtHours, fmtNum, fmtVnd } from "@/lib/format";
import type { Order } from "@/lib/types";
import { cn } from "@/lib/utils";

const COLUMNS = [
  { key: "new", title: "Đơn mới", icon: InboxIcon, match: (o: Order) => o.status === "sent" },
  { key: "printing", title: "Đang in", icon: PrinterIcon, match: (o: Order) => o.status === "printing" },
  { key: "done", title: "Đã bàn giao", icon: TruckIcon, match: (o: Order) => o.status === "shipped" || o.status === "delivered" },
];
const DECLINE_REASONS = ["Hết nhựa màu này", "Máy đang kín lịch", "Kích thước vượt máy"];
const CARRIERS = ["GHN", "GHTK", "Viettel Post"];

function JobDetail({ order, onClose }: { order: Order; onClose: () => void }) {
  const { advanceOrder, declineOrder } = useStore();
  const [carrier, setCarrier] = useState(CARRIERS[0]);
  const [tracking, setTracking] = useState("");
  const [declining, setDeclining] = useState(false);
  const fileName = `${order.code}-${order.template}-v${order.versionN}.stl`;

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[calc(3.5rem+1px)] shrink-0 items-center gap-3 border-b border-border/50 px-4">
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Đóng">
          <XIcon />
        </Button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold tracking-tight">{order.title}</p>
          <p className="font-mono text-[11px] text-muted-foreground">{order.code}</p>
        </div>
        <StatusBadge status={order.status} />
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <div className="h-52 bg-gradient-to-b from-muted/30 to-muted/70">
          <ModelViewer template={order.template} design={order.design} compact />
        </div>
        <div className="space-y-4 p-4 text-[13px]">
          <button
            onClick={() => downloadStl(order.template, order.design, fileName)}
            className="flex w-full items-center gap-3 rounded-xl border border-border/60 px-3 py-2.5 text-left transition-colors hover:bg-muted/40"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <DownloadIcon className="size-4" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-mono text-[12px] font-medium">{fileName}</span>
              <span className="block text-[11px] text-muted-foreground">File STL đã kiểm tra kín, đơn vị mm</span>
            </span>
          </button>
          <SpecList template={order.template} design={order.design} />
          <div className="grid grid-cols-3 gap-2">
            {[
              ["Số lượng", `${order.quantity} cái`],
              ["Nhựa", `${fmtNum(order.grams, 0)} g`],
              ["Ước tính", fmtHours(order.hours)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-muted/50 px-2.5 py-2">
                <p className="text-[11px] text-muted-foreground">{k}</p>
                <p className="mt-0.5 text-[12.5px] font-medium tabular-nums">{v}</p>
              </div>
            ))}
          </div>
          <div className="flex justify-between rounded-xl border border-border/50 px-3 py-2.5">
            <div>
              <p className="text-[11px] text-muted-foreground">Giao đến</p>
              <p className="font-medium">
                {order.customer.name} · {order.customer.city}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-muted-foreground">Xưởng nhận (sau phí 15%)</p>
              <p className="font-medium tabular-nums">{fmtVnd(Math.round((order.price * 0.85) / 1000) * 1000)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="shrink-0 border-t border-border/50 p-4">
        {order.status === "sent" &&
          (declining ? (
            <div className="space-y-1.5">
              <p className="mb-2 text-[12px] font-medium text-muted-foreground">Lý do từ chối</p>
              {DECLINE_REASONS.map((r) => (
                <Button
                  key={r}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    declineOrder(order.id, r);
                    setDeclining(false);
                    onClose();
                  }}
                >
                  {r}
                </Button>
              ))}
              <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={() => setDeclining(false)}>
                Quay lại
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setDeclining(true)}>
                <BanIcon /> Từ chối
              </Button>
              <Button className="flex-1" onClick={() => advanceOrder(order.id, "printing", { note: "Xưởng đã nhận đơn, bắt đầu in" })}>
                <PrinterIcon /> Nhận đơn và bắt đầu in
              </Button>
            </div>
          ))}
        {order.status === "printing" && (
          <div className="space-y-2">
            <p className="text-[12px] font-medium text-muted-foreground">In xong? Bàn giao vận chuyển</p>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="w-28 justify-between">
                    {carrier}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {CARRIERS.map((c) => (
                    <DropdownMenuItem key={c} onSelect={() => setCarrier(c)}>
                      {c}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Input value={tracking} onChange={(e) => setTracking(e.target.value.toUpperCase())} placeholder="Mã vận đơn" className="font-mono" />
            </div>
            <Button
              className="w-full"
              disabled={!tracking.trim()}
              onClick={() => advanceOrder(order.id, "shipped", { note: `${carrier} · mã ${tracking.trim()}`, tracking: tracking.trim() })}
            >
              <CheckIcon /> Hoàn tất và bàn giao
            </Button>
          </div>
        )}
        {(order.status === "shipped" || order.status === "delivered") && (
          <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <TruckIcon className="size-4" />
            {order.status === "delivered" ? "Khách đã nhận hàng" : `Đang giao · ${order.tracking}`}
          </p>
        )}
      </div>
    </div>
  );
}

export default function ShopPortal() {
  const { orders } = useStore();
  const [shopId, setShopId] = useState(SHOPS[0].id);
  const [selected, setSelected] = useState<string | null>(null);
  const shop = SHOPS.find((s) => s.id === shopId)!;
  const mine = orders.filter((o) => o.shopId === shopId && ["sent", "printing", "shipped", "delivered"].includes(o.status));
  const sel = mine.find((o) => o.id === selected);
  const revenue = mine.filter((o) => o.status === "shipped" || o.status === "delivered").reduce((s, o) => s + o.price * 0.85, 0);
  const stats: [string, string | number][] = [
    ["Đơn mới", mine.filter((o) => o.status === "sent").length],
    ["Đang in", mine.filter((o) => o.status === "printing").length],
    ["Đã bàn giao", mine.filter((o) => o.status === "shipped" || o.status === "delivered").length],
    ["Doanh thu sau phí", fmtVnd(Math.round(revenue / 1000) * 1000)],
  ];

  return (
    <div className="flex h-full flex-row overflow-hidden bg-sidebar">
      <div className="flex min-w-0 flex-1 flex-col">
        <PageHeader
          right={
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 px-2">
                  <span className="flex size-5 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <FactoryIcon className="size-3" />
                  </span>
                  {shop.name}
                  <ChevronDownIcon className="size-3 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-52">
                <DropdownMenuLabel className="text-[11px] font-normal text-muted-foreground">Đổi xưởng (bản demo)</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {SHOPS.map((s) => (
                  <DropdownMenuItem
                    key={s.id}
                    onSelect={() => {
                      setShopId(s.id);
                      setSelected(null);
                    }}
                    className="justify-between text-[13px]"
                  >
                    <span>
                      {s.name}
                      <span className="ml-1.5 text-muted-foreground">{s.city}</span>
                    </span>
                    {s.id === shopId && <CheckIcon className="size-3.5" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          }
        >
          <span className="text-[13px] font-medium">Cổng xưởng in</span>
        </PageHeader>
        <Surface>
          <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-5xl p-4 md:p-6">
              <h1 className="text-xl font-semibold tracking-tight">{shop.name}</h1>
              <p className="mt-1 text-[13px] text-muted-foreground">
                {shop.city} · {shop.printers}
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {stats.map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-border/50 px-3.5 py-3">
                    <p className="text-[11px] text-muted-foreground">{k}</p>
                    <p className="mt-1 text-lg font-semibold tracking-tight tabular-nums">{v}</p>
                  </div>
                ))}
              </div>
              <div className="mt-6 grid gap-3 md:grid-cols-3">
                {COLUMNS.map(({ key, title, icon: Icon, match }) => {
                  const items = mine.filter(match);
                  return (
                    <div key={key} className="rounded-xl bg-muted/40 p-2">
                      <div className="mb-2 flex items-center gap-2 px-1.5 pt-1">
                        <Icon className="size-3.5 text-muted-foreground" />
                        <h2 className="text-[12px] font-medium">{title}</h2>
                        <span className="ml-auto text-[11px] tabular-nums text-muted-foreground">{items.length}</span>
                      </div>
                      <div className="space-y-1.5">
                        {items.map((o) => (
                          <button
                            key={o.id}
                            onClick={() => setSelected(o.id)}
                            className={cn(
                              "fade-up w-full rounded-lg border bg-card px-3 py-2.5 text-left shadow-[var(--shadow-card)] transition-all hover:-translate-y-px hover:shadow-[var(--shadow-float)]",
                              selected === o.id ? "border-foreground/30" : "border-border/50",
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[11px] text-muted-foreground">{o.code}</span>
                              <span className="size-2.5 rounded-full ring-1 ring-black/10" style={{ background: o.design.color }} />
                            </div>
                            <p className="mt-1 truncate text-[13px] font-medium">{o.title}</p>
                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                              {o.quantity} cái · {o.design.material} · {fmtNum(o.grams, 0)} g · {fmtDateTime(o.events[o.events.length - 1].at)}
                            </p>
                          </button>
                        ))}
                        {items.length === 0 && <p className="px-3 py-6 text-center text-[12px] text-muted-foreground/60">Trống</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Surface>
      </div>
      {sel && (
        <aside className="fixed inset-0 z-40 bg-background lg:static lg:z-auto lg:h-full lg:w-[380px] lg:shrink-0 lg:border-l lg:border-border/50">
          <JobDetail key={sel.id} order={sel} onClose={() => setSelected(null)} />
        </aside>
      )}
    </div>
  );
}
