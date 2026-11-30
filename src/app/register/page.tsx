import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { RegisterForm } from "@/components/forms/RegisterForm";
import { getCurrentUser, safeNext } from "@/server/auth";

export const metadata: Metadata = { title: "Регистрация" };

type Props = { searchParams: Promise<Record<string, string | undefined>> };

/** Экран «Регистрация» из Figma. */
export default async function RegisterPage({ searchParams }: Props) {
  const q = await searchParams;
  const next = safeNext(q.next);
  if (await getCurrentUser()) redirect(next);
  return (
    <AuthLayout title="Ваши поездки в одном аккаунте" text="Сохраняйте туры, следите за бронированиями и меняйте планы без звонков.">
      <h1 className="text-[30px] font-extrabold tracking-[-0.8px] text-ink md:text-[36px]">Создайте аккаунт</h1>
      <p className="pt-3 text-[16px] text-muted">Это займёт меньше минуты</p>
      <RegisterForm next={next} />
      <p className="pt-7 text-[15px] text-muted">
        Уже есть аккаунт?{" "}
        <Link href={`/login${q.next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-brand-700 hover:underline">Войти</Link>
      </p>
    </AuthLayout>
  );
}
