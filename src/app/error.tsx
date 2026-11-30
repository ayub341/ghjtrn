"use client";

import { Button } from "@/components/ui/Button";

/** Страница на случай непредвиденной ошибки сервера. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="container-page flex flex-1 flex-col items-center justify-center py-24 text-center">
      <h1 className="text-[32px] font-extrabold">Что-то пошло не так</h1>
      <p className="mt-3 max-w-md text-muted">Мы уже знаем о проблеме. Попробуйте обновить страницу.</p>
      <Button className="mt-8" onClick={reset} size="lg">Попробовать снова</Button>
    </main>
  );
}
