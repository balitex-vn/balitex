import type { Me } from "@/types/auth";
import { getDescendantIds } from "@/lib/org/tree";
import type { OrgUnit } from "@/lib/org/types";

/** Giám đốc và nhân sự xem toàn công ty. Quản lý chỉ thấy đơn vị của mình. */
export function matchesScope(
  user: Me | null,
  row: Record<string, unknown>,
  orgUnits?: OrgUnit[],
) {
  if (!user || user.role === "admin" || user.role === "director" || user.role === "hr") return true;
  if (user.role === "manager" && user.orgUnitId) {
    const rowUnitId = typeof row.orgUnitId === "string" ? row.orgUnitId : "";
    if (!rowUnitId) return false;
    if (!orgUnits?.length) return row.orgUnitId === user.orgUnitId;
    const allowed = getDescendantIds(orgUnits, user.orgUnitId);
    return allowed.has(rowUnitId);
  }
  if (user.role === "employee" && user.employeeId) {
    return row.id === user.employeeId || row.employeeId === user.employeeId;
  }
  return true;
}
