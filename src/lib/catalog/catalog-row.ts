import { catalogRecordIsActive } from "@/lib/catalog/record-status";

/** Adds `active` from API `status` (or legacy `active`) for select filters. */
export function enrichCatalogRows<T extends Record<string, unknown>>(rows: readonly T[]): (T & { active: boolean })[] {
  return rows.map((row) => ({
    ...row,
    active: catalogRecordIsActive(row),
  }));
}