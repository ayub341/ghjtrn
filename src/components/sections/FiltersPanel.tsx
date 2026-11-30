"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Обёртка блока фильтров. На компьютере всегда раскрыт,
 * на телефоне и планшете по умолчанию свёрнут, чтобы результаты были видны сразу.
 */
export function FiltersPanel({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => { if (ref.current) ref.current.open = mq.matches; };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return <details ref={ref} className={className} open>{children}</details>;
}
