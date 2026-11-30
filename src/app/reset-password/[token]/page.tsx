import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { ResetPasswordForm } from "@/components/forms/PasswordForms";
import { Alert } from "@/components/ui/Field";
import { findValidReset } from "@/server/auth";

export const metadata: Metadata = { title: "Новый пароль" };

export default async function ResetPasswordPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const valid = findValidReset(token) !== null;
  return (
    <AuthLayout title="Новый пароль" text="Придумайте надёжный пароль: не короче 8 символов, лучше — фраза из нескольких слов.">
      <h1 className="text-[30px] font-extrabold tracking-[-0.8px] text-ink md:text-[36px]">Задайте новый пароль</h1>
      {valid ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="pt-8">
          <Alert tone="error">Ссылка устарела или уже использована.</Alert>
          <Link href="/forgot-password" className="mt-6 inline-block font-semibold text-brand-700 hover:underline">Запросить новую ссылку</Link>
        </div>
      )}
    </AuthLayout>
  );
}
