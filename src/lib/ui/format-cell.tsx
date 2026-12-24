import type { ReactNode } from "react";
import type { DocumentStatus } from "@/lib/schemas/common";
import type { MessageKey } from "@/lib/i18n";
import { StatusBadge } from "@/components/shared/status-badge";
import { Badge } from "@/components/ui/badge";
import { enumLabel, hasMessage, type Translator } from "@/lib/i18n";
import { defaultLocale, type Locale } from "@/lib/i18n";
import { coerceMoneyAmount, isMoneyFieldKey } from "@/lib/money";
import { formatDate, formatDateTime, formatNumber, isDateOnlyString, isDateTimeString } from "@/lib/utils";
import { documentStatusSchema } from "@/lib/schemas/common";

const tableBadgeClass = "min-w-[4.5rem] px-2 py-0 text-[11px] leading-5";

const employmentOnlyStatusValues = new Set(["probation", "resigned"]);

export function employmentStatusBadge(value: string, t: Translator): ReactNode | null {
  if (!hasMessage(`enum.employment.${value}`)) return null;
  const variant = value === "active" ? "success" : value === "probation" ? "warning" : "outline";
  return (
    <Badge variant={variant} className={tableBadgeClass}>
      {enumLabel(t, "employment", value)}
    </Badge>
  );
}

function recordStatusBadge(value: string, t: Translator): ReactNode | null {
  if (!hasMessage(`enum.record.${value}`)) return null;
  const variant = value === "active" ? "success" : "outline";
  return (
    <Badge variant={variant} className={tableBadgeClass}>
      {enumLabel(t, "record", value)}
    </Badge>
  );
}

function statusBadge(
  value: string,
  t: Translator,
  fieldKey: "status" | "accountStatus",
): ReactNode | null {
  if (documentStatusSchema.safeParse(value).success) {
    return <StatusBadge status={value as DocumentStatus} />;
  }
  if (employmentOnlyStatusValues.has(value)) {
    return employmentStatusBadge(value, t);
  }
  if (hasMessage(`enum.workday.${value}`)) {
    const variant = value === "present" ? "success" : value === "absent" ? "danger" : "warning";
    return <Badge variant={variant} className={tableBadgeClass}>{enumLabel(t, "workday", value)}</Badge>;
  }
  if (fieldKey === "accountStatus" && hasMessage(`enum.account.${value}`)) {
    const variant = value === "active" ? "success" : "outline";
    return <Badge variant={variant} className={tableBadgeClass}>{enumLabel(t, "account", value)}</Badge>;
  }
  if (fieldKey === "status") {
    return recordStatusBadge(value, t);
  }
  return null;
}

const enumGroups: Record<string, string> = {
  gender: "gender",
  employmentType: "employmentType",
  salaryType: "salaryType",
  socialInsuranceMode: "socialInsuranceMode",
  documentType: "documentType",
  direction: "direction",
  source: "source",
  reason: "assignment",
  recommendation: "recommendation",
  action: "action",
  cycle: "cycle",
  segment: "orgSegment",
};

/** Optional FK/select label maps: field key → stored value → display label. */
export type CellValueLabels = Record<string, Record<string, string>>;

export function formatCellValue(
  key: string,
  value: unknown,
  t: Translator,
  locale: Locale = defaultLocale,
  valueLabels?: CellValueLabels,
): ReactNode {
  if (value === null || value === undefined || value === "") {
    return <span className="text-muted-foreground/70">—</span>;
  }

  if ((key === "status" || key === "accountStatus") && typeof value === "string") {
    const badge = statusBadge(value, t, key);
    if (badge) return badge;
  }

  if (typeof value === "string" || typeof value === "number") {
    const mapped = valueLabels?.[key]?.[String(value)];
    if (mapped) return mapped;
  }

  if (key === "active" && typeof value === "boolean") {
    return recordStatusBadge(value ? "active" : "inactive", t);
  }

  if (key === "role" && typeof value === "string" && hasMessage(`role.${value}` as MessageKey)) {
    return <Badge variant="secondary" className={tableBadgeClass}>{t(`role.${value}` as MessageKey)}</Badge>;
  }

  if (typeof value === "string" && (isDateOnlyString(value) || isDateTimeString(value))) {
    return (
      <span className="tabular-nums">
        {isDateOnlyString(value) ? formatDate(value) : formatDateTime(value)}
      </span>
    );
  }

  if (key === "type" && typeof value === "string") {
    if (hasMessage(`enum.leave.${value}`)) return enumLabel(t, "leave", value);
    if (hasMessage(`enum.org.${value}`)) return enumLabel(t, "org", value);
    if (hasMessage(`enum.contractCategory.${value}`)) return enumLabel(t, "contractCategory", value);
  }

  if (key === "recommendation" && typeof value === "string" && hasMessage(`enum.recommendation.${value}`)) {
    const variant = value === "promote" ? "success" : value === "bonus" ? "warning" : "secondary";
    return <Badge variant={variant} className={tableBadgeClass}>{enumLabel(t, "recommendation", value)}</Badge>;
  }

  const group = enumGroups[key];
  if (group && typeof value === "string" && hasMessage(`enum.${group}.${value}`)) {
    return enumLabel(t, group, value);
  }

  if (key === "entity" && typeof value === "string" && hasMessage(`enum.cycle.${value}`)) {
    return enumLabel(t, "cycle", value);
  }

  if (key === "note" && typeof value === "string" && hasMessage(`enum.note.${value}`)) {
    return enumLabel(t, "note", value);
  }

  if (key === "code" && typeof value === "string") {
    return <span className="font-medium tracking-tight text-foreground">{value}</span>;
  }

  if (typeof value === "boolean") return value ? t("common.yes") : t("common.no");

  if (isMoneyFieldKey(key)) {
    const amount = coerceMoneyAmount(value);
    if (amount !== null) {
      return <span className="tabular-nums">{formatNumber(amount, locale)}</span>;
    }
  }

  if (typeof value === "number") return <span className="tabular-nums">{formatNumber(value, locale)}</span>;

  return String(value);
}
