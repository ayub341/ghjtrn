"use client";

import { useActionState } from "react";
import { changePasswordAction, updateProfileAction } from "@/app/actions/account";
import type { FormState } from "@/lib/validation";
import { Alert, Field, Input } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { PasswordInput } from "./PasswordInput";

export function ProfileForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const [state, action] = useActionState<FormState, FormData>(updateProfileAction, {});
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-5 rounded-xl bg-white p-6 md:p-8">
      <h2 className="font-display text-[22px] font-bold">Личные данные</h2>
      {state.message && <Alert tone={state.ok ? "success" : "error"}>{state.message}</Alert>}
      <Field label="Имя" name="name" error={e.name}>
        {(p) => <Input {...p} name="name" autoComplete="name" defaultValue={state.values?.name ?? name} required />}
      </Field>
      <Field label="Телефон" name="phone" error={e.phone} hint="Подставится при бронировании">
        {(p) => <Input {...p} name="phone" type="tel" autoComplete="tel" placeholder="+7 700 123 45 67" defaultValue={state.values?.phone ?? phone} />}
      </Field>
      <Field label="Email" name="email-readonly" hint="Email используется для входа и не меняется">
        {(p) => <Input {...p} value={email} disabled readOnly />}
      </Field>
      <SubmitButton size="md" className="self-start" pendingText="Сохраняем…">Сохранить</SubmitButton>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, action] = useActionState<FormState, FormData>(changePasswordAction, {});
  const e = state.errors ?? {};
  return (
    <form action={action} noValidate className="flex flex-col gap-5 rounded-xl bg-white p-6 md:p-8">
      <h2 className="font-display text-[22px] font-bold">Смена пароля</h2>
      {state.message && <Alert tone={state.ok ? "success" : "error"}>{state.message}</Alert>}
      <Field label="Текущий пароль" name="current" error={e.current}>
        {(p) => <PasswordInput {...p} name="current" autoComplete="current-password" required />}
      </Field>
      <Field label="Новый пароль" name="password" error={e.password} hint="Не менее 8 символов">
        {(p) => <Input {...p} name="password" type="password" autoComplete="new-password" required />}
      </Field>
      <Field label="Повторите новый пароль" name="confirm" error={e.confirm}>
        {(p) => <Input {...p} name="confirm" type="password" autoComplete="new-password" required />}
      </Field>
      <SubmitButton size="md" className="self-start" pendingText="Сохраняем…">Изменить пароль</SubmitButton>
    </form>
  );
}
