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
}: {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
  destructive?: boolean;
}) {
  return (
    <div className={cn("flex flex-col max-sm:min-h-0 max-sm:flex-1", className)}>
      <DialogHeader
        className={cn(
          "shrink-0 flex-row gap-3 space-y-0 border-b border-border/55 px-4 py-3 pr-11 sm:px-5",
          description ? "items-start" : "items-center",
        )}
      >
        {icon ? (
          <div
            className={cn(
              "flex size-8 shrink-0 items-center justify-center rounded-lg [&_svg]:size-4",
              destructive ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary",
              description ? "mt-0.5" : null,
            )}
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

      <div className="overflow-y-auto overscroll-contain [scrollbar-gutter:stable] max-sm:min-h-0 max-sm:max-h-[calc(92dvh-8.25rem)] sm:max-h-[calc(88dvh-8.25rem)]">
        {children}
      </div>

      {footer ? (
        <DialogFooter className="mt-0 shrink-0 flex-row justify-end gap-2.5 border-t border-border/55 bg-card px-4 py-3 sm:px-5 [&_button]:min-h-9 [&_button]:px-4">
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
