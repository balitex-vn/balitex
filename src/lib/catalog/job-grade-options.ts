import type { FieldSelectOption } from "@/components/shared/record-form-dialog";
import type { Translator } from "@/lib/i18n";

/** Active job grades for catalog / org CRUD selects and table value labels. */
export function jobGradeSelectOptions(
  rows: readonly { id?: unknown; name?: unknown; status?: unknown }[],
  t: Translator,
): FieldSelectOption[] {
  const options = rows
    .filter((row) => row.status !== "inactive")
    .map((row) => ({
      label: String(row.name ?? ""),
      value: String(row.id ?? ""),
    }));
  return options.length ? options : [{ label: t("common.none"), value: "" }];
}