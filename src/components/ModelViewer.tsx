"use client";

import dynamic from "next/dynamic";


const ModelCanvas = dynamic(() => import("./ModelCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <span className="size-5 animate-spin rounded-full border-2 border-muted-foreground/20 border-t-foreground" />
    </div>
  ),
});

export default ModelCanvas;
