"use client";

import type { EmployeeOrgPlacement, OrgUnitTone } from "@/lib/hr/org-placement";
import { cn } from "@/lib/utils";

const toneClass: Record<OrgUnitTone, string> = {
  factory: "border-blue-100 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/50 dark:text-blue-300",
  office: "border-border bg-muted text-slate-600 dark:text-slate-300",
  executive:
    "border-violet-100 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/50 dark:text-violet-300",
  company: "border-border bg-muted text-slate-600 dark:text-slate-300",
};

const dash = <span className="text-muted-foreground/70">—</span>;

/** ĐƠN VỊ cell: colored unit badge + parent company in small grey text. */
export function HrOrgUnitCell({ placement }: { placement: EmployeeOrgPlacement | undefined }) {
  if (!placement || !placement.unitName) return dash;
  return (
    <div className="flex flex-col items-start justify-center">
      <span
        className={cn(
          "inline-flex h-5 max-w-full items-center whitespace-nowrap rounded-md border px-[7px] text-[11.5px] font-medium",
          toneClass[placement.tone],
        )}
      >
        {placement.unitName}
      </span>
      {placement.companyName ? (
        <span className="mt-0.5 whitespace-nowrap text-[11px] leading-[1.3] text-muted-foreground">
          {placement.companyName}
        </span>
      ) : null}
    </div>
  );
}
