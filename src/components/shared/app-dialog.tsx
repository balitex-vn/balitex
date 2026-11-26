"use client";

import type { ReactNode } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { FormFieldLayout } from "@/lib/ui/record-form-fields";
import { cn } from "@/lib/utils";

/** Shared modal widths — use with DialogFormShell for consistent data-entry UX. */
export type AppDialogSize = "sm" | "md" | "lg" | "xl";

/**
 * Fixed target width (not full-bleed max-w) + min-height so short forms stay visually balanced.
 * Content can grow taller; width stays capped per tier.
 */
const dialogSizeStyles: Record<AppDialogSize, { shell: string; height: string }> = {
  sm: {
    shell: "sm:w-[min(30rem,calc(100%-2rem))] sm:min-h-[16rem]",
    height: "max-h-[88dvh]",
  },
  md: {
    shell: "sm:w-[min(36rem,calc(100%-2rem))] sm:min-h-[20rem]",
    height: "max-h-[88dvh]",
  },
  lg: {
    shell: "sm:w-[min(40rem,calc(100%-2rem))] sm:min-h-[24rem]",
    height: "max-h-[88dvh]",
  },
  xl: {
    shell: "sm:w-[min(44rem,calc(100%-2rem))] sm:min-h-[28rem]",
    height: "max-h-[88dvh]",
  },
};

export function appDialogContentClass(size: AppDialogSize = "md", className?: string) {
  const { shell, height } = dialogSizeStyles[size];
  return cn(
    "flex h-auto min-h-0 w-full flex-col gap-0 overflow-hidden p-0",
    height,
    shell,
    className,
  );
}

export function AppDialog({
  open,
  onOpenChange,
  size = "md",
  className,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  size?: AppDialogSize;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent layout="app" className={appDialogContentClass(size, className)}>
        {children}
      </DialogContent>
    </Dialog>
  );
}

export type DialogGridColumns = 2 | 3;

/** Scrollable dialog body padding — matches shell header/footer insets. */
export function DialogFormBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col space-y-4 bg-card px-4 py-4 sm:px-5 sm:py-4.5", className)}>
      {children}
    </div>
  );
}

/** Grouped block inside a form dialog (personal, address, work, …). */
export function DialogFormSection({
  title,
  children,
  className,
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("space-y-3.5", className)}>
      <div className="flex items-center gap-2 px-0.5">
        <h3 className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{title}</h3>
        <div className="h-px flex-1 bg-border/50" />
      </div>
      {children}
    </section>
  );
}

/** Form grid: 12 columns on sm+ so fields can be 1/3, 1/2, or full dialog width. */
export function DialogFieldGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
  /** @deprecated Ignored — layout uses a 12-column grid via `fieldLayoutClass`. */
  columns?: DialogGridColumns;
}) {
  return (
    <div className={cn("grid grid-cols-1 gap-x-3 gap-y-4 sm:grid-cols-12 sm:gap-x-3.5 sm:gap-y-4.5", className)}>
      {children}
    </div>
  );
}

export function fieldLayoutClass(layout: FormFieldLayout = "half") {
  switch (layout) {
    case "third":
      return "sm:col-span-4";
    case "thirdLead":
      return "sm:col-span-4 sm:col-start-1";
    case "half":
      return "sm:col-span-6";
    case "wide":
    case "multilineWide":
      return "sm:col-span-8";
    case "full":
    case "multiline":
      return "sm:col-span-12";
    default:
      return "sm:col-span-6";
  }
}

/** @deprecated Use `FormFieldLayout` on `DialogDetailField` — same spans as form fields. */
export type DialogDetailLayout = "half" | "wide" | "full";

export function detailLayoutForField(layout: FormFieldLayout): FormFieldLayout {
  if (layout === "multiline" || layout === "multilineWide") return "full";
  return layout;
}

export type DialogDetailVariant = "rows" | "cards" | "compact";

/** Read-only fields in detail / scan dialogs — same 12-column proportions as `DialogFieldGrid`. */
export function DialogDetailGrid({
  children,
  className,
  variant = "compact",
}: {
  children: ReactNode;
  className?: string;
  variant?: DialogDetailVariant;
  /** @deprecated Ignored — uses 12-column grid via `fieldLayoutClass`. */
  columns?: DialogGridColumns;
}) {
  if (variant === "rows") {
    return (
      <dl
        className={cn(
          "overflow-hidden rounded-xl border border-border/55 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-border/30",
          className,
        )}
      >
        {children}
      </dl>
    );
  }

  if (variant === "cards") {
    return (
      <dl className={cn("grid grid-cols-1 gap-2.5 sm:grid-cols-12 sm:gap-2.5", className)}>{children}</dl>
    );
  }

  return (
    <dl
      className={cn(
        "grid grid-cols-1 gap-x-4 gap-y-3.5 rounded-xl border border-border/60 bg-linear-to-b from-muted/20 to-muted/5 p-3.5 sm:grid-cols-12 sm:gap-x-5 sm:p-4",
        className,
      )}
    >
      {children}
    </dl>
  );
}

function detailLayoutToFormLayout(layout: FormFieldLayout | DialogDetailLayout): FormFieldLayout {
  if (layout === "wide") return "wide";
  if (layout === "full") return "full";
  if (layout === "half") return "half";
  return layout;
}

export function DialogDetailField({
  label,
  value,
  layout = "half",
  variant = "compact",
}: {
  label: string;
  value: ReactNode;
  layout?: FormFieldLayout | DialogDetailLayout;
  variant?: DialogDetailVariant;
}) {
  const span = fieldLayoutClass(detailLayoutToFormLayout(layout));

  const multiline =
    layout === "multiline" || layout === "multilineWide" || layout === "full" || layout === "wide";

  if (variant === "rows") {
    return (
      <div
        className={cn(
          "border-b border-border/45 px-4 py-3 last:border-b-0",
          multiline
            ? "space-y-1.5"
            : "grid grid-cols-1 gap-1 sm:grid-cols-[minmax(8rem,31%)_minmax(0,1fr)] sm:items-start sm:gap-x-5 sm:gap-y-0",
        )}
      >
        <dt className="text-[12px] font-medium leading-snug text-muted-foreground sm:pt-0.5">{label}</dt>
        <dd
          className={cn(
            "text-sm leading-snug break-words text-foreground",
            multiline ? "whitespace-pre-wrap" : "font-medium sm:font-normal",
          )}
        >
          {value}
        </dd>
      </div>
    );
  }

  if (variant === "cards") {
    return (
      <div
        className={cn(
          "min-w-0 rounded-lg border border-border/55 bg-card/90 px-3.5 py-2.5 shadow-[0_1px_0_rgba(15,23,42,0.03)] ring-1 ring-border/35",
          span,
        )}
      >
        <dt className="text-[10px] font-semibold uppercase tracking-[0.06em] text-muted-foreground/80">{label}</dt>
        <dd
          className={cn(
            "mt-1.5 text-sm leading-snug break-words text-foreground",
            multiline ? "whitespace-pre-wrap" : null,
          )}
        >
          {value}
        </dd>
      </div>
    );
  }

  return (
    <div className={cn("min-w-0 border-b border-border/40 pb-3 last:border-b-0 last:pb-0 sm:border-b-0 sm:pb-0", span)}>
      <dt className="text-[11px] font-semibold uppercase tracking-wide leading-none text-muted-foreground/75">{label}</dt>
      <dd
        className={cn(
          "mt-1 text-sm leading-snug break-words text-foreground",
          multiline ? "whitespace-pre-wrap" : null,
        )}
      >
        {value}
      </dd>
    </div>
  );
}