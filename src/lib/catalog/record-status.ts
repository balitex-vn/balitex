export const CATALOG_RECORD_STATUS_ACTIVE = "active";
export const CATALOG_RECORD_STATUS_INACTIVE = "inactive";

export function isCatalogRecordActive(status: unknown): boolean {
  return status !== CATALOG_RECORD_STATUS_INACTIVE;
}