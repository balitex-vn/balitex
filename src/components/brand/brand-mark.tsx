import { cn } from "@/lib/utils";

/** Ink tile with a serif "B" — the Concept 1 "Xưởng" mark. */
export function BrandMark({ className, title = "Balitex" }: { className?: string; title?: string }) {
  return (
    <span
      role={title ? "img" : undefined}
      aria-label={title || undefined}
      aria-hidden={!title}
      className={cn(
        "inline-grid size-8 shrink-0 place-items-center rounded-[9px] bg-primary font-serif text-[1.05em] font-semibold leading-none text-primary-foreground",
        className,
      )}
    >
      B
    </span>
  );
}
