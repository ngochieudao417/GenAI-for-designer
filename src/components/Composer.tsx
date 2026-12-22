"use client";

import { ArrowUp, Paperclip } from "lucide-react";
import { useRef, useState } from "react";

export function Composer({
  onSubmit,
  placeholder,
  disabled,
  large = false,
  footer,
}: {
  onSubmit: (text: string) => void;
  placeholder: string;
  disabled?: boolean;
  large?: boolean;
  footer?: React.ReactNode;
}) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLTextAreaElement>(null);
  const submit = () => {
    const t = text.trim();
    if (!t || disabled) return;
    onSubmit(t);
    setText("");
    if (ref.current) ref.current.style.height = "";
  };
  return (
    <div className="rounded-2xl border border-stone-200 bg-white shadow-[0_2px_12px_-4px_rgba(28,25,23,0.12)] transition focus-within:border-stone-300 focus-within:shadow-[0_4px_18px_-6px_rgba(28,25,23,0.18)]">
      <textarea
        ref={ref}
        value={text}
        rows={large ? 3 : 1}
        onChange={(e) => {
          setText(e.target.value);
          e.target.style.height = "auto";
          e.target.style.height = Math.min(e.target.scrollHeight, 200) + "px";
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={placeholder}
        className={`block w-full resize-none bg-transparent px-4 pt-3.5 text-[15px] text-stone-900 outline-none placeholder:text-stone-400 ${large ? "min-h-[88px]" : ""}`}
      />
      <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5 pt-1">
        <div className="flex items-center gap-1">
          <button
            type="button"
            title="Đính kèm ảnh tham khảo (chưa có trong prototype)"
            className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-600"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          {footer}
        </div>
        <button
          type="button"
          onClick={submit}
          disabled={!text.trim() || disabled}
          aria-label="Gửi"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-600 text-white transition hover:bg-orange-700 disabled:bg-stone-200 disabled:text-stone-400"
        >
          <ArrowUp className="h-4 w-4" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}
