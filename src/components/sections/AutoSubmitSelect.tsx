"use client";

import type { ComponentProps } from "react";
import { Select } from "@/components/ui/Field";

/** Выпадающий список, который сразу отправляет форму при выборе (сортировка). */
export function AutoSubmitSelect(props: ComponentProps<"select">) {
  return (
    <Select
      {...props}
      onChange={(e) => {
        const form = e.currentTarget.form;
        if (form) form.requestSubmit();
      }}
    />
  );
}
