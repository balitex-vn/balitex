import type { FieldSelectOption } from "@/components/shared/record-form-dialog";

/** Active job grades for catalog / org CRUD selects and table value labels. */
export function jobGradeSelectOptions(
  rows: readonly { id?: unknown; name?: unknown; status?: unknown }[],
): FieldSelectOption[] {
  const options = rows
    .filter((row) => row.status !== "inactive")
    .map((row) => ({
      label: String(row.name ?? ""),
      value: String(row.id ?? ""),
    }));
  return options;
}