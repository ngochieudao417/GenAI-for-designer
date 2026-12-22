"use client";

import { PanelLeftIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

/** Thanh đầu trang và khung nội dung bo góc kiểu Vercel Chatbot. */
export function PageHeader({ children, right, className }: { children?: React.ReactNode; right?: React.ReactNode; className?: string }) {
  const { state, toggleSidebar, isMobile } = useSidebar();
  return (
    <header className={cn("flex h-14 shrink-0 items-center gap-2 bg-sidebar px-3", className)}>
      {(isMobile || state === "collapsed") && (
        <Button onClick={toggleSidebar} size="icon-sm" variant="ghost" aria-label="Mở thanh bên">
          <PanelLeftIcon className="size-4" />
        </Button>
      )}
      <div className="flex min-w-0 flex-1 items-center gap-2">{children}</div>
      {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
    </header>
  );
}

export function Surface({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative flex min-h-0 flex-1 flex-col overflow-hidden bg-background md:rounded-tl-[12px] md:border-t md:border-l md:border-border/40",
        className,
      )}
    >
      {children}
    </div>
  );
}
