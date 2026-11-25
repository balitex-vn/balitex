import { Badge } from "@/components/ui/badge";
import type { DocumentStatus } from "@/lib/schemas/common";

const labels: Record<DocumentStatus, string> = {
  draft: "Nháp",
  submitted: "Chờ duyệt",
  approved: "Đã duyệt",
  rejected: "Từ chối",
  cancelled: "Đã huỷ",
};

const variants: Record<DocumentStatus, "secondary" | "warning" | "success" | "danger" | "outline"> = {
  draft: "secondary",
  submitted: "warning",
  approved: "success",
  rejected: "danger",
  cancelled: "outline",
};

export function StatusBadge({ status }: { status: DocumentStatus }) {
  return <Badge variant={variants[status]}>{labels[status]}</Badge>;
}