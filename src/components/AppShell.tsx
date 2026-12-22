"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Factory, House, Menu, Package, Plus, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { TEMPLATES } from "@/lib/templates";

const NAV = [
  { href: "/", label: "Trang chủ", icon: House },
  { href: "/orders", label: "Đơn hàng", icon: Package },
  { href: "/shop", label: "Cổng xưởng in", icon: Factory },
];

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-orange-600 text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round">
          <path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z" />
          <path d="M3 7l9 5 9-5M12 12v10" />
        </svg>
      </span>
      <span className="text-[17px] font-semibold tracking-tight text-stone-900">Phác</span>
    </span>
  );
}

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const { projects, currentId, setCurrent } = useStore();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center px-4">
        <Link href="/" onClick={onNavigate}>
          <Logo />
        </Link>
      </div>
      <div className="px-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex w-full items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-medium text-stone-800 shadow-sm ring-1 ring-stone-200 transition hover:ring-stone-300"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-600 text-white">
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          </span>
          Thiết kế mới
        </Link>
      </div>
      <nav className="mt-4 space-y-0.5 px-3">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition ${
                active ? "bg-stone-200/70 font-medium text-stone-900" : "text-stone-600 hover:bg-stone-200/40"
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-6 px-6 text-[11px] font-medium uppercase tracking-wider text-stone-400">Thiết kế gần đây</div>
      <div className="mt-1 flex-1 space-y-0.5 overflow-y-auto px-3 pb-3">
        {projects.map((p) => {
          const active = pathname.startsWith("/studio") && p.id === currentId;
          return (
            <button
              key={p.id}
              onClick={() => {
                setCurrent(p.id);
                router.push("/studio");
                onNavigate?.();
              }}
              className={`group flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-sm transition ${
                active ? "bg-stone-200/70 text-stone-900" : "text-stone-600 hover:bg-stone-200/40"
              }`}
            >
              <span className="text-xs">{TEMPLATES[p.template].emoji}</span>
              <span className="truncate">{p.title}</span>
              {p.status === "approved" && <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />}
            </button>
          );
        })}
      </div>
      <div className="border-t border-stone-200 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-800 text-xs font-semibold text-white">KD</span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-medium text-stone-800">Khách demo</p>
            <p className="text-xs text-stone-500">Bản prototype · dữ liệu giả</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const noop = () => () => {};
/** Prototype chạy hoàn toàn bằng dữ liệu giả phía trình duyệt, nên chỉ render nội dung sau khi hydrate. */
function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const hydrated = useHydrated();
  return (
    <div className="flex h-dvh overflow-hidden bg-[#faf8f4]">
      <aside className="hidden w-64 shrink-0 border-r border-stone-200 bg-[#f3f0ea] lg:block">
        <Sidebar />
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-stone-900/30" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-[#f3f0ea] shadow-xl">
            <button className="absolute right-3 top-3.5 rounded-md p-1.5 text-stone-500 hover:bg-stone-200" onClick={() => setOpen(false)} aria-label="Đóng menu">
              <X className="h-5 w-5" />
            </button>
            <Sidebar onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-12 items-center gap-2 border-b border-stone-200 px-3 lg:hidden">
          <button className="rounded-md p-1.5 text-stone-600 hover:bg-stone-200" onClick={() => setOpen(true)} aria-label="Mở menu">
            <Menu className="h-5 w-5" />
          </button>
          <Logo />
        </div>
        <main className="min-h-0 flex-1 overflow-y-auto">
          {hydrated ? (
            children
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="h-8 w-8 animate-spin rounded-lg border-2 border-orange-200 border-t-orange-600" />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
