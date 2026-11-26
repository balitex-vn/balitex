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
      <DialogHeader className="shrink-0 flex-row items-start gap-3 space-y-0 border-b border-border/60 px-5 py-4 pr-12 sm:px-6">
        {icon ? (
          <div
            className={cn(
              "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-4",
              destructive ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary",
            )}
          >
            {icon}
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <DialogTitle className="text-[0.9375rem] font-semibold leading-tight tracking-tight">{title}</DialogTitle>
          {description ? (
            <DialogDescription className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
              {description}
            </DialogDescription>
          ) : null}
        </div>
      </DialogHeader>

      <div className="overflow-y-auto overscroll-contain [scrollbar-gutter:stable] max-sm:min-h-0 max-sm:flex-1 sm:max-h-[calc(92dvh-8rem)]">
        {children}
      </div>

      {footer ? (
        <DialogFooter className="shrink-0 flex-row justify-end gap-2 border-t border-border/60 bg-card/90 px-5 py-3 sm:px-6">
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
