"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/validation";
import { Alert, Checkbox, Field, Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PasswordInput } from "./PasswordInput";

export function RegisterForm({ next }: { next: string }) {
  const [state, action] = useActionState<FormState, FormData>(registerAction, {});
  const v = state.values ?? {};
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-5 pt-8">
      <input type="hidden" name="next" value={next} />
      {state.message && <Alert tone="error">{state.message}</Alert>}
      <Field label="Имя" name="name" error={e.name}>
        {(p) => <Input {...p} name="name" autoComplete="name" placeholder="Как к вам обращаться" required defaultValue={v.name} />}
      </Field>
      <Field label="Email" name="email" error={e.email}>
        {(p) => <Input {...p} name="email" type="email" autoComplete="email" placeholder="user@example.com" required defaultValue={v.email} />}
      </Field>
      <Field label="Пароль" name="password" error={e.password} hint="Не менее 8 символов">
        {(p) => <PasswordInput {...p} name="password" autoComplete="new-password" placeholder="••••••••" minLength={8} required />}
      </Field>
      <Field label="Повторите пароль" name="confirm" error={e.confirm}>
        {(p) => <Input {...p} name="confirm" type="password" autoComplete="new-password" placeholder="••••••••" required />}
      </Field>
      <div>
        <Checkbox
          name="terms"
          defaultChecked={v.terms === "on"}
          aria-invalid={e.terms ? true : undefined}
          label={<span className="text-[15px] text-muted">Принимаю <Link href="/terms" target="_blank" className="font-semibold text-brand-700 underline">условия использования</Link></span>}
        />
        {e.terms && <p className="text-[13px] font-medium text-danger" role="alert">{e.terms}</p>}
      </div>
      <SubmitButton className="w-full" pendingText="Создаём…">Создать аккаунт</SubmitButton>
    </form>
  );
}
