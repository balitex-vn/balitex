import type { FieldSelectOption } from "@/components/shared/form-field";
import { catalogRecordIsActive } from "@/lib/catalog/record-status";
import type { IsoDateTime, Uuid } from "@/types/api";
import type { Shift } from "@/types/org";

/** Maps API/mock shift rows (`status`) into the app `Shift` shape (`active`). */
export function mapShiftRows(rows: readonly Record<string, unknown>[]): Shift[] {
  return rows.map((row) => ({
    id: String(row.id ?? "") as Uuid,
    code: String(row.code ?? ""),
    name: String(row.name ?? ""),
    startTime: String(row.startTime ?? ""),
    endTime: String(row.endTime ?? ""),
    active: catalogRecordIsActive(row),
    createdAt: String(row.createdAt ?? "") as IsoDateTime,
    updatedAt: String(row.updatedAt ?? "") as IsoDateTime,
  }));
}

export function shiftSelectOptions(shifts: readonly Shift[], selectedId?: string): FieldSelectOption[] {
  return shifts
    .filter((s) => s.active !== false || (!!selectedId && s.id === selectedId))
    .map((s) => {
      const schedule =
        s.startTime.trim() && s.endTime.trim() ? ` (${s.startTime}–${s.endTime})` : "";
      return { value: s.id, label: `${s.name}${schedule}` };
    });
}