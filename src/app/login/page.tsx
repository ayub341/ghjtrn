import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { LoginForm } from "@/components/forms/LoginForm";
import { getCurrentUser, safeNext } from "@/server/auth";

export const metadata: Metadata = { title: "Вход" };

type Props = { searchParams: Promise<Record<string, string | undefined>> };

/** Экран «Вход» из Figma. */
export default async function LoginPage({ searchParams }: Props) {
  const q = await searchParams;
  const next = safeNext(q.next);
  if (await getCurrentUser()) redirect(next);
  return (
    <AuthLayout title="С возвращением" text="Войдите, чтобы увидеть сохранённые туры и свои бронирования.">
      <h1 className="text-[30px] font-extrabold tracking-[-0.8px] text-ink md:text-[36px]">Вход в аккаунт</h1>
      <p className="pt-3 text-[16px] text-muted">
        {q.next ? "Чтобы продолжить, войдите в аккаунт" : "Введите email и пароль"}
      </p>
      <LoginForm next={next} notice={q.reset ? "Пароль обновлён. Войдите с новым паролем." : undefined} />
      <p className="pt-7 text-[15px] text-muted">
        Нет аккаунта?{" "}
        <Link href={`/register${q.next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand-700 hover:underline">
          Зарегистрироваться
        </Link>
      </p>
    </AuthLayout>
  );
}
