import type { ApprovalStep } from "@/lib/schemas/common";
import { roleLabels } from "@/lib/auth/permissions";
import { formatDate } from "@/lib/utils";

export function ApprovalTimeline({ steps }: { steps: ApprovalStep[] }) {
  return (
    <ol className="space-y-3 border-l-2 border-border pl-4">
      {steps.map((step) => (
        <li key={step.step} className="relative">
          <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-primary" />
          <p className="text-sm font-medium">
            Bước {step.step}: {roleLabels[step.role]}
          </p>
          <p className="text-xs text-muted-foreground">
            {step.action === "pending" && "Đang chờ"}
            {step.action === "approved" && `Đã duyệt${step.at ? ` · ${formatDate(step.at)}` : ""}`}
            {step.action === "rejected" && `Từ chối${step.note ? ` · ${step.note}` : ""}`}
            {step.action === "skipped" && "Bỏ qua"}
          </p>
        </li>
      ))}
    </ol>
  );
}