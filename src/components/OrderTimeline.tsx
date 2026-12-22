import { CheckIcon } from "@/components/icons";
import type { Order } from "@/lib/types";
import { ORDER_FLOW, STATUS_META } from "@/lib/status";
import { fmtDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export function OrderTimeline({ order }: { order: Order }) {
  const reached = ORDER_FLOW.indexOf(order.status);
  return (
    <ol>
      {ORDER_FLOW.map((s, i) => {
        const evs = order.events.filter((e) => e.status === s);
        const last = evs[evs.length - 1];
        const done = i < reached || (i === reached && s === "delivered");
        const current = i === reached && s !== "delivered";
        const skipped = !last && i < reached;
        const meta = STATUS_META[s];
        return (
          <li key={s} className="relative flex gap-3 pb-5 last:pb-0">
            {i < ORDER_FLOW.length - 1 && (
              <span className={cn("absolute top-6 left-[9px] h-[calc(100%-1.25rem)] w-px", i < reached ? "bg-foreground/70" : "bg-border")} />
            )}
            <span
              className={cn(
                "relative z-10 mt-0.5 flex size-[19px] shrink-0 items-center justify-center rounded-full border text-[10px] tabular-nums",
                done && "border-foreground bg-foreground text-background",
                current && "border-foreground bg-background text-foreground ring-4 ring-foreground/8",
                !done && !current && "border-border bg-background text-muted-foreground/60",
              )}
            >
              {done ? <CheckIcon className="size-3" weight="bold" /> : i + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <p className={cn("text-[13px] font-medium", i <= reached ? "text-foreground" : "text-muted-foreground/60", skipped && "line-through decoration-border")}>
                  {meta.label}
                </p>
                {last && <span className="text-[11px] tabular-nums text-muted-foreground">{fmtDateTime(last.at)}</span>}
              </div>
              <p className="text-xs text-muted-foreground">{last?.note ?? (skipped ? "Bỏ qua: khách duyệt ngay bản đầu" : meta.desc)}</p>
              {evs.length > 1 && (
                <ul className="mt-1 space-y-0.5">
                  {evs.slice(0, -1).map((e, k) => (
                    <li key={k} className="text-[11px] text-muted-foreground/70">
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
