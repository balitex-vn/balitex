import { hiddenTableFields } from "@/lib/ui/field-labels";

/** Audit timestamps — hidden on list tables; detail dialogs may still show them. */
const hiddenListTimestampFields = new Set(["createdAt", "updatedAt"]);

const defaultListHidden = new Set([...hiddenTableFields, ...hiddenListTimestampFields]);

const preferredOrder = [
  "username",
  "code",
  "name",
  "email",
  "role",
  "accountStatus",
  "employeeName",
  "orgUnitName",
  "lastLoginAt",
  "gender",
  "status",
  "department",
  "position",
  "grade",
  "hireDate",
  "phone",
  "address",
  "date",
  "punchedAt",
  "direction",
  "source",
  "shiftName",
  "type",
  "fromDate",
  "toDate",
  "days",
  "cycle",
  "total",
  "rank",
  "recommendation",
  "effectiveFrom",
  "effectiveTo",
  "reason",
];

/**
 * Derive visible scalar columns from every row (not only rows[0]),
 * so a sparse first record cannot hide columns that exist later.
 */
export function pickTableColumns(rows: Record<string, unknown>[], hidden: Set<string> = defaultListHidden) {
  if (!rows.length) return [];
  const keySet = new Set<string>();
  for (const row of rows) {
    for (const [key, value] of Object.entries(row)) {
      if (hidden.has(key)) continue;
      if (value !== null && typeof value === "object") continue;
      keySet.add(key);
    }
  }
  return [...keySet].sort((a, b) => {
    const ai = preferredOrder.indexOf(a);
    const bi = preferredOrder.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}
