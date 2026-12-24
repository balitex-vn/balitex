export const CATALOG_RECORD_STATUS_ACTIVE = "active";
export const CATALOG_RECORD_STATUS_INACTIVE = "inactive";

export function isCatalogRecordActive(status: unknown): boolean {
  return status !== CATALOG_RECORD_STATUS_INACTIVE;
}

/** API catalog rows use `status`; legacy mock rows may use `active`. */
export function catalogRecordIsActive(row: { status?: unknown; active?: unknown }): boolean {
  if (typeof row.status === "string") return isCatalogRecordActive(row.status);
  if (typeof row.active === "boolean") return row.active;
  return true;
}