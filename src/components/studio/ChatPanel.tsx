"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Code } from "lucide-react";
import type { Project } from "@/lib/types";
import { useStore } from "@/lib/store";
import { fmtTime } from "@/lib/format";
import { Composer } from "@/components/Composer";

const QUICK = ["Rộng hơn chút", "Dày hơn cho chắc", "Đổi sang màu đen", "Dùng PETG"];

function CodeBlock({ code }: { code: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2 overflow-hidden rounded-lg border border-stone-200 bg-stone-50">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-100"
      >
        <Code className="h-3.5 w-3.5" />
        Mã CAD build123d
        <ChevronDown className={`ml-auto h-3.5 w-3.5 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <pre className="scrollbar-thin max-h-72 overflow-auto border-t border-stone-200 bg-[#1f1d1b] px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-stone-200">
          {code}
        </pre>
      )}
    </div>
  );
}

export function ChatPanel({ project }: { project: Project }) {
  const { sendMessage, thinking, restoreVersion } = useStore();
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [project.messages.length, thinking]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="scrollbar-thin min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-5">
        {project.messages.map((m) =>
          m.role === "user" ? (
            <div key={m.id} className="animate-rise flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-md bg-stone-200/70 px-3.5 py-2 text-[14px] leading-relaxed text-stone-900">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={m.id} className="animate-rise flex gap-2.5">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-orange-600 text-[10px] font-bold text-white">
                P
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] leading-relaxed text-stone-800">{m.text}</p>
                {m.versionN && (
                  <div className="mt-2 rounded-xl border border-stone-200 bg-white p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-stone-800">Phiên bản {m.versionN}</span>
                      {project.activeVersionN !== m.versionN ? (
                        <button
                          onClick={() => restoreVersion(m.versionN!)}
                          className="rounded-md px-2 py-0.5 text-xs font-medium text-orange-700 hover:bg-orange-50"
                        >
                          Xem bản này
                        </button>
                      ) : (
                        <span className="rounded-md bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">Đang xem</span>
                      )}
                    </div>
                    {m.changes && m.changes.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {m.changes.map((c) => (
                          <span key={c} className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11.5px] text-stone-600">
                            {c}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {m.code && <CodeBlock code={m.code} />}
                <p className="mt-1 text-[11px] text-stone-400">{fmtTime(m.createdAt)}</p>
              </div>
            </div>
          ),
        )}
        {thinking && (
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-orange-600 text-[10px] font-bold text-white">P</span>
            <span className="flex items-center gap-2 text-sm text-stone-500">
              <span className="flex gap-0.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-orange-500" style={{ animationDelay: `${i * 120}ms` }} />
                ))}
              </span>
              {thinking}
            </span>
          </div>
        )}
        <div ref={end} />
      </div>
      <div className="border-t border-stone-200/70 bg-[#faf8f4] px-4 pb-4 pt-3">
        {project.status !== "approved" && (
          <div className="scrollbar-thin mb-2 flex gap-1.5 overflow-x-auto pb-0.5">
            {QUICK.map((q) => (
              <button
                key={q}
                disabled={!!thinking}
                onClick={() => sendMessage(q)}
                className="shrink-0 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-xs text-stone-600 transition hover:border-stone-300 hover:text-stone-900 disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        )}
        <Composer
          onSubmit={sendMessage}
          disabled={!!thinking || project.status === "approved"}
          placeholder={project.status === "approved" ? "Thiết kế đã được duyệt và gửi xưởng" : "Góp ý để agent sửa thiết kế…"}
        />
      </div>
    </div>
  );
}
