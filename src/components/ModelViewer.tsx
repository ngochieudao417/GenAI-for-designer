"use client";

import dynamic from "next/dynamic";
import { Box } from "lucide-react";

const ModelCanvas = dynamic(() => import("./ModelCanvas"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#f4f2ee] text-stone-400">
      <Box className="h-6 w-6 animate-pulse" />
    </div>
  ),
});

export default ModelCanvas;
