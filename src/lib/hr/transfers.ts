import { ApiClientError } from "@/services/api";
import { formatApiClientError } from "@/lib/i18n/api-errors";
import type { MessageKey } from "@/lib/i18n";
import type { OrgUnit } from "@/lib/org/types";

export type TransferEvaluation = "good" | "passed" | "failed";

export type TransferOrgPathNode = { id: string; type: string; name: string };

export type TransferSide = {
  factoryId: string | null;
  factoryName: string | null;
  orgUnitId: string | null;
  orgPath: TransferOrgPathNode[];
  jobGradeId: string | null;
  jobGradeName: string | null;
  jobTitleId: string | null;
  jobTitleName: string | null;
  managementTitle: string | null;
  workLocation: string | null;
};

export type EmployeeTransfer = {
  id: string;
  employeeId: string;
  effectiveDate: string;
  decisionNo: string | null;
  from: TransferSide;
  to: TransferSide;
  evaluation: TransferEvaluation | null;
  evaluationNote: string | null;
  createdByUserId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TransferCurrentPlacement = Omit<TransferSide, "factoryId" | "factoryName"> & {
  factoryId: string | null;
  factoryName: string | null;
  factoryCode: string | null;
  factorySource: "org_path" | "org_unit" | "work_location" | null;
};

export type TransferDefaults = {
  current: TransferCurrentPlacement;
  latest: { transferId: string; effectiveDate: string; to: TransferSide } | null;
};

export type TransferSideInput = {
  orgUnitId?: string | null;
  jobGradeId?: string | null;
  jobTitleId?: string | null;
  managementTitle?: string | null;
  workLocation?: string | null;
};

export const TRANSFER_EVALUATIONS: readonly TransferEvaluation[] = ["good", "passed", "failed"];

export function transfersPath(employeeId: string) {
  return "employees/" + encodeURIComponent(employeeId) + "/transfers";
}

/** Today in Asia/Ho_Chi_Minh as YYYY-MM-DD. */
export function todayInVietnam(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function formatTransferDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  return m ? m[3] + "/" + m[2] + "/" + m[1] : iso;
}

/** Short factory badge text: org unit code (BL7) or the name without the "Nhà máy" prefix. */
export function factoryBadge(factoryId: string | null, factoryName: string | null, units: OrgUnit[]): string {
  const unit = factoryId ? units.find((u) => u.id === factoryId) : undefined;
  if (unit?.code) return unit.code;
  const name = (factoryName ?? "").trim();
  if (!name) return "—";
  return name.replace(/^nhà máy\s+/i, "") || name;
}

/** Deepest unit name of a side (the "unit" shown under the factory badge). */
export function sideUnitName(side: Pick<TransferSide, "orgPath" | "orgUnitId">): string | null {
  const leaf = side.orgPath[side.orgPath.length - 1];
  if (!leaf) return null;
  if (leaf.type === "factory" || leaf.type === "group" || leaf.type === "company") return leaf.name;
  return leaf.name;
}

const DETAIL_MESSAGE_KEYS: Record<string, MessageKey> = {
  same_factory: "hr.transfer.error.sameFactory",
  factory_mismatch: "hr.transfer.error.factoryMismatch",
  not_factory: "hr.transfer.error.notFactory",
  grade_mismatch: "hr.transfer.error.gradeMismatch",
  inactive: "hr.transfer.error.inactive",
  not_latest: "hr.transfer.error.notLatest",
  not_effective: "hr.transfer.error.notEffective",
};

export function transferErrorMessage(
  err: unknown,
  t: (key: MessageKey, vars?: Record<string, string | number>) => string,
): string {
  if (err instanceof ApiClientError) {
    for (const detail of err.details) {
      const key = DETAIL_MESSAGE_KEYS[detail.code];
      if (key) return t(key);
    }
    if (err.status === 404) return t("hr.transfer.error.notFound");
    if (err.status === 403) return t("hr.transfer.error.forbidden");
    return formatApiClientError(err, t);
  }
  return err instanceof Error ? err.message : t("hr.transfer.error.saveFailed");
}
