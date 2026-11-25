"use client";

import { Badge } from "@/components/ui/badge";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import type { DocumentStatus } from "@/lib/schemas/common";

const variants: Record<DocumentStatus, "secondary" | "warning" | "success" | "danger" | "outline"> = {
  draft: "secondary",
  submitted: "warning",
  approved: "success",
  rejected: "danger",
  cancelled: "outline",
};

export function StatusBadge({ status }: { status: DocumentStatus }) {
  const { t } = useI18n();
  return <Badge variant={variants[status]} className="min-w-[88px]">{enumLabel(t, "document", status)}</Badge>;
}
