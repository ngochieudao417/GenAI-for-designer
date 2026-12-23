"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { CategoryId, DesignState, Message, Order, OrderStatus, Project, TemplateId } from "./types";
import { LIVE_CATEGORIES, categoryOf } from "./categories";
import { SEED_ORDERS, SEED_PROJECTS, SHARED_PROJECTS, SHOPS } from "./mock";
import { TEMPLATES, generateCode, guessTemplate } from "./templates";
import { firstDesignText, mockAgent } from "./agent";
import { computeMetrics } from "./geometry";

const now = () => new Date().toISOString();
let seq = 0;
const uid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

interface Store {
  projects: Project[];
  orders: Order[];
  currentId: string;
  thinking: string | null;
  setCurrent: (id: string) => void;
  createProject: (prompt: string, opts?: { template?: TemplateId; category?: CategoryId; design?: DesignState }) => string;
  sendMessage: (text: string) => void;
  setWorking: (patch: Partial<DesignState>) => void;
  saveWorkingAsVersion: () => void;
  restoreVersion: (n: number) => void;
  restoreAsLatest: (n: number) => void;
  approve: (shopId: string, quantity: number) => string | null;
  advanceOrder: (orderId: string, status: OrderStatus, extra?: { note?: string; tracking?: string }) => void;
  declineOrder: (orderId: string, reason: string) => void;
}

const Ctx = createContext<Store | null>(null);

const titleFrom = (prompt: string, template: TemplateId) => {
  const clean = prompt.trim().replace(/\s+/g, " ");
  if (!clean) return TEMPLATES[template].name;
  const t = clean.length > 42 ? clean.slice(0, 40).trimEnd() + "…" : clean;
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([...SEED_PROJECTS, ...SHARED_PROJECTS]);
  const [orders, setOrders] = useState<Order[]>(SEED_ORDERS);
  const [currentId, setCurrentId] = useState<string>(SEED_PROJECTS[0].id);
  const [thinking, setThinking] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const patchProject = useCallback((id: string, fn: (p: Project) => Project) => {
    setProjects((ps) => ps.map((p) => (p.id === id ? fn(p) : p)));
  }, []);

  /** Chạy các bước "suy nghĩ" giả lập rồi gọi done() */
  const simulate = useCallback((steps: string[], done: () => void) => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    steps.forEach((s, i) => {
      timers.current.push(setTimeout(() => setThinking(s), i * 650));
    });
    timers.current.push(
      setTimeout(() => {
        setThinking(null);
        done();
      }, steps.length * 650),
    );
  }, []);

  const createProject = useCallback(
    (prompt: string, opts?: { template?: TemplateId; category?: CategoryId; design?: DesignState }) => {
      const category = opts?.category ?? "print3d";
      const cat = categoryOf(category);
      const template = opts?.template ?? cat.template ?? guessTemplate(prompt);
      const live = LIVE_CATEGORIES.includes(category);
      const id = uid("p");
      const userMsg: Message = { id: uid("m"), role: "user", text: prompt, createdAt: now() };
      const project: Project = {
        id,
        title: titleFrom(prompt, template),
        template,
        category,
        prompt,
        createdAt: now(),
        status: "draft",
        activeVersionN: 0,
        working: opts?.design
          ? { ...opts.design, params: { ...opts.design.params } }
          : { params: { ...TEMPLATES[template].defaults }, color: "#52525b", material: "PLA" },
        versions: [],
        messages: [userMsg],
      };
      setProjects((ps) => [project, ...ps]);
      setCurrentId(id);
      if (!live) {
        simulate(["Đang đọc yêu cầu…"], () => {
          patchProject(id, (p) => ({
            ...p,
            messages: [
              ...p.messages,
              {
                id: uid("m"),
                role: "agent",
                text: `Agent cho mảng ${cat.label} chưa có trong bản demo này. Hiện mới chạy được In 3D và Phụ tùng cơ khí, bạn chọn một trong hai ở trang chủ để thử nhé.`,
                createdAt: now(),
              },
            ],
          }));
        });
        return id;
      }
      simulate(["Đang đọc yêu cầu…", "Đang viết mã CAD (build123d)…", "Đang kiểm tra khả năng in…"], () => {
        const design = project.working;
        patchProject(id, (p) => ({
          ...p,
          activeVersionN: 1,
          versions: [{ id: uid("v"), n: 1, ...design, note: "Bản đầu", author: "agent", createdAt: now() }],
          messages: [
            ...p.messages,
            {
              id: uid("m"),
              role: "agent",
              text: firstDesignText(template),
              versionN: 1,
              changes: TEMPLATES[template].params
                .filter((x) => x.kind === "range")
                .slice(0, 3)
                .map((x) => `${x.label} ${design.params[x.key]} ${"unit" in x ? x.unit : ""}`.trim()),
              code: generateCode(template, design),
              createdAt: now(),
            },
          ],
        }));
      });
      return id;
    },
    [patchProject, simulate],
  );

  const sendMessage = useCallback(
    (text: string) => {
      const proj = projects.find((p) => p.id === currentId);
      if (!proj || !text.trim()) return;
      const id = proj.id;
      patchProject(id, (p) => ({
        ...p,
        messages: [...p.messages, { id: uid("m"), role: "user", text, createdAt: now() }],
      }));
      simulate(["Đang đọc góp ý…", "Đang sửa mã CAD…", "Đang chạy lại kiểm tra in…"], () => {
        setProjects((ps) =>
          ps.map((p) => {
            if (p.id !== id) return p;
            if (p.category && !LIVE_CATEGORIES.includes(p.category)) {
              return {
                ...p,
                messages: [
                  ...p.messages,
                  { id: uid("m"), role: "agent", text: `Bản demo chưa có agent cho mảng ${categoryOf(p.category).label}, nên mình chưa sửa được.`, createdAt: now() },
                ],
              };
            }
            const res = mockAgent(p.template, p.working, text);
            if (!res.next) {
              return { ...p, messages: [...p.messages, { id: uid("m"), role: "agent", text: res.text, createdAt: now() }] };
            }
            const n = p.versions.length + 1;
            return {
              ...p,
              status: p.status === "approved" ? p.status : "revising",
              working: res.next,
              activeVersionN: n,
              versions: [
                ...p.versions,
                { id: uid("v"), n, ...res.next, note: res.changes.slice(0, 2).join(", "), author: "agent", createdAt: now() },
              ],
              messages: [
                ...p.messages,
                {
                  id: uid("m"),
                  role: "agent",
                  text: res.text,
                  versionN: n,
                  changes: res.changes,
                  code: generateCode(p.template, res.next),
                  createdAt: now(),
                },
              ],
            };
          }),
        );
      });
    },
    [currentId, patchProject, projects, simulate],
  );

  const setWorking = useCallback(
    (patch: Partial<DesignState>) => {
      patchProject(currentId, (p) => ({ ...p, working: { ...p.working, ...patch, params: { ...p.working.params, ...(patch.params ?? {}) } } }));
    },
    [currentId, patchProject],
  );

  const saveWorkingAsVersion = useCallback(() => {
    patchProject(currentId, (p) => {
      const n = p.versions.length + 1;
      const prev = p.versions.find((v) => v.n === p.activeVersionN);
      const def = TEMPLATES[p.template];
      const diffs: string[] = [];
      if (prev) {
        for (const d of def.params) {
          const a = prev.params[d.key];
          const b = p.working.params[d.key];
          if (a === b) continue;
          if (d.kind === "range") diffs.push(`${d.label} ${a} → ${b} ${d.unit}`);
          else if (d.kind === "toggle") diffs.push(`${d.label}: ${b ? "bật" : "tắt"}`);
          else diffs.push(`${d.label} → ${d.options.find((o) => o.value === b)?.label}`);
        }
        if (prev.color !== p.working.color) diffs.push("Đổi màu");
        if (prev.material !== p.working.material) diffs.push(`Vật liệu → ${p.working.material}`);
      }
      return {
        ...p,
        status: p.status === "approved" ? p.status : "revising",
        activeVersionN: n,
        versions: [...p.versions, { id: uid("v"), n, ...p.working, note: diffs.slice(0, 2).join(", ") || "Chỉnh tay", author: "user", createdAt: now() }],
        messages: [
          ...p.messages,
          {
            id: uid("m"),
            role: "agent",
            text: "Đã lưu phần bạn chỉnh thành phiên bản mới.",
            versionN: n,
            changes: diffs,
            code: generateCode(p.template, p.working),
            createdAt: now(),
          },
        ],
      };
    });
  }, [currentId, patchProject]);

  const restoreVersion = useCallback(
    (n: number) => {
      patchProject(currentId, (p) => {
        const v = p.versions.find((x) => x.n === n);
        if (!v) return p;
        return { ...p, activeVersionN: n, working: { params: { ...v.params }, color: v.color, material: v.material } };
      });
    },
    [currentId, patchProject],
  );

  const restoreAsLatest = useCallback(
    (n: number) => {
      patchProject(currentId, (p) => {
        const v = p.versions.find((x) => x.n === n);
        if (!v) return p;
        const next = p.versions.length + 1;
        const design = { params: { ...v.params }, color: v.color, material: v.material };
        return {
          ...p,
          status: p.status === "approved" ? p.status : "revising",
          working: design,
          activeVersionN: next,
          versions: [...p.versions, { id: uid("v"), n: next, ...design, note: `Khôi phục từ phiên bản ${n}`, author: "user", createdAt: now() }],
          messages: [
            ...p.messages,
            { id: uid("m"), role: "agent", text: `Đã khôi phục phiên bản ${n} thành phiên bản mới nhất.`, versionN: next, createdAt: now() },
          ],
        };
      });
    },
    [currentId, patchProject],
  );

  const approve = useCallback(
    (shopId: string, quantity: number) => {
      const p = projects.find((x) => x.id === currentId);
      if (!p) return null;
      const v = p.versions.find((x) => x.n === p.activeVersionN);
      if (!v) return null;
      const design: DesignState = { params: { ...v.params }, color: v.color, material: v.material };
      const m = computeMetrics(p.template, design);
      const shop = SHOPS.find((s) => s.id === shopId);
      const oid = uid("o");
      const code = `DH-${1046 + orders.filter((o) => !SEED_ORDERS.includes(o)).length}`;
      const t = now();
      const first = p.versions[0];
      const order: Order = {
        id: oid,
        code,
        projectId: p.id,
        title: p.title,
        template: p.template,
        design,
        versionN: v.n,
        quantity,
        price: m.price * quantity,
        grams: m.grams * quantity,
        hours: m.hours * quantity,
        shopId,
        status: "sent",
        customer: { name: "Bạn", city: shop?.city ?? "Hà Nội" },
        events: [
          { status: "draft", at: first?.createdAt ?? t, note: "Phiên bản 1" },
          ...(p.versions.length > 1
            ? [{ status: "revising" as const, at: p.versions[1].createdAt, note: `${p.versions.length - 1} lần chỉnh sửa` }]
            : []),
          { status: "approved", at: t, note: `Chốt phiên bản ${v.n}, đã thanh toán qua VietQR` },
          { status: "sent", at: t, note: `Gửi ${shop?.name ?? "xưởng"}` },
        ],
      };
      setOrders((os) => [order, ...os]);
      patchProject(p.id, (x) => ({
        ...x,
        status: "approved",
        orderId: oid,
        messages: [
          ...x.messages,
          {
            id: uid("m"),
            role: "agent",
            text: `Đã chốt phiên bản ${v.n} và gửi file in cho ${shop?.name ?? "xưởng"}. Mã đơn ${code}. Tiến độ xem ở mục Đơn hàng.`,
            createdAt: t,
          },
        ],
      }));
      return oid;
    },
    [currentId, orders, patchProject, projects],
  );

  const advanceOrder = useCallback(
    (orderId: string, status: OrderStatus, extra?: { note?: string; tracking?: string }) => {
      setOrders((os) =>
        os.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                tracking: extra?.tracking ?? o.tracking,
                events: [...o.events, { status, at: now(), note: extra?.note }],
              }
            : o,
        ),
      );
    },
    [],
  );

  const declineOrder = useCallback((orderId: string, reason: string) => {
    setOrders((os) =>
      os.map((o) => {
        if (o.id !== orderId) return o;
        const other = SHOPS.find((s) => s.id !== o.shopId)!;
        return {
          ...o,
          shopId: other.id,
          events: [...o.events, { status: "sent", at: now(), note: `Xưởng từ chối (${reason}), chuyển sang ${other.name}` }],
        };
      }),
    );
  }, []);

  const value = useMemo<Store>(
    () => ({
      projects,
      orders,
      currentId,
      thinking,
      setCurrent: setCurrentId,
      createProject,
      sendMessage,
      setWorking,
      saveWorkingAsVersion,
      restoreVersion,
      restoreAsLatest,
      approve,
      advanceOrder,
      declineOrder,
    }),
    [projects, orders, currentId, thinking, createProject, sendMessage, setWorking, saveWorkingAsVersion, restoreVersion, restoreAsLatest, approve, advanceOrder, declineOrder],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}

export function useCurrentProject() {
  const { projects, currentId } = useStore();
  return projects.find((p) => p.id === currentId) ?? projects[0];
}
