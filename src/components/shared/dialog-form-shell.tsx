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
          "shrink-0 flex-row gap-2.5 space-y-0 border-b border-border/60 px-4 py-2.5 pr-10 sm:px-5",
          description ? "items-start" : "items-center",
        )}
      >
        {icon ? (
          <div
            className={cn(
              "flex size-7 shrink-0 items-center justify-center rounded-lg [&_svg]:size-3.5",
              destructive ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary",
              description ? "mt-0.5" : null,
            )}
          >
            {icon}
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <DialogTitle className="text-sm font-semibold leading-snug tracking-tight">{title}</DialogTitle>
          {description ? (
            <DialogDescription className="mt-0.5 text-xs leading-snug text-muted-foreground">
              {description}
            </DialogDescription>
          ) : null}
        </div>
      </DialogHeader>

      <div className="overflow-y-auto overscroll-contain [scrollbar-gutter:stable] max-sm:min-h-0 max-sm:flex-1 sm:max-h-[calc(92dvh-7.25rem)]">
        {children}
      </div>

      {footer ? (
        <DialogFooter className="mt-0 shrink-0 flex-row justify-end gap-2 border-t border-border/60 bg-card px-4 py-2.5 sm:px-5 [&_button]:min-h-9 [&_button]:px-3.5">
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
