"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";

/** Кнопка отправки формы: пока сервер отвечает, блокируется и показывает «…». */
export function SubmitButton({
  children, pendingText, variant = "primary", size = "lg", className,
}: { children: React.ReactNode; pendingText?: string; variant?: ButtonVariant; size?: ButtonSize; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} size={size} className={className} disabled={pending} aria-busy={pending}>
      {pending ? (pendingText ?? "Отправляем…") : children}
    </Button>
  );
}
