"use client";

import type { ReactNode } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { FormFieldLayout } from "@/lib/ui/record-form-fields";
import { cn } from "@/lib/utils";

/** Shared modal widths — use with DialogFormShell for consistent data-entry UX. */
export type AppDialogSize = "sm" | "md" | "lg" | "xl";

const dialogSizeStyles: Record<AppDialogSize, { width: string; height: string }> = {
  sm: { width: "sm:max-w-md", height: "max-h-[min(92dvh,28rem)]" },
  md: { width: "sm:max-w-lg", height: "max-h-[92dvh]" },
  lg: { width: "sm:max-w-3xl", height: "max-h-[92dvh]" },
  xl: { width: "sm:max-w-4xl", height: "max-h-[92dvh]" },
};

export function appDialogContentClass(size: AppDialogSize = "md", className?: string) {
  const { width, height } = dialogSizeStyles[size];
  return cn(
    "flex h-auto min-h-0 w-full flex-col gap-0 overflow-hidden p-0",
    height,
    width,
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
  return <div className={cn("space-y-2.5 px-4 py-2 sm:px-5", className)}>{children}</div>;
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
    <section className={cn("space-y-1.5", className)}>
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3>
      {children}
    </section>
  );
}

/** Form grid; use 3 columns on wide dialogs to reduce vertical scroll. */
export function DialogFieldGrid({
  children,
  className,
  columns = 2,
}: {
  children: ReactNode;
  className?: string;
  columns?: DialogGridColumns;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-x-2.5 gap-y-2",
        columns === 3 ? "sm:grid-cols-2 md:grid-cols-3" : "sm:grid-cols-2",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function fieldLayoutClass(layout: FormFieldLayout = "half", columns: DialogGridColumns = 2) {
  if (layout === "half") return undefined;
  if (layout === "wide" || layout === "multilineWide") {
    return columns === 3 ? "md:col-span-2" : "sm:col-span-2";
  }
  if (layout === "multiline" || layout === "full") {
    return columns === 3 ? "sm:col-span-2 md:col-span-3" : "sm:col-span-2";
  }
  return undefined;
}

export type DialogDetailLayout = "half" | "wide" | "full";

export function detailLayoutForField(layout: FormFieldLayout): DialogDetailLayout {
  if (layout === "wide" || layout === "multilineWide") return "wide";
  if (layout === "full" || layout === "multiline") return "full";
  return "half";
}

export type DialogDetailVariant = "cards" | "compact";

/** Read-only fields in detail / scan dialogs. */
export function DialogDetailGrid({
  children,
  className,
  variant = "compact",
  columns = 3,
}: {
  children: ReactNode;
  className?: string;
  variant?: DialogDetailVariant;
  columns?: DialogGridColumns;
}) {
  if (variant === "cards") {
    return (
      <dl
        className={cn(
          "grid grid-cols-1 gap-2 sm:grid-cols-2",
          columns === 3 ? "md:grid-cols-3" : null,
          className,
        )}
      >
        {children}
      </dl>
    );
  }

  return (
    <dl
      className={cn(
        "grid grid-cols-1 gap-x-3 gap-y-2 rounded-lg border border-border/70 bg-muted/15 p-2.5 sm:grid-cols-2 sm:gap-x-4 sm:p-3",
        columns === 3 ? "md:grid-cols-3" : null,
        className,
      )}
    >
      {children}
    </dl>
  );
}

export function DialogDetailField({
  label,
  value,
  layout = "half",
  variant = "compact",
}: {
  label: string;
  value: ReactNode;
  layout?: DialogDetailLayout;
  variant?: DialogDetailVariant;
}) {
  const span =
    layout === "full"
      ? "sm:col-span-2 md:col-span-3"
      : layout === "wide"
        ? "md:col-span-2"
        : undefined;

  if (variant === "cards") {
    return (
      <div className={cn("rounded-lg border border-border/70 bg-muted/20 px-3 py-2", span)}>
        <dt className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 text-sm leading-snug break-words">{value}</dd>
      </div>
    );
  }

  return (
    <div className={cn("min-w-0", span)}>
      <dt className="text-[11px] font-medium leading-none text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm leading-snug break-words text-foreground">{value}</dd>
    </div>
  );
}