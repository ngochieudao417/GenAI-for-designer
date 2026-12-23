"use client";

import { useEffect, useState } from "react";
import type { DesignState, TemplateId } from "@/lib/types";
import { renderThumbnail } from "@/lib/thumbnail";
import { BoxIcon } from "@/components/icons";
import { cn } from "@/lib/utils";

/** Ảnh tĩnh của mô hình, chụp bằng một renderer dùng chung. */
export function ModelThumb({ template, design, className }: { template: TemplateId; design?: DesignState; className?: string }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    if (!design) return;
    const t = setTimeout(() => setSrc(renderThumbnail(template, design)), 0);
    return () => clearTimeout(t);
  }, [template, design]);
  return (
    <div className={cn("flex items-center justify-center bg-gradient-to-b from-muted/30 to-muted/70", className)}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-contain p-2" />
      ) : (
        <BoxIcon className="size-6 text-muted-foreground/40" />
      )}
    </div>
  );
}
