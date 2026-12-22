"use client";

import { useRouter } from "next/navigation";
import { CircleCheck, MessageSquare, PenLine, Printer, Truck } from "lucide-react";
import { Composer } from "@/components/Composer";
import { useStore } from "@/lib/store";
import { TEMPLATES } from "@/lib/templates";
import type { TemplateId } from "@/lib/types";
import { StatusBadge } from "@/components/StatusBadge";

const IDEAS: { template: TemplateId; prompt: string }[] = [
  { template: "phone-stand", prompt: "Giá đỡ điện thoại để bàn, nghiêng 60 độ, có khe cắm sạc" },
  { template: "pen-holder", prompt: "Hộp đựng bút lục giác cao 10 cm, màu trắng" },
  { template: "wall-hook", prompt: "Móc treo tai nghe bắt vít cạnh bàn, 2 lỗ vít" },
];

const STEPS = [
  { icon: MessageSquare, title: "Mô tả", text: "Kể món đồ bạn cần bằng lời" },
  { icon: PenLine, title: "Thiết kế & sửa", text: "Agent dựng mẫu 3D, bạn góp ý đến khi ưng" },
  { icon: CircleCheck, title: "Duyệt", text: "Chốt phiên bản, thanh toán VietQR" },
  { icon: Printer, title: "Xưởng in", text: "File gửi thẳng cho xưởng đối tác" },
  { icon: Truck, title: "Giao hàng", text: "Theo dõi đơn đến tận tay" },
];

export default function Home() {
  const router = useRouter();
  const { createProject, projects, orders, setCurrent } = useStore();

  const start = (prompt: string, template?: TemplateId) => {
    createProject(prompt, template);
    router.push("/studio");
  };

  return (
    <div className="mx-auto flex min-h-full max-w-3xl flex-col px-5 pb-16 pt-[12vh]">
      <div className="text-center">
        <p className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">
          Agent thiết kế · in 3D FDM
        </p>
        <h1 className="font-serif text-[34px] leading-tight tracking-tight text-stone-900 sm:text-[42px]">
          Bạn muốn in món gì hôm nay?
        </h1>
        <p className="mx-auto mt-2 max-w-lg text-[15px] text-stone-500">
          Mô tả bằng lời, agent viết mã CAD tham số và dựng mẫu 3D. Ưng thì duyệt, xưởng in và giao tận nơi.
        </p>
      </div>

      <div className="mt-8">
        <Composer large onSubmit={(t) => start(t)} placeholder="Ví dụ: giá đỡ điện thoại vừa máy có ốp, nghiêng 60 độ, màu đen…" />
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {IDEAS.map((i) => (
            <button
              key={i.prompt}
              onClick={() => start(i.prompt, i.template)}
              className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-sm text-stone-600 transition hover:border-stone-300 hover:text-stone-900"
            >
              <span>{TEMPLATES[i.template].emoji}</span>
              {TEMPLATES[i.template].name}
            </button>
          ))}
        </div>
      </div>

      <ol className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="rounded-xl border border-stone-200/80 bg-white/60 p-3">
            <div className="flex items-center gap-2 text-stone-800">
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-stone-100 text-[11px] font-semibold text-stone-500">{i + 1}</span>
              <Icon className="h-4 w-4 text-orange-600" />
            </div>
            <p className="mt-2 text-sm font-medium text-stone-900">{title}</p>
            <p className="text-xs leading-relaxed text-stone-500">{text}</p>
          </li>
        ))}
      </ol>

      <section className="mt-12">
        <h2 className="mb-3 text-sm font-medium text-stone-500">Tiếp tục thiết kế</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {projects.slice(0, 3).map((p) => {
            const order = orders.find((o) => o.id === p.orderId);
            return (
              <button
                key={p.id}
                onClick={() => {
                  setCurrent(p.id);
                  router.push("/studio");
                }}
                className="group rounded-xl border border-stone-200 bg-white p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl">{TEMPLATES[p.template].emoji}</span>
                  {order ? (
                    <StatusBadge status={order.status} />
                  ) : (
                    <StatusBadge status={p.status === "draft" ? "draft" : "revising"} />
                  )}
                </div>
                <p className="mt-3 line-clamp-2 text-sm font-medium text-stone-900">{p.title}</p>
                <p className="mt-1 text-xs text-stone-500">
                  {p.versions.length} phiên bản · {TEMPLATES[p.template].name}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
