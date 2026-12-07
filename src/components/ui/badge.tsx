import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/** Status pill — muted soft background, strong text; `dot` adds the leading status dot from the design system. */
const badgeVariants = cva(
  "inline-flex h-5 items-center justify-center gap-1.5 rounded-full border border-transparent px-2 text-[11.5px] font-medium whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-neutral-soft text-neutral",
        outline: "border-border bg-transparent text-muted-foreground",
        success: "bg-success-soft text-success",
        warning: "bg-warning-soft text-warning",
        danger: "bg-destructive-soft text-destructive",
        info: "bg-cham-soft text-cham",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  dot = false,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & VariantProps<typeof badgeVariants> & { dot?: boolean }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props}>
      {dot ? <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" /> : null}
      {children}
    </div>
  );
}
