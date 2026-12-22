"use client";

import { useState } from "react";
import { ArrowUpIcon, PaperclipIcon } from "@/components/icons";
import {
  PromptInput,
  PromptInputAction,
  PromptInputActions,
  PromptInputTextarea,
} from "@/components/prompt-kit/prompt-input";
import { cn } from "@/lib/utils";

/** Ô nhập kiểu Vercel Chatbot, dựng trên PromptInput của prompt-kit. */
export function ChatComposer({
  onSubmit,
  placeholder,
  disabled,
  busy,
  tall = false,
  left,
  className,
}: {
  onSubmit: (text: string) => void;
  placeholder: string;
  disabled?: boolean;
  busy?: boolean;
  tall?: boolean;
  left?: React.ReactNode;
  className?: string;
}) {
  const [value, setValue] = useState("");
  const send = () => {
    const t = value.trim();
    if (!t || disabled || busy) return;
    onSubmit(t);
    setValue("");
  };
  return (
    <PromptInput
      value={value}
      onValueChange={setValue}
      onSubmit={send}
      isLoading={busy}
      disabled={disabled}
      className={cn(
        "rounded-2xl border border-border/40 bg-card/70 p-0 shadow-[var(--shadow-composer)] transition-shadow duration-300 focus-within:shadow-[var(--shadow-composer-focus)]",
        className,
      )}
    >
      <PromptInputTextarea
        placeholder={placeholder}
        className={cn(
          "px-4 pt-3.5 pb-1.5 text-[13px] leading-relaxed placeholder:text-muted-foreground/40",
          tall ? "min-h-24" : "min-h-12",
        )}
      />
      <PromptInputActions className="justify-between px-3 pb-3">
        <div className="flex items-center gap-1">
          <PromptInputAction tooltip="Đính kèm ảnh tham khảo (chưa có trong prototype)">
            <button
              type="button"
              className="flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <PaperclipIcon className="size-3.5" />
            </button>
          </PromptInputAction>
          {left}
        </div>
        <PromptInputAction tooltip="Gửi (Enter)">
          <button
            type="button"
            onClick={send}
            disabled={!value.trim() || disabled || busy}
            aria-label="Gửi"
            className="flex size-7 items-center justify-center rounded-xl bg-foreground text-background transition-all duration-200 hover:opacity-85 active:scale-95 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground/30"
          >
            <ArrowUpIcon className="size-4" />
          </button>
        </PromptInputAction>
      </PromptInputActions>
    </PromptInput>
  );
}
