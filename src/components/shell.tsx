"use client";

import { useSyncExternalStore } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppSidebar } from "@/components/app-sidebar";

const noop = () => () => {};
/** Prototype chạy hoàn toàn bằng dữ liệu giả phía trình duyệt, nên chỉ render nội dung sau khi hydrate. */
function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}

export function Shell({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  if (!hydrated) {
    return (
      <div className="flex h-dvh items-center justify-center bg-sidebar">
        <span className="size-5 animate-spin rounded-full border-2 border-muted-foreground/20 border-t-foreground" />
      </div>
    );
  }
  return (
    <TooltipProvider delayDuration={200}>
      <SidebarProvider className="h-dvh">
        <AppSidebar />
        <SidebarInset className="h-dvh min-w-0 overflow-hidden">{children}</SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
