import type { ColumnFiltersState } from "@tanstack/react-table";
import { enumLabel, hasMessage, intlLocale, type Locale, type MessageKey, type Translator } from "@/lib/i18n";
import { columnLabelForField } from "@/lib/ui/field-labels";
import type { DataTableFilter } from "@/components/data-table/types";

/** Facets whose option labels come from row text (department names), not i18n enums. */
const searchableFacetColumnIds = new Set(["department"]);

const facetColumnIds = [
  "status",
  "accountStatus",
  "gender",
  "department",
  "jobGradeId",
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

const employmentOnlyStatusValues = new Set(["probation", "resigned"]);

/** When `active` exists in both employment and record enums, infer from peer facet values. */
function resolveStatusEnumGroup(value: string, peerValues?: string[]): string | null {
  if (employmentOnlyStatusValues.has(value)) return "employment";
  if (value === "inactive") return "record";
  if (value === "active") {
    const peers = peerValues ?? [];
    return peers.some((v) => employmentOnlyStatusValues.has(v)) ? "employment" : "record";
  }
  return null;
}

export function labelForCellValue(
  columnId: string,
  value: string,
  t: Translator,
  peerValues?: string[],
) {
  if (columnId === "role" && hasMessage(`role.${value}`)) {
    return t(`role.${value}` as MessageKey);
  }
  if (columnId === "status") {
    const resolved = resolveStatusEnumGroup(value, peerValues);
    if (resolved && hasMessage(`enum.${resolved}.${value}`)) {
      return enumLabel(t, resolved, value);
    }
    for (const group of ["workday", "document", "approval"] as const) {
      if (hasMessage(`enum.${group}.${value}`)) return enumLabel(t, group, value);
    }
    return value;
  }
  for (const group of enumGroups[columnId] ?? []) {
    if (hasMessage(`enum.${group}.${value}`)) return enumLabel(t, group, value);
  }
  return value;
}

function facetFilterSearchable(columnId: string) {
  return searchableFacetColumnIds.has(columnId);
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
      const filter: DataTableFilter = {
        columnId,
        title: columnLabelForField(columnId, labelSample, t, locale),
        options: values
          .map((value) => ({
            value,
            label: labelForCellValue(columnId, value, t, columnId === "status" ? values : undefined),
          }))
          .sort((a, b) => a.label.localeCompare(b.label, intlLocale(locale))),
      };
      if (!facetFilterSearchable(columnId)) filter.searchable = false;
      return filter;
    })
    .filter((filter): filter is DataTableFilter => filter !== null)
    .slice(0, 4);
}

/** Raw facet values (column + distinct values), before labels — safe to remember across searches. */
export type FacetValueSet = {
  columnId: string;
  values: string[];
  /** When facet values are ids (e.g. orgUnitId), map value → display label. */
  optionLabels?: Record<string, string>;
};

const FACET_MIN_VALUES = 2;
const FACET_MAX_VALUES = 12;
const FACET_MAX_FILTERS = 4;

const employmentStatusFacetValues = ["active", "probation", "resigned"] as const;

function jobGradeIdFacetFromRows(rows: Record<string, unknown>[]): FacetValueSet | null {
  const optionLabels: Record<string, string> = {};
  for (const row of rows) {
    const gradeId = row.jobGradeId;
    if (typeof gradeId !== "string" || !gradeId) continue;
    const name =
      typeof row.jobGradeName === "string" && row.jobGradeName.trim()
        ? row.jobGradeName.trim()
        : gradeId;
    optionLabels[gradeId] = name;
  }
  const values = Object.keys(optionLabels);
  if (values.length < FACET_MIN_VALUES || values.length > FACET_MAX_VALUES) return null;
  return { columnId: "jobGradeId", values, optionLabels };
}

function departmentFacetFromRows(rows: Record<string, unknown>[]): FacetValueSet | null {
  const optionLabels: Record<string, string> = {};
  for (const row of rows) {
    const unitId = row.orgUnitId;
    if (typeof unitId !== "string" || !unitId) continue;
    const name =
      typeof row.department === "string" && row.department.trim() ? row.department.trim() : unitId;
    optionLabels[unitId] = name;
  }
  const values = Object.keys(optionLabels);
  if (values.length < FACET_MIN_VALUES || values.length > FACET_MAX_VALUES) return null;
  return { columnId: "department", values, optionLabels };
}

/** Employee lists: always offer all employment statuses in facets (not only values on the current page). */
export function augmentFacetValueSets(
  sets: FacetValueSet[],
  labelSample?: Record<string, unknown>,
): FacetValueSet[] {
  if (!labelSample || !("hireDate" in labelSample)) return sets;
  const seeded = [...employmentStatusFacetValues];
  const index = sets.findIndex((set) => set.columnId === "status");
  if (index === -1) {
    const next = [...sets, { columnId: "status", values: seeded }];
    return next.slice(0, FACET_MAX_FILTERS);
  }
  const existing = sets[index];
  const values = [...new Set([...existing.values, ...seeded])].slice(0, FACET_MAX_VALUES);
  return sets.map((set, i) => (i === index ? { ...set, values } : set));
}

export function facetValueSetsFromRows(rows: Record<string, unknown>[], columnIds: string[]): FacetValueSet[] {
  return facetColumnIds
    .filter((columnId) => columnIds.includes(columnId))
    .map((columnId) => {
      if (columnId === "department") {
        return departmentFacetFromRows(rows);
      }
      if (columnId === "jobGradeId") {
        return jobGradeIdFacetFromRows(rows);
      }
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
  const labelsByColumn = new Map<string, Record<string, string>>();
  const rememberLabels = (set: FacetValueSet) => {
    if (!set.optionLabels) return;
    const merged = { ...(labelsByColumn.get(set.columnId) ?? {}), ...set.optionLabels };
    labelsByColumn.set(set.columnId, merged);
  };
  for (const set of remembered) {
    if (!columnIds.includes(set.columnId)) continue;
    byId.set(set.columnId, [...set.values]);
    rememberLabels(set);
  }
  for (const set of discovered) {
    rememberLabels(set);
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
    .map((columnId) => {
      const optionLabels = labelsByColumn.get(columnId);
      return {
        columnId,
        values: byId.get(columnId) ?? [],
        ...(optionLabels && Object.keys(optionLabels).length ? { optionLabels } : {}),
      };
    })
    .slice(0, FACET_MAX_FILTERS);
}

export function facetFiltersFromValueSets(
  sets: FacetValueSet[],
  labelSample: Record<string, unknown> | undefined,
  t: Translator,
  locale: Locale = "vi",
): DataTableFilter[] {
  return sets.map(({ columnId, values, optionLabels }) => {
    const filter: DataTableFilter = {
      columnId,
      title: columnLabelForField(columnId, labelSample, t, locale),
      options: values
        .map((value) => ({
          value,
          label:
            optionLabels?.[value] ??
            labelForCellValue(columnId, value, t, columnId === "status" ? values : undefined),
        }))
        .sort((a, b) => a.label.localeCompare(b.label, intlLocale(locale))),
    };
    if (!facetFilterSearchable(columnId)) filter.searchable = false;
    return filter;
  });
}

function facetFilterValues(filterValue: unknown): string[] {
  if (filterValue == null || filterValue === "") return [];
  if (Array.isArray(filterValue)) {
    return filterValue
      .map((value) => String(value ?? "").trim())
      .filter((value) => value.length > 0);
  }
  const single = String(filterValue).trim();
  return single ? [single] : [];
}

/** Client-side facet match (single or multi-select). */
export function includesSelectedValues(
  row: { getValue: (id: string) => unknown; original?: Record<string, unknown> },
  columnId: string,
  filterValue: unknown,
) {
  const selected = facetFilterValues(filterValue);
  if (!selected.length) return true;
  if (columnId === "department") {
    const unitId = String(row.original?.orgUnitId ?? row.getValue("orgUnitId") ?? "");
    const dept = String(row.getValue(columnId) ?? "");
    return selected.some((value) => value === unitId || value === dept);
  }
  const cell = String(row.getValue(columnId) ?? "");
  return selected.includes(cell);
}

const facetQueryKeyByColumn: Record<string, string> = {
  status: "status",
  gender: "gender",
  department: "orgUnitId",
  position: "position",
  orgUnitId: "orgUnitId",
};

/** Map table column filters to list API query params (single value per dimension). */
export function facetColumnFiltersToListQuery(filters: ColumnFiltersState): Record<string, string> {
  const out: Record<string, string> = {};
  for (const { id, value } of filters) {
    const selected = facetFilterValues(value);
    const param = facetQueryKeyByColumn[id] ?? id;
    if (selected.length === 1) out[param] = selected[0];
    else if (selected.length > 1) out[param] = selected.join(",");
  }
  return out;
}
