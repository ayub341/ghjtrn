import { cn } from "@/lib/cn";

/** Плашка с цифрой из макета («Почему с Тропой удобно», «Что дальше»). */
export function StepNumber({ n, size = "lg" }: { n: number; size?: "md" | "lg" }) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center bg-primary-soft font-display font-bold text-primary",
        size === "lg" ? "size-12 rounded-[14px] text-[20px]" : "size-10 rounded-md text-[18px]",
      )}
      aria-hidden
    >
      {n}
    </div>
  );
}
