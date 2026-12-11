import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ChevronDownIcon } from "@/components/icons";

/** Поле ввода из макета: высота ~49 px, рамка #b9cbcb, скругление 12 px. */
export const inputClass = cn(
  "block w-full min-h-[49px] rounded-md border border-line bg-card px-4 py-3 text-[16px] text-ink",
  "placeholder:text-placeholder transition-colors",
  "focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary/15",
  "aria-[invalid=true]:border-danger aria-[invalid=true]:ring-danger/10",
  "disabled:bg-surface disabled:text-muted",
);

type FieldProps = {
  label: ReactNode;
  name: string;
  error?: string;
  hint?: ReactNode;
  labelAside?: ReactNode;
  tone?: "muted" | "strong";
  children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => ReactNode;
  className?: string;
};

/**
 * Обёртка поля: подпись, само поле, подсказка и ошибка.
 * Ошибка связана с полем через aria-describedby — её зачитают экранные дикторы.
 */
export function Field({ label, name, error, hint, labelAside, tone = "strong", children, className }: FieldProps) {
  const id = `f-${name}`;
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className={cn("font-semibold", tone === "muted" ? "text-[13px] text-muted" : "text-[14px] text-ink")}>
          {label}
        </label>
        {labelAside}
      </div>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {hint && !error && <p id={`${id}-hint`} className="text-[13px] text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="text-[13px] font-medium text-danger" role="alert">{error}</p>}
    </div>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={cn(inputClass, props.className)} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <div className={cn("relative", className)}>
      <select {...props} className={cn(inputClass, "appearance-none pr-10")}>{children}</select>
      <ChevronDownIcon className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink" />
    </div>
  );
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={cn(inputClass, "min-h-28 resize-y", props.className)} />;
}

/** Чекбокс из макета: 22×22, рамка #0b6e6e, скругление 6 px. */
export function Checkbox({ label, className, ...props }: ComponentProps<"input"> & { label: ReactNode }) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-center gap-3 py-1.5 text-[16px] text-ink", className)}>
      <span className="relative inline-flex size-[22px] shrink-0">
        <input
          type="checkbox"
          {...props}
          className="peer size-[22px] cursor-pointer appearance-none rounded-[6px] border-[1.6px] border-primary bg-card transition-colors checked:bg-primary focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary"
        />
        <svg viewBox="0 0 16 16" className="pointer-events-none absolute inset-0 m-auto size-3.5 text-on-primary opacity-0 peer-checked:opacity-100" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 8.5l3 3 7-7" />
        </svg>
      </span>
      <span>{label}</span>
    </label>
  );
}

export function Alert({ tone = "info", children }: { tone?: "info" | "success" | "error"; children: ReactNode }) {
  const styles = {
    info: "bg-primary-soft text-primary-strong",
    success: "bg-primary-soft text-primary-strong border border-primary/20",
    error: "bg-danger-bg text-danger border border-danger/20",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("rounded-md px-4 py-3 text-[15px] font-medium", styles)}>
      {children}
    </div>
  );
}
