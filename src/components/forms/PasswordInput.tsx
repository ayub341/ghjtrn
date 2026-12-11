"use client";

import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/Field";

/** Поле пароля с кнопкой «Показать» — как в макете экрана входа. */
export function PasswordInput(props: ComponentProps<"input">) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex gap-2">
      <Input {...props} type={visible ? "text" : "password"} className="flex-1" />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="min-h-11 shrink-0 rounded-md border border-line bg-card px-4 text-[14px] font-semibold text-primary hover:bg-primary-soft"
        aria-pressed={visible}
        aria-label={visible ? "Скрыть пароль" : "Показать пароль"}
      >
        {visible ? "Скрыть" : "Показать"}
      </button>
    </div>
  );
}
