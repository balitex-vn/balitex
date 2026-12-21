import { enumLabel, hasMessage, intlLocale, type Locale, type MessageKey, type Translator } from "@/lib/i18n";
import { columnLabelForField } from "@/lib/ui/field-labels";
import type { DataTableFilter } from "@/components/data-table/types";

const facetColumnIds = [
  "status",
  "accountStatus",
  "gender",
  "department",
  "position",
  "source",
  "direction",
  "type",
  "segment",
  "role",
  "recommendation",
  "reason",
  "cycle",
  "action",
];

const enumGroups: Record<string, string[]> = {
  status: ["employment", "workday", "document", "approval"],
  accountStatus: ["account"],
  type: ["leave", "org", "contractCategory"],
  gender: ["gender"],
  direction: ["direction"],
  source: ["source"],
  segment: ["orgSegment"],
  reason: ["assignment"],
  recommendation: ["recommendation"],
  action: ["action"],
  cycle: ["cycle"],
};

export function labelForCellValue(columnId: string, value: string, t: Translator) {
  if (columnId === "role" && hasMessage(`role.${value}`)) {
    return t(`role.${value}` as MessageKey);
  }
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
  const labelSample = rows[0];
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
        title: columnLabelForField(columnId, labelSample, t, locale),
        options: values
          .map((value) => ({ value, label: labelForCellValue(columnId, value, t) }))
          .sort((a, b) => a.label.localeCompare(b.label, intlLocale(locale))),
      };
    })
    .filter((filter): filter is DataTableFilter => filter !== null)
    .slice(0, 4);
}

/** Raw facet values (column + distinct values), before labels — safe to remember across searches. */
export type FacetValueSet = {
  columnId: string;
  values: string[];
};

const FACET_MIN_VALUES = 2;
const FACET_MAX_VALUES = 12;
const FACET_MAX_FILTERS = 4;

export function facetValueSetsFromRows(rows: Record<string, unknown>[], columnIds: string[]): FacetValueSet[] {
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
      if (values.length < FACET_MIN_VALUES || values.length > FACET_MAX_VALUES) return null;
      return { columnId, values };
    })
    .filter((set): set is FacetValueSet => set !== null)
    .slice(0, FACET_MAX_FILTERS);
}

/**
 * Keep previously discovered facet columns/options and add newly discovered ones,
 * so narrowing rows (search returning 0–1 rows) never removes filter buttons.
 * Remembered filters are only dropped when their column no longer exists.
 */
export function mergeFacetValueSets(
  remembered: FacetValueSet[],
  discovered: FacetValueSet[],
  columnIds: string[],
): FacetValueSet[] {
  const byId = new Map<string, string[]>();
  for (const set of remembered) {
    if (columnIds.includes(set.columnId)) byId.set(set.columnId, [...set.values]);
  }
  for (const set of discovered) {
    const existing = byId.get(set.columnId);
    if (!existing) {
      byId.set(set.columnId, [...set.values]);
      continue;
    }
    for (const value of set.values) {
      if (!existing.includes(value) && existing.length < FACET_MAX_VALUES) existing.push(value);
    }
  }
  return facetColumnIds
    .filter((columnId) => byId.has(columnId))
    .map((columnId) => ({ columnId, values: byId.get(columnId) ?? [] }))
    .slice(0, FACET_MAX_FILTERS);
}

export function facetFiltersFromValueSets(
  sets: FacetValueSet[],
  labelSample: Record<string, unknown> | undefined,
  t: Translator,
  locale: Locale = "vi",
): DataTableFilter[] {
  return sets.map(({ columnId, values }) => ({
    columnId,
    title: columnLabelForField(columnId, labelSample, t, locale),
    options: values
      .map((value) => ({ value, label: labelForCellValue(columnId, value, t) }))
      .sort((a, b) => a.label.localeCompare(b.label, intlLocale(locale))),
  }));
}

export function includesSelectedValues(
  row: { getValue: (id: string) => unknown },
  columnId: string,
  filterValue: unknown,
) {
  if (!Array.isArray(filterValue) || filterValue.length === 0) return true;
  return filterValue.includes(String(row.getValue(columnId) ?? ""));
}
