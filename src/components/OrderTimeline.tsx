import { Check } from "lucide-react";
import type { Order } from "@/lib/types";
import { ORDER_FLOW, STATUS_META } from "@/lib/status";
import { fmtDateTime } from "@/lib/format";

export function OrderTimeline({ order }: { order: Order }) {
  const reached = ORDER_FLOW.indexOf(order.status);
  return (
    <ol className="relative space-y-0">
      {ORDER_FLOW.map((s, i) => {
        const evs = order.events.filter((e) => e.status === s);
        const last = evs[evs.length - 1];
        const done = i < reached || (i === reached && s === "delivered");
        const current = i === reached && s !== "delivered";
        const skipped = !last && i < reached; // ví dụ đơn không có vòng chỉnh sửa
        const meta = STATUS_META[s];
        return (
          <li key={s} className="relative flex gap-3 pb-5 last:pb-0">
            {i < ORDER_FLOW.length - 1 && (
              <span
                className={`absolute left-[11px] top-6 h-[calc(100%-1.25rem)] w-px ${i < reached ? "bg-orange-400" : "bg-stone-200"}`}
              />
            )}
            <span
              className={`relative z-10 mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] ${
                done
                  ? "border-orange-500 bg-orange-500 text-white"
                  : current
                    ? "border-orange-500 bg-white text-orange-600 ring-4 ring-orange-100"
                    : "border-stone-300 bg-white text-stone-400"
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className={`text-sm font-medium ${i <= reached ? "text-stone-900" : "text-stone-400"} ${skipped ? "line-through decoration-stone-300" : ""}`}>
                  {meta.label}
                </p>
                {last && <span className="text-xs tabular-nums text-stone-500">{fmtDateTime(last.at)}</span>}
              </div>
              <p className="text-xs text-stone-500">
                {last?.note ?? (skipped ? "Bỏ qua: khách duyệt ngay bản đầu" : meta.desc)}
              </p>
              {evs.length > 1 && (
                <ul className="mt-1 space-y-0.5">
                  {evs.slice(0, -1).map((e, k) => (
                    <li key={k} className="text-xs text-stone-400">
                      {fmtDateTime(e.at)} · {e.note}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
