import type { OrderStatus } from "./types";

export const ORDER_FLOW: OrderStatus[] = [
  "draft",
  "revising",
  "approved",
  "sent",
  "printing",
  "shipped",
  "delivered",
];

export const STATUS_META: Record<
  OrderStatus,
  { label: string; desc: string; tone: string; dot: string }
> = {
  draft: { label: "Bản nháp", desc: "Agent dựng bản thiết kế đầu tiên", tone: "bg-stone-100 text-stone-700", dot: "bg-neutral-400" },
  revising: { label: "Đang chỉnh sửa", desc: "Khách góp ý, agent sửa thiết kế", tone: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  approved: { label: "Đã duyệt", desc: "Khách chốt phiên bản và thanh toán", tone: "bg-violet-50 text-violet-700", dot: "bg-violet-500" },
  sent: { label: "Đã gửi xưởng", desc: "File in và thông số đã gửi cho xưởng", tone: "bg-sky-50 text-sky-700", dot: "bg-sky-500" },
  printing: { label: "Đang in", desc: "Xưởng đã nhận và đang in", tone: "bg-orange-50 text-orange-700", dot: "bg-orange-500" },
  shipped: { label: "Đang giao", desc: "Đã bàn giao cho đơn vị vận chuyển", tone: "bg-teal-50 text-teal-700", dot: "bg-teal-500" },
  delivered: { label: "Đã nhận hàng", desc: "Khách đã nhận sản phẩm", tone: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500" },
};
