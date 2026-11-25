"use client";

import type { ApprovalStep } from "@/lib/schemas/common";
import { enumLabel, type MessageKey } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { formatDate } from "@/lib/utils";

export function ApprovalTimeline({ steps }: { steps: ApprovalStep[] }) {
  const { t } = useI18n();

  return (
    <ol className="space-y-3 border-l border-border pl-4">
      {steps.map((step) => (
        <li key={step.step} className="relative">
          <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-primary" />
          <p className="text-sm font-medium">
            {t("approval.step", { step: step.step, role: t(`role.${step.role}` as MessageKey) })}
          </p>
          <p className="text-xs text-muted-foreground">
            {step.action === "pending" && enumLabel(t, "approval", "pending")}
            {step.action === "approved" &&
              (step.at ? t("approval.approvedAt", { date: formatDate(step.at) }) : enumLabel(t, "approval", "approved"))}
            {step.action === "rejected" &&
              (step.note ? t("approval.rejectedNote", { note: step.note }) : enumLabel(t, "approval", "rejected"))}
            {step.action === "skipped" && enumLabel(t, "approval", "skipped")}
          </p>
        </li>
      ))}
    </ol>
  );
}
