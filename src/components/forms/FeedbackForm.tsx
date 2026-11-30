"use client";

import { useActionState } from "react";
import { feedbackAction } from "@/app/actions/account";
import type { FormState } from "@/lib/validation";
import { Alert, Field, Input, Textarea } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function FeedbackForm() {
  const [state, action] = useActionState<FormState, FormData>(feedbackAction, {});
  const e = state.errors ?? {};
  const v = state.ok ? {} : (state.values ?? {});
  return (
    <form action={action} noValidate className="flex flex-col gap-5">
      {state.message && <Alert tone={state.ok ? "success" : "error"}>{state.message}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Имя" name="name" error={e.name}>
          {(p) => <Input {...p} name="name" autoComplete="name" defaultValue={v.name} required />}
        </Field>
        <Field label="Email" name="email" error={e.email}>
          {(p) => <Input {...p} name="email" type="email" autoComplete="email" defaultValue={v.email} required />}
        </Field>
      </div>
      <Field label="Сообщение" name="message" error={e.message}>
        {(p) => <Textarea {...p} name="message" rows={5} maxLength={1000} defaultValue={v.message} required placeholder="Вопрос о туре, пожелание или идея для нового направления" />}
      </Field>
      <SubmitButton size="md" className="self-start" pendingText="Отправляем…">Отправить</SubmitButton>
    </form>
  );
}
