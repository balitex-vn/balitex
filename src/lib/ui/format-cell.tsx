import type { ReactNode } from "react";
import type { DocumentStatus } from "@/lib/schemas/common";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { formatNumber } from "@/lib/utils";
import { documentStatusSchema } from "@/lib/schemas/common";

const shiftLabels: Record<string, string> = {
  ca1: "Ca 1",
  ca2: "Ca 2",
  tang_ca: "Tăng ca",
  phep: "Phép",
  off: "Nghỉ",
};

export function formatCellValue(key: string, value: unknown): ReactNode {
  if (value === null || value === undefined || value === "") return <span className="text-muted-foreground">—</span>;

  if (key === "status" && typeof value === "string" && documentStatusSchema.safeParse(value).success) {
    return <StatusBadge status={value as DocumentStatus} />;
  }

  if (key === "active" && typeof value === "boolean") {
    return (
      <Badge variant={value ? "success" : "outline"}>{value ? "Đang dùng" : "Ngưng"}</Badge>
    );
  }

  if (key === "paid" && typeof value === "boolean") {
    return <Badge variant={value ? "success" : "warning"}>{value ? "Đã trả" : "Chưa trả"}</Badge>;
  }

  if (key === "progress" && typeof value === "number") {
    return (
      <div className="flex min-w-[120px] items-center gap-2">
        <Progress value={value} className="flex-1" />
        <span className="text-xs font-medium tabular-nums text-muted-foreground">{value}%</span>
      </div>
    );
  }

  if (key === "amount" && typeof value === "number") {
    return <span className="font-medium tabular-nums">{formatNumber(value)}</span>;
  }

  if (key === "shift" && typeof value === "string") {
    return shiftLabels[value] ?? value;
  }

  if (key === "code" && typeof value === "string") {
    return <span className="font-medium text-primary">{value}</span>;
  }

  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (typeof value === "number") return <span className="tabular-nums">{formatNumber(value)}</span>;

  return String(value);
}