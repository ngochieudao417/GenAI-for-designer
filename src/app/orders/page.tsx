"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, PackageCheck, Truck } from "lucide-react";
import ModelViewer from "@/components/ModelViewer";
import { OrderTimeline } from "@/components/OrderTimeline";
import { StatusBadge } from "@/components/StatusBadge";
import { SpecList } from "@/components/SpecList";
import { useStore } from "@/lib/store";
import { SHOPS } from "@/lib/mock";
import { TEMPLATES } from "@/lib/templates";
import { fmtDateTime, fmtHours, fmtNum, fmtVnd } from "@/lib/format";
import type { OrderStatus } from "@/lib/types";

const FILTERS: { key: "all" | "active" | "done"; label: string }[] = [
  { key: "all", label: "Tất cả" },
  { key: "active", label: "Đang xử lý" },
  { key: "done", label: "Hoàn tất" },
];

export default function Orders() {
  const { orders, advanceOrder, setCurrent } = useStore();
  const router = useRouter();
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");

  useEffect(() => {
    const h = window.location.hash.slice(1);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (h) setSelected(h);
  }, []);

  const list = orders.filter((o) =>
    filter === "all" ? true : filter === "done" ? o.status === "delivered" : o.status !== "delivered",
  );
  const order = orders.find((o) => o.id === selected) ?? list[0] ?? orders[0];
  const shop = SHOPS.find((s) => s.id === order?.shopId);

  const demoNext: Partial<Record<OrderStatus, [OrderStatus, string]>> = {
    sent: ["printing", "Xưởng đã nhận đơn và bắt đầu in (mô phỏng)"],
    printing: ["shipped", "Bàn giao GHN (mô phỏng)"],
  };

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-8 lg:flex-row">
      <div className="lg:w-[360px] lg:shrink-0">
        <h1 className="font-serif text-3xl tracking-tight text-stone-900">Đơn hàng</h1>
        <p className="mt-1 text-sm text-stone-500">Theo dõi từ lúc duyệt thiết kế đến khi nhận hàng.</p>
        <div className="mt-5 flex gap-1 rounded-lg bg-stone-200/60 p-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`flex-1 rounded-md px-2 py-1 text-sm transition ${filter === f.key ? "bg-white font-medium text-stone-900 shadow-sm" : "text-stone-500"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <ul className="mt-3 space-y-2">
          {list.map((o) => (
            <li key={o.id}>
              <button
                onClick={() => setSelected(o.id)}
                className={`w-full rounded-xl border p-3.5 text-left transition ${
                  order?.id === o.id ? "border-orange-300 bg-white shadow-sm" : "border-stone-200 bg-white/60 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-stone-500">{o.code}</span>
                  <StatusBadge status={o.status} />
                </div>
                <p className="mt-1.5 flex items-center gap-2 text-sm font-medium text-stone-900">
                  <span>{TEMPLATES[o.template].emoji}</span>
                  <span className="truncate">{o.title}</span>
                </p>
                <p className="mt-0.5 text-xs text-stone-500">
                  {o.quantity} cái · {fmtVnd(o.price)} · cập nhật {fmtDateTime(o.events[o.events.length - 1].at)}
                </p>
              </button>
            </li>
          ))}
          {list.length === 0 && <li className="rounded-xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">Chưa có đơn nào.</li>}
        </ul>
      </div>

      {order && (
        <div className="min-w-0 flex-1">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-200 p-5">
              <div>
                <p className="font-mono text-xs text-stone-500">{order.code}</p>
                <h2 className="mt-0.5 text-xl font-semibold text-stone-900">{order.title}</h2>
                <p className="mt-1 text-sm text-stone-500">
                  Phiên bản {order.versionN} · {order.quantity} cái · {shop?.name}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {order.projectId && (
                  <button
                    onClick={() => {
                      setCurrent(order.projectId!);
                      router.push("/studio");
                    }}
                    className="flex items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50"
                  >
                    <MessageSquare className="h-4 w-4" /> Mở thiết kế
                  </button>
                )}
                {order.status === "shipped" && (
                  <button
                    onClick={() => advanceOrder(order.id, "delivered", { note: "Khách xác nhận đã nhận" })}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    <PackageCheck className="h-4 w-4" /> Đã nhận hàng
                  </button>
                )}
                {demoNext[order.status] && (
                  <button
                    onClick={() => {
                      const [s, note] = demoNext[order.status]!;
                      advanceOrder(order.id, s, s === "shipped" ? { note: `${note} · mã GHN-DEMO-${order.code.slice(3)}`, tracking: `GHN-DEMO-${order.code.slice(3)}` } : { note });
                    }}
                    className="rounded-lg border border-dashed border-stone-300 px-3 py-1.5 text-sm text-stone-600 hover:bg-stone-50"
                    title="Nút chỉ có trong prototype để mô phỏng bước tiếp theo"
                  >
                    Mô phỏng bước tiếp ›
                  </button>
                )}
              </div>
            </div>

            <div className="grid gap-0 md:grid-cols-[1fr_1fr]">
              <div className="border-b border-stone-200 md:border-b-0 md:border-r">
                <div className="h-64 md:h-72">
                  <ModelViewer template={order.template} design={order.design} compact autoRotate />
                </div>
                <div className="space-y-4 p-5">
                  <SpecList template={order.template} design={order.design} />
                  <div className="grid grid-cols-3 gap-2 rounded-xl bg-stone-50 p-3 text-center">
                    <div>
                      <p className="text-[11px] text-stone-500">Nhựa</p>
                      <p className="text-sm font-semibold tabular-nums">{fmtNum(order.grams, 0)} g</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-stone-500">Thời gian in</p>
                      <p className="text-sm font-semibold tabular-nums">{fmtHours(order.hours)}</p>
                    </div>
                    <div>
                      <p className="text-[11px] text-stone-500">Đã thanh toán</p>
                      <p className="text-sm font-semibold tabular-nums">{fmtVnd(order.price)}</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="p-5">
                <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-stone-500">Tiến độ đơn</h3>
                <OrderTimeline order={order} />
                {order.tracking && (
                  <div className="mt-5 flex items-center gap-3 rounded-xl border border-teal-200 bg-teal-50/60 p-3">
                    <Truck className="h-5 w-5 text-teal-700" />
                    <div>
                      <p className="text-xs text-teal-800">Mã vận đơn</p>
                      <p className="font-mono text-sm font-semibold text-teal-900">{order.tracking}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
