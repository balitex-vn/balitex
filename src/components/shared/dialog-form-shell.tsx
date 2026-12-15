"use client";

import type { ReactNode } from "react";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Compact header + scrollable body + pinned footer for data-entry dialogs. */
export function DialogFormShell({
  title,
  description,
  icon,
  children = null,
  footer,
  className,
  destructive,
  iconTone = "primary",
}: {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
  destructive?: boolean;
  iconTone?: "primary" | "muted" | "destructive";
}) {
  const resolvedTone = destructive ? "destructive" : iconTone;
  const iconToneClass =
    resolvedTone === "destructive"
      ? "dialog-chrome-icon--destructive text-destructive"
      : resolvedTone === "muted"
        ? "dialog-chrome-icon--muted text-muted-foreground"
        : "dialog-chrome-icon--primary text-primary";
  return (
    <div className={cn("flex min-h-0 flex-1 flex-col max-sm:min-h-0 max-sm:flex-1", className)}>
      <DialogHeader
        className={cn(
          "dialog-chrome-header relative shrink-0 flex-row gap-2.5 space-y-0 px-4 py-2.5 pr-11 sm:px-5",
          description ? "items-start" : "items-center",
        )}
      >
        <div
          className="dialog-chrome-header-accent pointer-events-none absolute inset-x-0 top-0 h-[3px] opacity-80"
          aria-hidden
        />
        {icon ? (
          <div
            className={cn(
              "dialog-chrome-icon flex size-7 shrink-0 items-center justify-center [&_svg]:size-[1.125rem]",
              iconToneClass,
              description ? "mt-0.5" : null,
            )}
            aria-hidden
          >
            {icon}
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <DialogTitle className="text-[15px] font-semibold leading-snug tracking-tight sm:text-base">{title}</DialogTitle>
          {description ? (
            <DialogDescription className="mt-1 text-xs leading-snug text-muted-foreground sm:text-[13px]">
              {description}
            </DialogDescription>
          ) : null}
        </div>
      </DialogHeader>

      {children ? (
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain [scrollbar-gutter:stable] max-sm:min-h-0 max-sm:max-h-[calc(92dvh-8.25rem)] sm:max-h-[calc(88dvh-8.25rem)]">
          {children}
        </div>
      ) : null}

      {footer ? (
        <DialogFooter className="dialog-chrome-footer mt-0 shrink-0 flex-row justify-end gap-2 px-4 py-2.5 sm:px-5 [&_button]:min-h-9 [&_button]:px-4">
          {footer}
        </DialogFooter>
      ) : null}
    </div>
  );
}

/** Title-only bar; optional helper text goes in the body instead of the header. */
export function DialogSectionHint({ children }: { children: ReactNode }) {
  return <p className="text-[13px] leading-snug text-muted-foreground">{children}</p>;
}
