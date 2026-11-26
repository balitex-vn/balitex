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
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <DialogHeader className="shrink-0 flex-row items-center gap-2.5 space-y-0 border-b border-border/60 px-4 py-2.5 pr-12 max-sm:px-4">
        {icon ? (
          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground [&_svg]:size-3.5">
            {icon}
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <DialogTitle className="truncate text-sm font-semibold leading-tight sm:text-[0.9375rem]">{title}</DialogTitle>
          {description ? <DialogDescription className="sr-only">{description}</DialogDescription> : null}
        </div>
      </DialogHeader>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>

      {footer ? (
        <DialogFooter className="shrink-0 flex-row justify-end gap-2 border-t border-border/60 px-4 py-2.5 max-sm:px-4">
          {footer}
        </DialogFooter>
      ) : null}
    </div>
  );
}

/** Title-only bar; optional helper text goes in the body instead of the header. */
export function DialogSectionHint({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-xs leading-relaxed text-muted-foreground">{children}</p>;
}