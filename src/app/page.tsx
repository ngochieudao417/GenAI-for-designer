"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ChatComposer } from "@/components/chat-composer";
import { PageHeader, Surface } from "@/components/page-frame";
import { ModelThumb } from "@/components/model-thumb";
import { StatusBadge } from "@/components/StatusBadge";
import {
  BoxIcon,
  CircuitryIcon,
  ClockIcon,
  CpuIcon,
  FolderIcon,
  GearIcon,
  TemplatesIcon,
  ToolboxIcon,
  UsersIcon,
} from "@/components/icons";
import { useStore } from "@/lib/store";
import { CATEGORIES, categoryOf } from "@/lib/categories";
import { COMMUNITY_TEMPLATES } from "@/lib/mock";
import { fmtAgo } from "@/lib/format";
import type { CategoryId, Project } from "@/lib/types";
import { cn } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

const CATEGORY_ICON: Record<CategoryId, React.ComponentType<{ className?: string }>> = {
  print3d: BoxIcon,
  arduino: CpuIcon,
  circuit: CircuitryIcon,
  mechanical: GearIcon,
  product: ToolboxIcon,
};

type Tab = "recent" | "mine" | "shared" | "templates";
const TABS: { key: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: "recent", label: "Xem gần đây", icon: ClockIcon },
  { key: "mine", label: "Các dự án của tôi", icon: FolderIcon },
  { key: "shared", label: "Chia sẻ với tôi", icon: UsersIcon },
  { key: "templates", label: "Mẫu", icon: TemplatesIcon },
];

const lastActivity = (p: Project) => p.messages[p.messages.length - 1]?.createdAt ?? p.createdAt;

function Card({
  onClick,
  thumb,
  title,
  meta,
  badge,
}: {
  onClick: () => void;
  thumb: React.ReactNode;
  title: string;
  meta: React.ReactNode;
  badge?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="group overflow-hidden rounded-xl border border-border/50 bg-card text-left shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-float)]"
    >
      <div className="relative aspect-[3/2] border-b border-border/40">
        {thumb}
        {badge && <div className="absolute top-2 right-2">{badge}</div>}
      </div>
      <div className="px-3 py-2.5">
        <p className="truncate text-[13px] font-medium">{title}</p>
        <p className="mt-0.5 truncate text-[12px] text-muted-foreground">{meta}</p>
      </div>
    </button>
  );
}

export default function Home() {
  const router = useRouter();
  const { createProject, projects, orders, setCurrent } = useStore();
  const [category, setCategory] = useState<CategoryId>("print3d");
  const [tab, setTab] = useState<Tab>("recent");
  const cat = categoryOf(category);
  const CatIcon = CATEGORY_ICON[category];

  const start = (prompt: string) => {
    createProject(prompt, { category });
    router.push("/studio");
  };
  const open = (id: string) => {
    setCurrent(id);
    router.push("/studio");
  };

  const sorted = [...projects].sort((a, b) => lastActivity(b).localeCompare(lastActivity(a)));
  const list =
    tab === "recent" ? sorted.slice(0, 8) : tab === "mine" ? sorted.filter((p) => !p.sharedBy) : tab === "shared" ? sorted.filter((p) => p.sharedBy) : [];

  const projectCard = (p: Project) => {
    const order = orders.find((o) => o.id === p.orderId);
    const v = p.versions.find((x) => x.n === p.activeVersionN);
    const Icon = CATEGORY_ICON[p.category ?? "print3d"];
    return (
      <Card
        key={p.id}
        onClick={() => open(p.id)}
        thumb={
          v ? (
            <ModelThumb template={p.template} design={v} className="size-full" />
          ) : (
            <div className="flex size-full items-center justify-center bg-muted/40">
              <Icon className="size-7 text-muted-foreground/50" />
            </div>
          )
        }
        badge={order ? <StatusBadge status={order.status} /> : undefined}
        title={p.title}
        meta={
          <>
            {p.sharedBy ? `${p.sharedBy} chia sẻ · ` : ""}
            {categoryOf(p.category).label} · {fmtAgo(lastActivity(p))}
          </>
        }
      />
    );
  };

  return (
    <div className="flex h-full flex-col bg-sidebar">
      <PageHeader />
      <Surface>
        <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-5xl px-4 pb-16">
            <div className="mx-auto max-w-2xl pt-[10vh]">
              <div className="text-center">
                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, duration: 0.5, ease }}
                  className="text-2xl font-semibold tracking-tight md:text-3xl"
                >
                  Bạn sẽ tạo ra gì?
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.22, duration: 0.5, ease }}
                  className="mt-3 text-sm text-muted-foreground/80"
                >
                  Hãy mô tả ý tưởng của bạn và xem nó trở thành hiện thực.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.5, ease }}
                className="mt-8"
              >
                <ChatComposer
                  key={category}
                  tall
                  onSubmit={start}
                  placeholder={cat.placeholder}
                  left={
                    <span className="flex h-7 items-center gap-1.5 rounded-lg bg-muted/70 px-2 text-[12px] text-foreground/80">
                      <CatIcon className="size-3.5" />
                      {cat.label}
                    </span>
                  }
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.5, ease }}
                className="mt-4"
              >
                <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Bạn muốn làm gì">
                  {CATEGORIES.map((c) => {
                    const Icon = CATEGORY_ICON[c.id];
                    const active = c.id === category;
                    return (
                      <button
                        key={c.id}
                        role="radio"
                        aria-checked={active}
                        title={c.desc}
                        onClick={() => setCategory(c.id)}
                        className={cn(
                          "flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] transition-all duration-150",
                          active
                            ? "border-foreground bg-foreground text-background"
                            : "border-border/60 bg-card/40 text-muted-foreground hover:border-border hover:text-foreground",
                        )}
                      >
                        <Icon className="size-3.5" />
                        {c.label}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-center text-[12px] text-muted-foreground">{cat.desc}</p>
              </motion.div>
            </div>

            <section className="mt-16">
              <div className="no-scrollbar flex gap-1 overflow-x-auto border-b border-border/50">
                {TABS.map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setTab(key)}
                    className={cn(
                      "-mb-px flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-[13px] transition-colors",
                      tab === key ? "border-foreground font-medium text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className="size-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              {tab === "templates" ? (
                <>
                  <p className="mt-4 text-[13px] text-muted-foreground">Mẫu do cộng đồng chia sẻ. Chọn một mẫu để bắt đầu, rồi sửa theo ý bạn.</p>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {COMMUNITY_TEMPLATES.map((t) => (
                      <Card
                        key={t.id}
                        onClick={() => {
                          createProject(t.prompt, { category: t.category, template: t.template, design: t.design });
                          router.push("/studio");
                        }}
                        thumb={<ModelThumb template={t.template} design={t.design} className="size-full" />}
                        badge={
                          <span className="rounded-md border border-border/60 bg-background/90 px-1.5 py-0.5 text-[11px] text-muted-foreground">
                            {categoryOf(t.category).label}
                          </span>
                        }
                        title={t.title}
                        meta={`${t.author} · ${t.uses.toLocaleString("vi-VN")} lượt dùng`}
                      />
                    ))}
                    <div className="flex aspect-auto flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border px-4 py-8 text-center">
                      <TemplatesIcon className="size-5 text-muted-foreground/60" />
                      <p className="text-[13px] font-medium">Chia sẻ mẫu của bạn</p>
                      <p className="text-[12px] text-muted-foreground">Sắp có</p>
                    </div>
                  </div>
                </>
              ) : list.length ? (
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{list.map(projectCard)}</div>
              ) : (
                <p className="py-14 text-center text-[13px] text-muted-foreground">
                  {tab === "shared" ? "Chưa có ai chia sẻ dự án với bạn." : "Chưa có dự án nào."}
                </p>
              )}
            </section>
          </div>
        </div>
      </Surface>
    </div>
  );
}
