import { enumLabel, hasMessage, intlLocale, type Locale, type Translator } from "@/lib/i18n";
import { labelForField } from "@/lib/ui/field-labels";
import type { DataTableFilter } from "@/components/data-table/types";

const facetColumnIds = [
  "status",
  "gender",
  "maritalStatus",
  "department",
  "position",
  "source",
  "direction",
  "type",
  "recommendation",
  "reason",
  "cycle",
  "action",
];

const enumGroups: Record<string, string[]> = {
  status: ["employment", "workday", "document", "approval"],
  type: ["leave", "org"],
  gender: ["gender"],
  maritalStatus: ["marital"],
  direction: ["direction"],
  source: ["source"],
  reason: ["assignment"],
  recommendation: ["recommendation"],
  action: ["action"],
  cycle: ["cycle"],
};

export function labelForCellValue(columnId: string, value: string, t: Translator) {
  for (const group of enumGroups[columnId] ?? []) {
    if (hasMessage(`enum.${group}.${value}`)) return enumLabel(t, group, value);
  }
  return value;
}

export function facetFiltersFromRows(
  rows: Record<string, unknown>[],
  columnIds: string[],
  t: Translator,
  locale: Locale = "vi",
): DataTableFilter[] {
  return facetColumnIds
    .filter((columnId) => columnIds.includes(columnId))
    .map((columnId) => {
      const values = [
        ...new Set(
          rows
            .map((row) => row[columnId])
            .filter((value): value is string => typeof value === "string" && value.length > 0),
        ),
      ];
      if (values.length < 2 || values.length > 12) return null;
      return {
        columnId,
        title: labelForField(columnId, t, locale),
        options: values
          .map((value) => ({ value, label: labelForCellValue(columnId, value, t) }))
          .sort((a, b) => a.label.localeCompare(b.label, intlLocale(locale))),
      };
    })
    .filter((filter): filter is DataTableFilter => filter !== null)
    .slice(0, 4);
}

export function includesSelectedValues(
  row: { getValue: (id: string) => unknown },
  columnId: string,
  filterValue: unknown,
) {
  if (!Array.isArray(filterValue) || filterValue.length === 0) return true;
  return filterValue.includes(String(row.getValue(columnId) ?? ""));
}
