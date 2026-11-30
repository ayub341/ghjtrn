"use client";

import { useActionState } from "react";
import { forgotPasswordAction, resetPasswordAction } from "@/app/actions/auth";
import type { FormState } from "@/lib/validation";
import { Alert, Field, Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PasswordInput } from "./PasswordInput";
import Link from "next/link";

export function ForgotPasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(forgotPasswordAction, {});
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-5 pt-8">
      {state.ok && (
        <Alert tone="success">
          {state.message}{" "}
          <Link href={`/mailbox?email=${encodeURIComponent(state.values?.email ?? "")}`} className="underline">Открыть учебную почту</Link>
        </Alert>
      )}
      <Field label="Email" name="email" error={e.email}>
        {(p) => <Input {...p} name="email" type="email" autoComplete="email" placeholder="user@example.com" required defaultValue={state.values?.email} />}
      </Field>
      <SubmitButton className="w-full" pendingText="Отправляем…">Отправить ссылку</SubmitButton>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState<FormState, FormData>(resetPasswordAction, {});
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-5 pt-8">
      <input type="hidden" name="token" value={token} />
      {state.message && <Alert tone="error">{state.message} <Link href="/forgot-password" className="underline">Запросить снова</Link></Alert>}
      <Field label="Новый пароль" name="password" error={e.password} hint="Не менее 8 символов">
        {(p) => <PasswordInput {...p} name="password" autoComplete="new-password" required minLength={8} />}
      </Field>
      <Field label="Повторите пароль" name="confirm" error={e.confirm}>
        {(p) => <Input {...p} name="confirm" type="password" autoComplete="new-password" required />}
      </Field>
      <SubmitButton className="w-full" pendingText="Сохраняем…">Сохранить пароль</SubmitButton>
    </form>
  );
}
