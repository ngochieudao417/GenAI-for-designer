"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ChevronDownIcon } from "@/components/icons";
import { ChatComposer } from "@/components/chat-composer";
import { PageHeader, Surface } from "@/components/page-frame";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useStore } from "@/lib/store";
import { TEMPLATES } from "@/lib/templates";
import type { TemplateId } from "@/lib/types";

const SUGGESTIONS: { template: TemplateId; title: string; prompt: string }[] = [
  { template: "phone-stand", title: "Giá đỡ điện thoại để bàn", prompt: "Giá đỡ điện thoại để bàn, nghiêng 60 độ, có khe cắm sạc" },
  { template: "pen-holder", title: "Hộp đựng bút lục giác", prompt: "Hộp đựng bút lục giác cao 10 cm, màu trắng" },
  { template: "wall-hook", title: "Móc treo tai nghe", prompt: "Móc treo tai nghe bắt vít cạnh bàn, 2 lỗ vít" },
  { template: "phone-stand", title: "Giá đỡ máy tính bảng", prompt: "Giá đỡ máy tính bảng rộng hơn, dựng đứng hơn, PETG đen" },
];

const ease = [0.22, 1, 0.36, 1] as const;

export default function Home() {
  const router = useRouter();
  const { createProject } = useStore();
  const [template, setTemplate] = useState<TemplateId | "auto">("auto");

  const start = (prompt: string, t?: TemplateId) => {
    createProject(prompt, t ?? (template === "auto" ? undefined : template));
    router.push("/studio");
  };

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <PageHeader />
      <Surface>
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-8 px-4 pb-[12vh]">
          <div className="text-center">
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5, ease }}
              className="text-2xl font-semibold tracking-tight md:text-3xl"
            >
              Hôm nay bạn muốn in gì?
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 0.5, ease }}
              className="mt-3 text-sm text-muted-foreground/80"
            >
              Mô tả món đồ, agent dựng mẫu 3D tham số. Ưng thì duyệt, xưởng in và giao tận nơi.
            </motion.p>
          </div>

          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5, ease }}>
            <ChatComposer
              tall
              onSubmit={(t) => start(t)}
              placeholder="Ví dụ: giá đỡ điện thoại vừa máy có ốp, nghiêng 60 độ, màu đen…"
              left={
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      onClick={(e) => e.stopPropagation()}
                      className="flex h-7 items-center gap-1 rounded-lg px-2 text-[12px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    >
                      {template === "auto" ? "Tự chọn mẫu" : TEMPLATES[template].name}
                      <ChevronDownIcon className="size-3" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="min-w-48">
                    <DropdownMenuItem onSelect={() => setTemplate("auto")} className="text-[13px]">
                      Tự chọn mẫu theo mô tả
                    </DropdownMenuItem>
                    {Object.values(TEMPLATES).map((t) => (
                      <DropdownMenuItem key={t.id} onSelect={() => setTemplate(t.id)} className="text-[13px]">
                        {t.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              }
            />
          </motion.div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {SUGGESTIONS.map((s, i) => (
              <motion.button
                key={s.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + 0.06 * i, duration: 0.4, ease }}
                onClick={() => start(s.prompt, s.template)}
                className="rounded-xl border border-border/50 bg-card/30 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:bg-card/60 hover:shadow-[var(--shadow-card)]"
              >
                <span className="block text-[13px] font-medium">{s.title}</span>
                <span className="mt-0.5 block text-[12px] leading-relaxed text-muted-foreground">{s.prompt}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </Surface>
    </div>
  );
}
