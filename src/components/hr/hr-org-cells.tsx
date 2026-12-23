"use client";

import type { EmployeeOrgPlacement, OrgUnitTone } from "@/lib/hr/org-placement";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const toneClass: Record<OrgUnitTone, string> = {
  factory: "border-blue-100 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300",
  office: "border-border bg-muted text-slate-600 dark:text-slate-300",
  executive:
    "border-violet-100 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-300",
  company: "border-border bg-muted text-slate-600 dark:text-slate-300",
};

const dash = <span className="text-muted-foreground/70">—</span>;

/** ĐƠN VỊ cell: single-line compact "Công ty_Nhà máy" badge, truncated with full tooltip on hover. */
export function HrOrgUnitCell({ placement }: { placement: EmployeeOrgPlacement | undefined }) {
  if (!placement || !placement.compactLabel) return dash;

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            className={cn(
              "inline-flex h-5 max-w-[180px] items-center rounded-md border px-[7px] text-[11.5px] font-medium align-middle",
              toneClass[placement.tone],
            )}
          >
            <span className="truncate">{placement.compactLabel}</span>
          </span>
        }
      />
      <TooltipContent side="top" className="max-w-xs">
        {placement.fullLabel}
      </TooltipContent>
    </Tooltip>
  );
}
