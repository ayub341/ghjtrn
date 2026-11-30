"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/validation";
import { Alert, Checkbox, Field, Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PasswordInput } from "./PasswordInput";

export function LoginForm({ next, notice }: { next: string; notice?: string }) {
  const [state, action] = useActionState<FormState, FormData>(loginAction, {});
  const v = state.values ?? {};
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-5 pt-8">
      <input type="hidden" name="next" value={next} />
      {notice && !state.message && <Alert tone="success">{notice}</Alert>}
      {state.message && <Alert tone="error">{state.message}</Alert>}
      <Field label="Email" name="email" error={e.email}>
        {(p) => <Input {...p} name="email" type="email" autoComplete="email" placeholder="user@example.com" required defaultValue={v.email} />}
      </Field>
      <Field
        label="Пароль"
        name="password"
        error={e.password}
        labelAside={<Link href="/forgot-password" className="text-[14px] font-semibold text-brand-700 hover:underline">Забыли пароль?</Link>}
      >
        {(p) => <PasswordInput {...p} name="password" autoComplete="current-password" placeholder="••••••••" required />}
      </Field>
      <Checkbox name="remember" defaultChecked={v.remember === "on"} label={<span className="text-[15px] text-muted">Запомнить меня</span>} />
      <SubmitButton className="w-full" pendingText="Входим…">Войти</SubmitButton>
    </form>
  );
}
