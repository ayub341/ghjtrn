import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { ForgotPasswordForm } from "@/components/forms/PasswordForms";

export const metadata: Metadata = { title: "Восстановление пароля" };

export default function ForgotPasswordPage() {
  return (
    <AuthLayout title="Вернём доступ" text="Пришлём ссылку для нового пароля. Бронирования и избранное сохранятся.">
      <h1 className="text-[30px] font-extrabold tracking-[-0.8px] text-ink md:text-[36px]">Забыли пароль?</h1>
      <p className="pt-3 text-[16px] text-muted">Укажите email, который использовали при регистрации</p>
      <ForgotPasswordForm />
      <p className="pt-7 text-[15px] text-muted">
        Вспомнили? <Link href="/login" className="font-semibold text-brand-700 hover:underline">Войти</Link>
      </p>
    </AuthLayout>
  );
}
