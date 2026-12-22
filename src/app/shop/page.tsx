"use client";

import { useState } from "react";
import { Ban, CircleCheck, Download, Inbox, Printer, Truck, X } from "lucide-react";
import ModelViewer from "@/components/ModelViewer";
import { SpecList } from "@/components/SpecList";
import { StatusBadge } from "@/components/StatusBadge";
import { useStore } from "@/lib/store";
import { SHOPS } from "@/lib/mock";
import { TEMPLATES } from "@/lib/templates";
import { downloadStl } from "@/lib/exportStl";
import { fmtDateTime, fmtHours, fmtNum, fmtVnd } from "@/lib/format";
import type { Order } from "@/lib/types";

const COLUMNS = [
  { key: "new", title: "Đơn mới", icon: Inbox, match: (o: Order) => o.status === "sent" },
  { key: "printing", title: "Đang in", icon: Printer, match: (o: Order) => o.status === "printing" },
  { key: "done", title: "Đã bàn giao", icon: Truck, match: (o: Order) => o.status === "shipped" || o.status === "delivered" },
];

const DECLINE_REASONS = ["Hết nhựa màu này", "Máy đang kín lịch", "Kích thước vượt máy"];

function JobDetail({ order, onClose }: { order: Order; onClose: () => void }) {
  const { advanceOrder, declineOrder } = useStore();
  const [carrier, setCarrier] = useState("GHN");
  const [tracking, setTracking] = useState("");
  const [declining, setDeclining] = useState(false);
  const fileName = `${order.code}-${order.template}-v${order.versionN}.stl`;

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3 border-b border-stone-200 p-4">
        <div className="min-w-0">
          <p className="font-mono text-xs text-stone-500">{order.code}</p>
          <h2 className="truncate text-base font-semibold text-stone-900">{order.title}</h2>
          <div className="mt-1">
            <StatusBadge status={order.status} />
          </div>
        </div>
        <button onClick={onClose} className="rounded-md p-1.5 text-stone-500 hover:bg-stone-100 lg:hidden" aria-label="Đóng">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <div className="h-56">
          <ModelViewer template={order.template} design={order.design} compact />
        </div>
        <div className="space-y-4 p-4">
          <button
            onClick={() => downloadStl(order.template, order.design, fileName)}
            className="flex w-full items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3 text-left transition hover:bg-stone-100"
          >
            <Download className="h-5 w-5 text-stone-600" />
            <div className="min-w-0">
              <p className="truncate font-mono text-xs font-medium text-stone-800">{fileName}</p>
              <p className="text-[11px] text-stone-500">File STL đã kiểm tra kín, đơn vị mm</p>
            </div>
          </button>
          <SpecList template={order.template} design={order.design} />
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              ["Số lượng", `${order.quantity} cái`],
              ["Nhựa", `${fmtNum(order.grams, 0)} g`],
              ["Ước tính", fmtHours(order.hours)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-lg bg-stone-50 p-2">
                <p className="text-[11px] text-stone-500">{k}</p>
                <p className="text-sm font-semibold tabular-nums">{v}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-stone-200 p-3 text-sm">
            <p className="text-xs text-stone-500">Giao đến</p>
            <p className="font-medium text-stone-900">
              {order.customer.name} · {order.customer.city}
            </p>
            <p className="mt-2 text-xs text-stone-500">Xưởng nhận (sau phí nền tảng 15%)</p>
            <p className="font-medium tabular-nums text-stone-900">{fmtVnd(Math.round((order.price * 0.85) / 1000) * 1000)}</p>
          </div>
        </div>
      </div>

      <div className="border-t border-stone-200 p-4">
        {order.status === "sent" &&
          (declining ? (
            <div className="space-y-2">
              <p className="text-sm font-medium text-stone-800">Lý do từ chối</p>
              {DECLINE_REASONS.map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    declineOrder(order.id, r);
                    setDeclining(false);
                    onClose();
                  }}
                  className="w-full rounded-lg border border-stone-200 px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-50"
                >
                  {r}
                </button>
              ))}
              <button onClick={() => setDeclining(false)} className="w-full pt-1 text-xs text-stone-500">
                Quay lại
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                onClick={() => setDeclining(true)}
                className="flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-700 hover:bg-stone-50"
              >
                <Ban className="h-4 w-4" /> Từ chối
              </button>
              <button
                onClick={() => advanceOrder(order.id, "printing", { note: "Xưởng đã nhận đơn, bắt đầu in" })}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-orange-600 px-3 py-2 text-sm font-semibold text-white hover:bg-orange-700"
              >
                <Printer className="h-4 w-4" /> Nhận đơn & bắt đầu in
              </button>
            </div>
          ))}
        {order.status === "printing" && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-stone-800">In xong? Bàn giao vận chuyển</p>
            <div className="flex gap-2">
              <select
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                className="rounded-lg border border-stone-200 bg-white px-2 text-sm"
              >
                <option>GHN</option>
                <option>GHTK</option>
                <option>Viettel Post</option>
              </select>
              <input
                value={tracking}
                onChange={(e) => setTracking(e.target.value.toUpperCase())}
                placeholder="Mã vận đơn"
                className="min-w-0 flex-1 rounded-lg border border-stone-200 bg-white px-3 py-2 font-mono text-sm outline-none focus:border-stone-400"
              />
            </div>
            <button
              disabled={!tracking.trim()}
              onClick={() =>
                advanceOrder(order.id, "shipped", { note: `${carrier} · mã ${tracking.trim()}`, tracking: tracking.trim() })
              }
              className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-3 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:bg-stone-300"
            >
              <CircleCheck className="h-4 w-4" /> Hoàn tất & bàn giao
            </button>
          </div>
        )}
        {(order.status === "shipped" || order.status === "delivered") && (
          <p className="flex items-center gap-2 text-sm text-stone-600">
            <Truck className="h-4 w-4 text-teal-600" />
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

  return (
    <div className="flex h-full flex-col lg:flex-row">
      <div className="min-w-0 flex-1 overflow-y-auto px-5 py-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-orange-700">Cổng xưởng in</p>
              <h1 className="mt-1 font-serif text-3xl tracking-tight text-stone-900">{shop.name}</h1>
              <p className="mt-1 text-sm text-stone-500">
                {shop.city} · {shop.printers}
              </p>
            </div>
            <select
              value={shopId}
              onChange={(e) => {
                setShopId(e.target.value);
                setSelected(null);
              }}
              className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm"
              aria-label="Đổi xưởng (demo)"
            >
              {SHOPS.map((s) => (
                <option key={s.id} value={s.id}>
                  Xem như: {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Đơn mới", mine.filter((o) => o.status === "sent").length],
              ["Đang in", mine.filter((o) => o.status === "printing").length],
              ["Đã bàn giao", mine.filter((o) => o.status === "shipped" || o.status === "delivered").length],
              ["Doanh thu (sau phí)", fmtVnd(Math.round(revenue / 1000) * 1000)],
            ].map(([k, v]) => (
              <div key={k as string} className="rounded-xl border border-stone-200 bg-white p-4">
                <p className="text-xs text-stone-500">{k}</p>
                <p className="mt-1 text-xl font-semibold tabular-nums text-stone-900">{v}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {COLUMNS.map(({ key, title, icon: Icon, match }) => {
              const items = mine.filter(match);
              return (
                <div key={key} className="rounded-2xl bg-stone-200/40 p-3">
                  <div className="mb-3 flex items-center gap-2 px-1">
                    <Icon className="h-4 w-4 text-stone-500" />
                    <h2 className="text-sm font-semibold text-stone-800">{title}</h2>
                    <span className="ml-auto rounded-full bg-white px-2 text-xs tabular-nums text-stone-500">{items.length}</span>
                  </div>
                  <div className="space-y-2">
                    {items.map((o) => (
                      <button
                        key={o.id}
                        onClick={() => setSelected(o.id)}
                        className={`animate-rise w-full rounded-xl border bg-white p-3 text-left shadow-sm transition hover:shadow-md ${
                          selected === o.id ? "border-orange-400 ring-2 ring-orange-100" : "border-stone-200"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] text-stone-500">{o.code}</span>
                          <span className="h-3 w-3 rounded-full border border-black/10" style={{ background: o.design.color }} />
                        </div>
                        <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-stone-900">
                          <span>{TEMPLATES[o.template].emoji}</span>
                          <span className="truncate">{o.title}</span>
                        </p>
                        <p className="mt-1 text-xs text-stone-500">
                          {o.quantity} cái · {o.design.material} · {fmtNum(o.grams, 0)} g
                        </p>
                        <p className="mt-1 text-[11px] text-stone-400">{fmtDateTime(o.events[o.events.length - 1].at)}</p>
                      </button>
                    ))}
                    {items.length === 0 && (
                      <p className="rounded-xl border border-dashed border-stone-300 px-3 py-6 text-center text-xs text-stone-400">Trống</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <aside
        className={`${sel ? "fixed inset-0 z-40 bg-white lg:static lg:z-auto" : "hidden lg:flex"} flex-col border-stone-200 lg:h-full lg:w-[380px] lg:shrink-0 lg:border-l lg:bg-white`}
      >
        {sel ? (
          <JobDetail key={sel.id} order={sel} onClose={() => setSelected(null)} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center p-8 text-center">
            <Printer className="h-8 w-8 text-stone-300" />
            <p className="mt-3 text-sm text-stone-500">Chọn một đơn để xem file in, thông số và cập nhật tiến độ.</p>
          </div>
        )}
      </aside>
    </div>
  );
}
