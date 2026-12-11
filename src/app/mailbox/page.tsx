import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { Footer } from "@/components/layout/Footer";
import { Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { getCurrentUser } from "@/server/auth";
import { inbox } from "@/server/mail";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Учебная почта", robots: { index: false } };

type Props = { searchParams: Promise<{ email?: string }> };

/**
 * Учебная почта: показывает письма, которые сайт «отправил» на указанный адрес
 * (подтверждения броней, ссылки сброса пароля). Заменяет настоящий почтовый сервер.
 */
export default async function MailboxPage({ searchParams }: Props) {
  const user = await getCurrentUser();
  const email = ((await searchParams).email ?? user?.email ?? "").trim();
  const letters = email ? inbox(email) : [];
  return (
    <>
      <PageHero title="Учебная почта" subtitle="Здесь видны письма, которые сайт отправляет пользователям. В реальном проекте их доставлял бы почтовый сервис." />
      <main id="main" className="container-page pt-8 pb-16 md:pt-12">
        <form method="get" className="flex flex-col gap-3 rounded-xl bg-card p-6 sm:flex-row sm:items-end">
          <Field label="Email получателя" name="email" className="flex-1">
            {(p) => <Input {...p} name="email" type="email" defaultValue={email} placeholder="user@example.com" required />}
          </Field>
          <Button type="submit" size="lg">Показать письма</Button>
        </form>
        <div className="mt-6 flex flex-col gap-4">
          {email && letters.length === 0 && <p className="rounded-xl bg-card p-6 text-muted">Писем для {email} пока нет.</p>}
          {letters.map((m) => (
            <article key={m.id} className="rounded-xl bg-card p-6" data-testid="email">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-[18px] font-bold">{m.subject}</h2>
                <time className="text-[13px] text-muted" dateTime={m.createdAt}>{formatDateTime(m.createdAt)}</time>
              </div>
              <p className="mt-1 text-[13px] text-muted">Кому: {m.to}</p>
              <p className="mt-3 text-[15px] leading-[1.6] whitespace-pre-line text-ink">{m.body}</p>
              {m.link && (
                <Link href={m.link} className="mt-4 inline-flex min-h-11 items-center rounded-md bg-primary px-5 font-semibold text-on-primary hover:bg-primary-strong">
                  Открыть ссылку из письма
                </Link>
              )}
            </article>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
