import { cn } from "@/lib/utils";

/** Keyboard key hint (Concept 1): mono 10.5px, 2px bottom border. Inherits colour on ink buttons via `tone="inverse"`. */
export function Kbd({ className, tone = "default", ...props }: React.HTMLAttributes<HTMLElement> & { tone?: "default" | "inverse" }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] border border-b-2 px-[5px] font-mono text-[10.5px] leading-4 font-medium",
        tone === "inverse" ? "border-white/25 bg-transparent text-current opacity-70" : "border-border bg-card text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
