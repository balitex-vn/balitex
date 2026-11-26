"use client";

import type { ReactNode } from "react";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/** Compact header + scrollable body + pinned footer for data-entry dialogs. */
export function DialogFormShell({
  title,
  description,
  icon,
  children,
  footer,
  className,
}: {
  title: ReactNode;
  description?: string;
  icon?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col max-sm:min-h-0 max-sm:flex-1", className)}>
      <DialogHeader className="shrink-0 flex-row items-center gap-3 space-y-0 border-b border-border/60 px-5 py-3 pr-12 sm:px-6">
        {icon ? (
          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary [&_svg]:size-4">
            {icon}
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <DialogTitle className="truncate text-[0.9375rem] font-semibold leading-tight">{title}</DialogTitle>
          {description ? <DialogDescription className="sr-only">{description}</DialogDescription> : null}
        </div>
      </DialogHeader>

      <div className="overflow-y-auto overscroll-contain [scrollbar-gutter:stable] max-sm:min-h-0 max-sm:flex-1 sm:max-h-[calc(92dvh-7rem)]">
        {children}
      </div>

      {footer ? (
        <DialogFooter className="shrink-0 flex-row justify-end gap-2 border-t border-border/60 bg-card/80 px-5 py-3 sm:px-6">
          {footer}
        </DialogFooter>
      ) : null}
    </div>
  );
}

/** Title-only bar; optional helper text goes in the body instead of the header. */
export function DialogSectionHint({ children }: { children: ReactNode }) {
  return <p className="text-xs leading-snug text-muted-foreground">{children}</p>;
}