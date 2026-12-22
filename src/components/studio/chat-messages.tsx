"use client";

import { useState } from "react";
import { BoxIcon, ChevronDownIcon, CodeIcon, SparklesIcon } from "lucide-react";
import { ChatContainerContent, ChatContainerRoot, ChatContainerScrollAnchor } from "@/components/prompt-kit/chat-container";
import { Message, MessageContent } from "@/components/prompt-kit/message";
import { ScrollButton } from "@/components/prompt-kit/scroll-button";
import { TextShimmer } from "@/components/prompt-kit/text-shimmer";
import type { Project } from "@/lib/types";
import { TEMPLATES } from "@/lib/templates";
import { fmtTime } from "@/lib/format";
import { cn } from "@/lib/utils";

function AgentAvatar() {
  return (
    <div className="flex h-[calc(13px*1.65)] shrink-0 items-center">
      <div className="flex size-7 items-center justify-center rounded-lg bg-muted/60 text-muted-foreground ring-1 ring-border/50">
        <SparklesIcon className="size-3.5" />
      </div>
    </div>
  );
}

function CodeToggle({ code }: { code: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-border/50">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2 px-3 py-2 text-[12px] text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
      >
        <CodeIcon className="size-3.5" />
        Mã CAD build123d
        <ChevronDownIcon className={cn("ml-auto size-3.5 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <pre className="scrollbar-thin max-h-72 overflow-auto border-t border-border/50 bg-muted/40 px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-foreground/85">
          {code}
        </pre>
      )}
    </div>
  );
}

export function ChatMessages({
  project,
  thinking,
  onOpenVersion,
}: {
  project: Project;
  thinking: string | null;
  onOpenVersion: (n: number) => void;
}) {
  const def = TEMPLATES[project.template];
  return (
    <ChatContainerRoot className="relative min-h-0 flex-1">
      <ChatContainerContent className="mx-auto max-w-3xl gap-6 px-3 py-6 md:px-5">
        {project.messages.map((m) =>
          m.role === "user" ? (
            <Message key={m.id} className="fade-up flex-col items-end gap-1">
              <MessageContent className="w-fit max-w-[min(85%,56ch)] rounded-2xl rounded-br-lg border border-border/30 bg-gradient-to-br from-secondary to-muted px-3.5 py-2 text-[13px] leading-[1.65] text-foreground shadow-[var(--shadow-card)]">
                {m.text}
              </MessageContent>
            </Message>
          ) : (
            <Message key={m.id} className="message-fade-in items-start">
              <AgentAvatar />
              <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                <MessageContent className="bg-transparent p-0 text-[13px] leading-[1.65] text-foreground">{m.text}</MessageContent>
                {m.versionN && (
                  <button
                    onClick={() => onOpenVersion(m.versionN!)}
                    className={cn(
                      "group w-full max-w-md rounded-xl border bg-card text-left shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-px hover:shadow-[var(--shadow-float)]",
                      project.activeVersionN === m.versionN ? "border-foreground/25" : "border-border/60",
                    )}
                  >
                    <div className="flex items-center gap-2.5 px-3 py-2.5">
                      <span className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                        <BoxIcon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">{def.name}</span>
                        <span className="block text-[11px] text-muted-foreground">Phiên bản {m.versionN}</span>
                      </span>
                      <span className="rounded-md bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors group-hover:bg-foreground group-hover:text-background">
                        {project.activeVersionN === m.versionN ? "Đang xem" : "Mở"}
                      </span>
                    </div>
                    {m.changes && m.changes.length > 0 && (
                      <div className="flex flex-wrap gap-1 border-t border-border/50 px-3 py-2">
                        {m.changes.map((c) => (
                          <span key={c} className="rounded-md bg-muted/70 px-1.5 py-0.5 text-[11px] text-muted-foreground">
                            {c}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                )}
                {m.code && <CodeToggle code={m.code} />}
                <span className="text-[11px] text-muted-foreground/60">{fmtTime(m.createdAt)}</span>
              </div>
            </Message>
          ),
        )}
        {thinking && (
          <Message className="items-start">
            <AgentAvatar />
            <TextShimmer className="text-[13px] leading-[1.65]">{thinking}</TextShimmer>
          </Message>
        )}
        <ChatContainerScrollAnchor />
      </ChatContainerContent>
      <div className="absolute right-4 bottom-3">
        <ScrollButton className="size-8 rounded-full border-border/50 bg-card/90 shadow-[var(--shadow-float)] backdrop-blur-lg" />
      </div>
    </ChatContainerRoot>
  );
}
