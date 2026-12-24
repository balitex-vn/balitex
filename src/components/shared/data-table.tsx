"use client";

import { useCallback, useMemo, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import {
  flexRender,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import {
  getCoreRowModel,
  getFacetedRowModel,
  getFacetedUniqueValues,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useLegacyTable,
  type LegacyColumnDef,
} from "@tanstack/react-table/legacy";
import {
  DataTableColumnHeader,
  DataTableMobileCards,
  DataTablePagination,
  DataTableRowActions,
  type DataTableRowAction,
  DataTableToolbar,
  facetFiltersFromValueSets,
  augmentFacetValueSets,
  facetValueSetsFromRows,
  type FacetValueSet,
  mergeFacetValueSets,
  includesSelectedValues,
} from "@/components/data-table";
import { RecordDetailDialog } from "@/components/shared/record-detail-dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useIsMobile } from "@/hooks/use-mobile";
import { compareCatalogCodes } from "@/lib/catalog/reference-codes";
import { useI18n } from "@/lib/i18n/use-i18n";
import { foldVi } from "@/lib/ui/fold-vi";
import { formatCellValue, type CellValueLabels } from "@/lib/ui/format-cell";
import { columnLabelForField } from "@/lib/ui/field-labels";
import { pickTableColumns } from "@/lib/ui/pick-table-columns";
import { cn } from "@/lib/utils";

export type DataTableCrudProps = {
  entityLabel?: string;
  mutating?: boolean;
  mode?: DataTableCrudMode;
  /** When true, show the add button even if mode is `view` (e.g. navigate to a full create form). */
  showAddInView?: boolean;
  onAdd: () => void;
  onEdit: (row: Record<string, unknown>) => void;
  onDelete?: (row: Record<string, unknown>) => void;
  alwaysRowMenu?: boolean;
  getExtraRowActions?: (row: Record<string, unknown>) => DataTableRowAction[];
};

export type DataTableCrudMode = "full" | "view";

/** Row menu shared by the table's actions column and the phone cards. */
function CrudRowActions({
  crud,
  record,
  onView,
}: {
  crud: DataTableCrudProps;
  record: Record<string, unknown>;
  onView: (record: Record<string, unknown>) => void;
}) {
  return (
    <DataTableRowActions
      disabled={crud.mutating}
      mode={crud.mode}
      alwaysMenu={crud.alwaysRowMenu}
      extraActions={crud.getExtraRowActions?.(record)}
      onView={() => onView(record)}
      onEdit={() => crud.onEdit(record)}
      onDelete={crud.onDelete ? () => crud.onDelete!(record) : undefined}
    />
  );
}

/** Layout hints for dense tables such as employee records. */
const columnClassName: Record<string, string> = {
  code: "whitespace-nowrap",
  name: "min-w-[9rem]",
  gender: "whitespace-nowrap",
  status: "whitespace-nowrap",
  department: "min-w-[8rem]",
  position: "min-w-[8rem]",
  jobGradeId: "whitespace-nowrap",
  jobGradeName: "whitespace-nowrap",
  hireDate: "whitespace-nowrap",
  phone: "whitespace-nowrap",
  address: "min-w-[16rem] max-w-[20rem]",
  actions:
    "sticky right-0 z-20 w-10 whitespace-nowrap bg-card px-0.5 shadow-[-10px_0_16px_-10px_rgba(15,23,42,0.14)] group-hover/row:bg-sunk",
};

/** Optional columns — start hidden; toggle via View Options (not CSS breakpoints). */
const defaultHiddenColumns = ["gender", "phone"] as const;

type TableSchemaMemory = {
  keys: string[];
  facets: FacetValueSet[];
  /** Last non-empty first row, used for context-dependent column labels when a search returns 0 rows. */
  sample?: Record<string, unknown>;
};

const emptySchemaMemory: TableSchemaMemory = { keys: [], facets: [] };

function sameStrings(a: readonly string[], b: readonly string[]) {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

function sameFacetSets(a: FacetValueSet[], b: FacetValueSet[]) {
  return (
    a.length === b.length &&
    a.every((set, index) => set.columnId === b[index].columnId && sameStrings(set.values, b[index].values))
  );
}

/** Union remembered + discovered keys, ordered like `pickTableColumns`. */
function mergeColumnKeys(remembered: string[], discovered: string[], omitColumns?: readonly string[]) {
  const union = [...new Set([...remembered, ...discovered])];
  const ordered = pickTableColumns([Object.fromEntries(union.map((key) => [key, ""]))], new Set<string>());
  if (!omitColumns?.length) return ordered;
  const omit = new Set(omitColumns);
  return ordered.filter((key) => !omit.has(key));
}

function columnChrome(key: string) {
  return columnClassName[key] ?? "";
}

function TruncatedCell({ value }: { value: unknown }) {
  const text = value == null || value === "" ? "" : String(value);
  if (!text) return <span className="text-muted-foreground/70">—</span>;
  return (
    <Tooltip>
      <TooltipTrigger render={<span className="block max-w-[20rem] truncate text-left font-normal" />}>
        {text}
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-sm text-left leading-relaxed">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}


/** Name fields — the only columns searched on a single-character query. */
const globalSearchNameColumns = new Set(["name", "employeeName"]);

/** Text search is code + name only (status/org have their own facet filters). */
const globalSearchColumns = new Set(["code", "name", "employeeName"]);

export type DataTableServerState = {
  total: number;
  pageIndex: number;
  pageSize: number;
  search: string;
  sort?: string;
  sortableColumns?: readonly string[];
  onPageIndexChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onSearchChange: (value: string) => void;
  onSortChange?: (sort: string | undefined) => void;
  onColumnFiltersChange?: (filters: ColumnFiltersState) => void;
};

function TableDataLoadingOverlay({ active }: { active: boolean }) {
  const { t } = useI18n();
  if (!active) return null;
  return (
    <div
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-card/55 backdrop-blur-[1px]"
      aria-busy
      aria-live="polite"
    >
      <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden />
      <span className="sr-only">{t("common.loading")}</span>
    </div>
  );
}

export function DataTable({
  rows,
  loading,
  refreshing = false,
  searchable = true,
  filterable,
  pageSize = 20,
  variant = "default",
  className,
  emptyMessage,
  crud,
  toolbarActions,
  onRecordOpen,
  valueLabels,
  omitColumns,
  defaultSortColumnId,
  server,
  toolbarFilters,
  extraFiltersActive,
  onResetExtraFilters,
  columnOrder,
  columnLabelsOverride,
  columnCells,
  suppressFacetColumns,
}: {
  rows: Record<string, unknown>[];
  loading?: boolean;
  /** Background refetch — keeps toolbar/headers; overlay on the data region only. */
  refreshing?: boolean;
  searchable?: boolean;
  filterable?: boolean;
  pageSize?: number;
  variant?: "default" | "embedded";
  className?: string;
  emptyMessage?: string;
  /** Initial ascending sort when the column exists (e.g. catalog `code`). */
  defaultSortColumnId?: string;
  crud?: DataTableCrudProps;
  /** Extra controls rendered beside view options and add (e.g. import, scan). */
  toolbarActions?: React.ReactNode;
  /** When set, row click and “view” navigate here instead of opening the detail dialog. */
  onRecordOpen?: (row: Record<string, unknown>) => void;
  /** Resolve FK/select ids to labels (e.g. jobGradeId → grade name). */
  valueLabels?: CellValueLabels;
  /** Extra keys hidden from the table (still available in forms/detail). */
  omitColumns?: readonly string[];
  /** Server-driven pagination and text search (`q` on API). */
  server?: DataTableServerState;
  /** Extra filter controls rendered after the facet filters. */
  toolbarFilters?: React.ReactNode;
  extraFiltersActive?: boolean;
  onResetExtraFilters?: () => void;
  /** Preferred left-to-right order; keys not listed keep their default order after listed ones. */
  columnOrder?: readonly string[];
  /** Column titles that override the default field labels. */
  columnLabelsOverride?: Record<string, string>;
  /** Custom cell renderers by column key. */
  columnCells?: Record<string, (row: Record<string, unknown>) => React.ReactNode>;
  /** Facet filter columns to hide (e.g. replaced by a custom filter). */
  suppressFacetColumns?: readonly string[];
}) {
  const { t, locale } = useI18n();
  const resolvedEmpty = emptyMessage ?? t("common.empty");
  const embedded = variant === "embedded";
  const isMobile = useIsMobile();
  const showCards = isMobile && !embedded;
  const showFilters = filterable ?? searchable;
  const [sorting, setSorting] = useState<SortingState>(() =>
    defaultSortColumnId ? [{ id: defaultSortColumnId, desc: false }] : [],
  );
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(() =>
    Object.fromEntries(defaultHiddenColumns.map((id) => [id, false])),
  );
  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);

  const handleColumnFiltersChange = useCallback(
    (updater: ColumnFiltersState | ((prev: ColumnFiltersState) => ColumnFiltersState)) => {
      setColumnFilters((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        if (server) server.onColumnFiltersChange?.(next);
        return next;
      });
    },
    [server],
  );

  const commitFacetFilter = useCallback(
    (columnId: string, values: string[]) => {
      handleColumnFiltersChange((prev) => {
        const rest = prev.filter((entry) => entry.id !== columnId);
        return values.length ? [...rest, { id: columnId, value: values }] : rest;
      });
    },
    [handleColumnFiltersChange],
  );

  const clearFacetFilters = useCallback(() => {
    handleColumnFiltersChange([]);
  }, [handleColumnFiltersChange]);

  const effectiveSorting = useMemo<SortingState>(() => {
    if (!server) return sorting;
    const raw = server.sort?.trim();
    if (!raw) return [];
    if (raw.startsWith("-")) return [{ id: raw.slice(1), desc: true }];
    if (raw.startsWith("+")) return [{ id: raw.slice(1), desc: false }];
    return [{ id: raw, desc: false }];
  }, [server, sorting]);

  const effectivePagination = useMemo<PaginationState>(
    () => (server ? { pageIndex: server.pageIndex, pageSize: server.pageSize } : pagination),
    [server, pagination],
  );

  const effectiveGlobalFilter = server ? server.search : globalFilter;

  const discoveredKeys = useMemo(() => {
    const keys = pickTableColumns(rows);
    if (!omitColumns?.length) return keys;
    const omit = new Set(omitColumns);
    return keys.filter((key) => !omit.has(key));
  }, [rows, omitColumns]);
  const discoveredFacets = useMemo(
    () => (showFilters ? facetValueSetsFromRows(rows, discoveredKeys) : []),
    [discoveredKeys, rows, showFilters],
  );

  // Remember columns and facet filters discovered from fuller result sets, so a search that
  // narrows `rows` to 0–1 rows never makes filter buttons or headers disappear.
  // State is adjusted during render (React-recommended pattern) instead of in an effect.
  const [schemaMemory, setSchemaMemory] = useState<TableSchemaMemory>(emptySchemaMemory);
  let schema = schemaMemory;
  if (discoveredKeys.length) {
    const sameDataset =
      !schemaMemory.keys.length || discoveredKeys.some((key) => schemaMemory.keys.includes(key));
    const mergedKeys = mergeColumnKeys(schemaMemory.keys, discoveredKeys, omitColumns);
    const sample = rows[0] ?? schemaMemory.sample;
    schema = sameDataset
      ? {
          keys: mergedKeys,
          facets: augmentFacetValueSets(
            mergeFacetValueSets(schemaMemory.facets, discoveredFacets, mergedKeys),
            sample,
          ),
          sample,
        }
      : {
          keys: discoveredKeys,
          facets: augmentFacetValueSets(discoveredFacets, rows[0]),
          sample: rows[0],
        };
  } else if (schemaMemory.keys.length && omitColumns?.length) {
    const omit = new Set(omitColumns);
    schema = { ...schemaMemory, keys: schemaMemory.keys.filter((key) => !omit.has(key)) };
  }
  if (
    schema !== schemaMemory &&
    (!sameStrings(schema.keys, schemaMemory.keys) ||
      !sameFacetSets(schema.facets, schemaMemory.facets) ||
      schema.sample !== schemaMemory.sample)
  ) {
    setSchemaMemory(schema);
  }

  const baseColumnKeys = discoveredKeys.length ? schema.keys : rows.length ? discoveredKeys : schema.keys;
  const columnKeys = useMemo(() => {
    if (!columnOrder?.length) return baseColumnKeys;
    const rank = (key: string) => {
      const index = columnOrder.indexOf(key);
      return index === -1 ? columnOrder.length : index;
    };
    return [...baseColumnKeys].sort((a, b) => rank(a) - rank(b));
  }, [baseColumnKeys, columnOrder]);
  const labelSampleRow = rows[0] ?? schema.sample;
  const filters = useMemo(
    () => {
      if (!showFilters) return [];
      let sets = suppressFacetColumns?.length
        ? schema.facets.filter((set) => !suppressFacetColumns.includes(set.columnId))
        : schema.facets;
      if (valueLabels) {
        sets = sets.map((set) => {
          const map = valueLabels[set.columnId];
          if (!map) return set;
          return {
            ...set,
            optionLabels: { ...map, ...set.optionLabels },
          };
        });
      }
      return facetFiltersFromValueSets(sets, labelSampleRow, t, locale);
    },
    [schema.facets, labelSampleRow, showFilters, t, locale, suppressFacetColumns, valueLabels],
  );
  const columnLabels = useMemo(
    () =>
      Object.fromEntries(
        columnKeys.map((key) => [
          key,
          columnLabelsOverride?.[key] ?? columnLabelForField(key, labelSampleRow, t, locale),
        ]),
      ),
    [columnKeys, labelSampleRow, t, locale, columnLabelsOverride],
  );

  /** Row tap and the "view" action. */
  const openRecord = onRecordOpen ?? setSelected;

  const serverSortableColumns = server?.sortableColumns;
  const columns = useMemo<LegacyColumnDef<Record<string, unknown>>[]>(() => {
    const sortableSet = serverSortableColumns ? new Set(serverSortableColumns) : null;
    const dataColumns: LegacyColumnDef<Record<string, unknown>>[] = columnKeys.map((key) => ({
      id: key,
      enableSorting: sortableSet ? sortableSet.has(key) : true,
      accessorFn: (row) => row[key],
      header: ({ column }) => (
        <DataTableColumnHeader
          column={column}
          title={columnLabelsOverride?.[key] ?? columnLabelForField(key, labelSampleRow, t, locale)}
        />
      ),
      cell: ({ row }) =>
        columnCells?.[key] ? (
          columnCells[key](row.original)
        ) : key === "address" ? (
          <TruncatedCell value={row.original[key]} />
        ) : (
          formatCellValue(key, row.original[key], t, locale, valueLabels)
        ),
      filterFn: (row, columnId, value) => includesSelectedValues(row, columnId, value),
      ...(key === "code"
        ? {
            sortingFn: (
              rowA: { getValue: (id: string) => unknown },
              rowB: { getValue: (id: string) => unknown },
              columnId: string,
            ) => {
              const a = String(rowA.getValue(columnId) ?? "");
              const b = String(rowB.getValue(columnId) ?? "");
              return compareCatalogCodes(a, b);
            },
          }
        : {}),
    }));

    if (!crud) return dataColumns;

    dataColumns.push({
      id: "actions",
      enableSorting: false,
      enableHiding: false,
      header: () => (
        <div className="text-center text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
          {t("common.actions")}
        </div>
      ),
      cell: ({ row }) => <CrudRowActions crud={crud} record={row.original} onView={openRecord} />,
    });

    return dataColumns;
  }, [
    columnKeys,
    crud,
    labelSampleRow,
    openRecord,
    serverSortableColumns,
    t,
    locale,
    valueLabels,
    columnLabelsOverride,
    columnCells,
  ]);

  const table = useLegacyTable({
    data: rows,
    columns,
    state: {
      sorting: effectiveSorting,
      columnFilters,
      columnVisibility,
      globalFilter: effectiveGlobalFilter,
      pagination: effectivePagination,
    },
    onSortingChange: server
      ? (updater) => {
          const next = typeof updater === "function" ? updater(effectiveSorting) : updater;
          const first = next[0];
          server.onSortChange?.(first ? (first.desc ? `-${first.id}` : first.id) : undefined);
        }
      : setSorting,
    onColumnFiltersChange: handleColumnFiltersChange,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: server
      ? (value) => {
          server.onSearchChange(String(value ?? ""));
        }
      : setGlobalFilter,
    onPaginationChange: (updater) => {
      if (server) {
        const next = typeof updater === "function" ? updater(effectivePagination) : updater;
        if (next.pageIndex !== effectivePagination.pageIndex) server.onPageIndexChange(next.pageIndex);
        if (next.pageSize !== effectivePagination.pageSize) server.onPageSizeChange(next.pageSize);
        return;
      }
      setPagination(updater);
    },
    manualPagination: Boolean(server),
    manualFiltering: Boolean(server),
    manualSorting: Boolean(server),
    pageCount: server ? Math.max(1, Math.ceil(server.total / Math.max(server.pageSize, 1))) : undefined,
    rowCount: server?.total,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: server ? undefined : getFilteredRowModel(),
    getPaginationRowModel: server ? undefined : getPaginationRowModel(),
    getSortedRowModel: server ? undefined : getSortedRowModel(),
    getFacetedRowModel: server ? undefined : getFacetedRowModel(),
    getFacetedUniqueValues: server ? undefined : getFacetedUniqueValues(),
    globalFilterFn: (row, columnId, filterValue) => {
      const query = foldVi(String(filterValue ?? "").trim());
      if (!query) return true;
      if (query.length < 2) {
        if (!globalSearchNameColumns.has(columnId)) return false;
      } else if (!globalSearchColumns.has(columnId)) {
        return false;
      }
      const raw = row.getValue(columnId);
      if (raw == null || typeof raw === "object") return false;
      return foldVi(String(raw)).includes(query);
    },
  });

  if (loading && rows.length === 0) {
    return (
      <div className={cn("space-y-3", className)}>
        <Skeleton className="h-8 w-full max-w-sm" />
        {showCards ? (
          Array.from({ length: 4 }, (_, index) => <Skeleton key={index} className="h-28 w-full rounded-xl" />)
        ) : (
          <Skeleton className="h-64 w-full rounded-md" />
        )}
      </div>
    );
  }

  const hasActiveQuery =
    Boolean(String(effectiveGlobalFilter ?? "").trim()) ||
    columnFilters.length > 0 ||
    Boolean(extraFiltersActive);

  // Truly empty dataset: keep the simple empty state. Empty *search/filter result*: keep toolbar + headers.
  const keepTableChrome =
    hasActiveQuery && (columnKeys.length > 0 || Boolean(toolbarFilters));
  if (!rows.length && !keepTableChrome) {
    return (
      <div className={cn("space-y-3", className)}>
        {toolbarActions || (crud && (crud.mode !== "view" || crud.showAddInView)) ? (
          <div className="flex flex-wrap justify-end gap-2">
            {toolbarActions}
            {crud && (crud.mode !== "view" || crud.showAddInView) ? (
              <Button type="button" size="sm" className="h-8 text-xs" onClick={crud.onAdd} disabled={crud.mutating}>
                <Plus className="size-4" />
                {t("common.add")}
              </Button>
            ) : null}
          </div>
        ) : null}
        <div className="flex min-h-48 flex-col items-center justify-center gap-1 rounded-md border border-dashed px-6 text-center">
          <p className="text-sm font-medium">{resolvedEmpty}</p>
        </div>
      </div>
    );
  }

  const pageSizeOptions = [...new Set([pageSize, 20, 30, 50, 100])].sort((a, b) => a - b);

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2",
        !embedded && "min-h-0 flex-1 rounded-xl border border-border bg-card p-2 shadow-e1",
        className,
      )}
    >
      <DataTableToolbar
        className="shrink-0"
        table={table}
        searchable={searchable}
        filters={filters}
        columnLabels={columnLabels}
        showViewOptions={!embedded}
        onFacetFilterChange={commitFacetFilter}
        onClearFacetFilters={clearFacetFilters}
        filtersSlot={toolbarFilters}
        extraFiltersActive={extraFiltersActive}
        onResetExtraFilters={onResetExtraFilters}
        actions={
          <>
            {toolbarActions}
            {crud && (crud.mode !== "view" || crud.showAddInView) ? (
              <Button type="button" size="sm" className="h-8 text-xs" onClick={crud.onAdd} disabled={crud.mutating}>
                <Plus className="size-4" />
                {t("common.add")}
              </Button>
            ) : null}
          </>
        }
      />

      {showCards ? (
        <div className="relative min-h-[12rem] flex-1 overflow-y-auto">
          <TableDataLoadingOverlay active={refreshing} />
          <DataTableMobileCards
            rows={table.getRowModel().rows}
            columnLabels={columnLabels}
            emptyMessage={resolvedEmpty}
            onOpen={openRecord}
            renderActions={
              crud ? (record) => <CrudRowActions crud={crud} record={record} onView={openRecord} /> : undefined
            }
          />
        </div>
      ) : (
        <div
          className={cn(
            "relative min-h-0 min-w-0 overflow-x-auto overflow-y-auto rounded-lg bg-card",
            embedded ? "max-h-56" : "min-h-[12rem] flex-1 border border-border",
          )}
        >
          <TableDataLoadingOverlay active={refreshing} />
          <Table wrapperClassName="overflow-visible" className="min-w-max">
            <TableHeader className="sticky top-0 z-10 bg-card [&_th]:bg-muted/60">
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} className="hover:bg-transparent">
                  {headerGroup.headers.map((header) => (
                    <TableHead key={header.id} colSpan={header.colSpan} className={cn("h-8 bg-muted/60 px-2.5 text-xs font-semibold tracking-wider", columnChrome(header.column.id), header.column.id === "actions" &&
                        "bg-[color-mix(in_srgb,var(--muted)_60%,var(--card))]! shadow-[-8px_0_12px_-8px_rgba(15,23,42,0.16)]")}>
                      {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {table.getRowModel().rows.length ? (
                table.getRowModel().rows.map((row) => (
                  <TableRow key={row.id} className="group/row cursor-pointer" onClick={() => openRecord(row.original)}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className={cn("px-2.5 py-1", columnChrome(cell.column.id))}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-20 text-center text-muted-foreground">
                    {resolvedEmpty}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <DataTablePagination table={table} pageSizeOptions={pageSizeOptions} compact={embedded} className="shrink-0" />
      {!onRecordOpen ? (
        <RecordDetailDialog
          record={selected}
          valueLabels={valueLabels}
          onOpenChange={(open) => !open && setSelected(null)}
        />
      ) : null}
    </div>
  );
}
