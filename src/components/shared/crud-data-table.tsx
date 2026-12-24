"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { DataTableRowAction } from "@/components/data-table";
import { DataTable, type DataTableCrudMode } from "@/components/shared/data-table";
import { RecordFormDialog, type FieldSelectOption } from "@/components/shared/record-form-dialog";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { DIALOG_EXIT_MS } from "@/hooks/use-dialog-exit-phase";
import { useCrudResource, type CrudResourceHandlers } from "@/hooks/use-crud-resource";
import { useI18n } from "@/lib/i18n/use-i18n";
import { nextSequentialCatalogCode, usesCatalogCodeConvention } from "@/lib/catalog/reference-codes";
import { crudFormHiddenFields, crudFormReadOnlyFields, crudFormSamples } from "@/lib/ui/crud-samples";
import type { CellValueLabels } from "@/lib/ui/format-cell";
import { cn } from "@/lib/utils";

function valueLabelsFromOverrides(
  overrides?: Record<string, FieldSelectOption[]>,
): CellValueLabels | undefined {
  if (!overrides) return undefined;
  const out: CellValueLabels = {};
  for (const [key, options] of Object.entries(overrides)) {
    if (!options.length) continue;
    out[key] = Object.fromEntries(options.map((opt) => [opt.value, opt.label]));
  }
  return Object.keys(out).length ? out : undefined;
}

export function CrudDataTable({
  apiPath,
  entityLabel,
  pageSize = 20,
  searchable = true,
  emptyMessage,
  className,
  rowFilter,
  fieldOverrides,
  fieldOverridesResolver,
  omitFormFieldsResolver,
  onFormValuesChange,
  defaultCreateValues,
  openCreateSignal,
  openEditSignal,
  editTarget: externalEditTarget,
  openDeleteSignal,
  deleteTarget: externalDeleteRow,
  onFormOpenChange,
  onBeforeCreate,
  crudMode = "full",
  resource,
  toolbarActions,
  onRecordOpen,
  onCreateClick,
  alwaysRowMenu,
  getExtraRowActions,
  omitColumns,
  serverPagination,
  serverQuery,
  sortableColumns,
  defaultServerSort,
  toolbarFilters,
  extraFiltersActive,
  onResetExtraFilters,
  columnOrder,
  columnLabelsOverride,
  columnCells,
  suppressFacetColumns,
  mapRows,
  allowDelete = true,
}: {
  apiPath: string;
  entityLabel?: string;
  pageSize?: number;
  serverPagination?: boolean;
  serverQuery?: Record<string, unknown>;
  sortableColumns?: readonly string[];
  /** Default server sort when the list loads (e.g. `-createdAt`). */
  defaultServerSort?: string;
  searchable?: boolean;
  emptyMessage?: string;
  className?: string;
  rowFilter?: (row: Record<string, unknown>) => boolean;
  /** Extra keys hidden from the table (still available in forms/detail). */
  omitColumns?: readonly string[];
  fieldOverrides?: Record<string, FieldSelectOption[]>;
  fieldOverridesResolver?: (ctx: {
    mode: "create" | "edit";
    initial: Record<string, unknown> | null;
  }) => Record<string, FieldSelectOption[]>;
  omitFormFieldsResolver?: (ctx: {
    mode: "create" | "edit";
    initial: Record<string, unknown> | null;
  }) => string[];
  onFormValuesChange?: (values: Record<string, string | boolean>) => void;
  defaultCreateValues?: Record<string, unknown>;
  /** Increment to open the create dialog (e.g. “add child unit”). */
  openCreateSignal?: number;
  /** Increment to open the edit dialog for `editTarget` (e.g. from org tree). */
  openEditSignal?: number;
  editTarget?: Record<string, unknown> | null;
  /** Increment to open delete confirm for `deleteTarget`. */
  openDeleteSignal?: number;
  deleteTarget?: Record<string, unknown> | null;
  onFormOpenChange?: (open: boolean) => void;
  /** Called before opening create from the table toolbar (clears tree-prefilled defaults). */
  onBeforeCreate?: () => void;
  crudMode?: DataTableCrudMode;
  /** Client-side prototype data — skips `/api/v1` fetch when set. */
  resource?: CrudResourceHandlers;
  toolbarActions?: React.ReactNode;
  /** Extra filter controls rendered after the facet filters. */
  toolbarFilters?: React.ReactNode;
  extraFiltersActive?: boolean;
  onResetExtraFilters?: () => void;
  columnOrder?: readonly string[];
  columnLabelsOverride?: Record<string, string>;
  columnCells?: Record<string, (row: Record<string, unknown>) => React.ReactNode>;
  suppressFacetColumns?: readonly string[];
  /** Transform list rows before rendering (e.g. add synthetic display columns). */
  mapRows?: (rows: Record<string, unknown>[]) => Record<string, unknown>[];
  onRecordOpen?: (row: Record<string, unknown>) => void;
  /** Opens a dedicated create flow (e.g. wizard) while keeping table CRUD in view mode. */
  onCreateClick?: () => void;
  alwaysRowMenu?: boolean;
  getExtraRowActions?: (row: Record<string, unknown>) => DataTableRowAction[];
  /** When false, row delete and delete confirm are hidden (edit/create unchanged). */
  allowDelete?: boolean;
}) {
  const { t } = useI18n();
  const label = entityLabel ?? t("entity.record");
  const fetched = useCrudResource(apiPath, {
    enabled: !resource,
    server: serverPagination,
    query: serverPagination ? serverQuery : undefined,
    defaultSort: serverPagination ? defaultServerSort : undefined,
  });
  const {
    rows,
    loading,
    refreshing,
    mutating,
    create,
    update,
    applyLocalMutation,
    remove,
    page,
    setPageIndex,
    setPageSize,
    setSearch,
    search,
    sort,
    setSort,
    setFacetColumnFilters,
  } = resource ?? fetched;
  const filtered = rowFilter ? rows.filter(rowFilter) : rows;
  const visible = useMemo(() => (mapRows ? mapRows(filtered) : filtered), [filtered, mapRows]);
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  /** Snapshot when `openCreateSignal` fires so create initial matches the tree action. */
  const [createDefaultsSnapshot, setCreateDefaultsSnapshot] = useState<Record<string, unknown>>({});
  const handledCreateSignalRef = useRef(0);
  const clearEditingAfterExitRef = useRef<number | null>(null);

  function cancelPendingEditingClear() {
    if (clearEditingAfterExitRef.current !== null) {
      window.clearTimeout(clearEditingAfterExitRef.current);
      clearEditingAfterExitRef.current = null;
    }
  }

  function scheduleEditingClearAfterExit() {
    cancelPendingEditingClear();
    clearEditingAfterExitRef.current = window.setTimeout(() => {
      setEditing(null);
      clearEditingAfterExitRef.current = null;
    }, DIALOG_EXIT_MS + 50);
  }

  const createFormInitial = useMemo(() => {
    const base = crudFormSamples[apiPath] ? { ...crudFormSamples[apiPath] } : {};
    const pending =
      Object.keys(defaultCreateValues ?? {}).length > 0 ? (defaultCreateValues ?? {}) : createDefaultsSnapshot;
    const merged = { ...base, ...createDefaultsSnapshot, ...pending };
    if (usesCatalogCodeConvention(apiPath)) {
      const nextCode = nextSequentialCatalogCode(apiPath, rows);
      if (nextCode) merged.code = nextCode;
    }
    if (apiPath === "job-grades") {
      let maxRank = 0;
      for (const row of rows) {
        const n = Number(row.rankOrder);
        if (Number.isFinite(n)) maxRank = Math.max(maxRank, n);
      }
      merged.rankOrder = maxRank + 1;
    }
    return merged;
  }, [apiPath, createDefaultsSnapshot, defaultCreateValues, rows]);

  const defaultSortByCode = usesCatalogCodeConvention(apiPath);

  const createFormResetKey = `${openCreateSignal ?? 0}:${String(createFormInitial.parentId ?? "")}`;

  const formInitial = formMode === "edit" ? editing : createFormInitial;
  const resolvedFieldOverrides = useMemo(() => {
    if (fieldOverridesResolver) {
      return fieldOverridesResolver({ mode: formMode, initial: formInitial ?? null });
    }
    return fieldOverrides;
  }, [fieldOverrides, fieldOverridesResolver, formInitial, formMode]);
  const resolvedOmitFormFields = useMemo(() => {
    return omitFormFieldsResolver?.({ mode: formMode, initial: formInitial ?? null }) ?? [];
  }, [formInitial, formMode, omitFormFieldsResolver]);

  /** FK/select labels for table/detail (static overrides + resolver options when present). */
  const tableValueLabels = useMemo(() => {
    const merged: CellValueLabels = {};
    const fromStatic = valueLabelsFromOverrides(fieldOverrides);
    if (fromStatic) Object.assign(merged, fromStatic);
    if (fieldOverridesResolver) {
      const sample = rows[0] ?? null;
      const fromResolver = valueLabelsFromOverrides(
        fieldOverridesResolver({ mode: "edit", initial: sample }),
      );
      if (fromResolver) Object.assign(merged, fromResolver);
    }
    return Object.keys(merged).length ? merged : undefined;
  }, [fieldOverrides, fieldOverridesResolver, rows]);

  useLayoutEffect(() => {
    const signal = openCreateSignal ?? 0;
    if (signal === 0) {
      handledCreateSignalRef.current = 0;
      return;
    }
    if (signal === handledCreateSignalRef.current) return;
    handledCreateSignalRef.current = signal;
    const defaults = defaultCreateValues ?? {};
    cancelPendingEditingClear();
    setCreateDefaultsSnapshot(defaults);
    setFormMode("create");
    setEditing(null);
    setFormOpen(true);
  }, [defaultCreateValues, openCreateSignal]);

  useEffect(() => {
    if (!openEditSignal || !externalEditTarget) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- pre-existing signal-driven open; refactor is out of Phase 1 scope
    cancelPendingEditingClear();
    setFormMode("edit");
    setEditing(externalEditTarget);
    setFormOpen(true);
  }, [externalEditTarget, openEditSignal]);

  useEffect(() => {
    if (!allowDelete || !openDeleteSignal || !externalDeleteRow) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- pre-existing signal-driven open; refactor is out of Phase 1 scope
    setDeleteTarget(externalDeleteRow);
  }, [allowDelete, externalDeleteRow, openDeleteSignal]);

  const rowSample = rows[0] ?? crudFormSamples[apiPath];
  const sample = useMemo(() => {
    const template = crudFormSamples[apiPath];
    const merged =
      template || rowSample
        ? { ...(template ?? {}), ...(rowSample ?? {}) }
        : undefined;
    if (!merged) return undefined;
    const hidden = crudFormHiddenFields[apiPath];
    if (!hidden?.length) return merged;
    const next = { ...merged };
    for (const key of hidden) delete next[key];
    return next;
  }, [apiPath, rowSample]);

  function waitForDialogExit() {
    return new Promise<void>((resolve) => {
      window.setTimeout(resolve, DIALOG_EXIT_MS + 50);
    });
  }

  async function handleFormSubmit(values: Record<string, unknown>) {
    const deferListApply = { deferLocalApply: true } as const;
    try {
      if (formMode === "create") {
        const created = await create(values, deferListApply);
        setFormOpen(false);
        scheduleEditingClearAfterExit();
        await waitForDialogExit();
        await applyLocalMutation("create", created);
      } else if (editing?.id) {
        const id = String(editing.id);
        const updated = await update(id, values, deferListApply);
        setFormOpen(false);
        scheduleEditingClearAfterExit();
        await waitForDialogExit();
        await applyLocalMutation("update", updated, id);
      }
    } catch {
      // Toast already shown; keep dialog open for correction.
    }
  }

  async function confirmDelete() {
    if (!deleteTarget?.id) return;
    await remove(String(deleteTarget.id));
    setDeleteTarget(null);
  }

  return (
  <div className={cn("flex min-h-0 min-w-0 flex-1 flex-col", className)}>
      <DataTable
        rows={visible}
        loading={loading}
        refreshing={refreshing}
        pageSize={page?.size ?? pageSize}
        searchable={searchable}
        emptyMessage={emptyMessage}
        className="min-h-0 flex-1"
        defaultSortColumnId={defaultSortByCode ? "code" : undefined}
        toolbarActions={toolbarActions}
        toolbarFilters={toolbarFilters}
        extraFiltersActive={extraFiltersActive}
        onResetExtraFilters={onResetExtraFilters}
        columnOrder={columnOrder}
        columnLabelsOverride={columnLabelsOverride}
        columnCells={columnCells}
        suppressFacetColumns={suppressFacetColumns}
        onRecordOpen={onRecordOpen}
        valueLabels={tableValueLabels}
        omitColumns={omitColumns}
        server={
          serverPagination && page && setPageIndex && setPageSize && setSearch && search !== undefined
            ? {
                total: page.total,
                pageIndex: page.number - 1,
                pageSize: page.size,
                search,
                sort,
                sortableColumns,
                onPageIndexChange: setPageIndex,
                onPageSizeChange: setPageSize,
                onSearchChange: (value) => {
                  setSearch(value);
                  setPageIndex(0);
                },
                onSortChange: setSort,
                onColumnFiltersChange: setFacetColumnFilters,
              }
            : undefined
        }
        crud={{
          entityLabel: label,
          mutating,
          mode: crudMode,
          showAddInView: Boolean(onCreateClick),
          onAdd: () => {
            if (onCreateClick) {
              onCreateClick();
              return;
            }
            onBeforeCreate?.();
            cancelPendingEditingClear();
            setCreateDefaultsSnapshot({});
            setFormMode("create");
            setEditing(null);
            setFormOpen(true);
          },
          onEdit: (row) => {
            cancelPendingEditingClear();
            setFormMode("edit");
            setEditing(row);
            setFormOpen(true);
          },
          onDelete: allowDelete ? (row) => setDeleteTarget(row) : undefined,
          alwaysRowMenu,
          getExtraRowActions,
        }}
      />

      <RecordFormDialog
        open={formOpen && crudMode !== "view"}
        mode={formMode}
        title={formMode === "create" ? t("crud.addTitle", { entity: label }) : t("crud.editTitle", { entity: label })}
        sample={sample}
        initial={formInitial ?? undefined}
        saving={mutating}
        fieldOverrides={resolvedFieldOverrides}
        omitFormFields={resolvedOmitFormFields}
        readOnlyFormFields={crudFormReadOnlyFields[apiPath]}
        formResetKey={createFormResetKey}
        onValuesChange={onFormValuesChange}
        onOpenChange={(open) => {
          if (open) cancelPendingEditingClear();
          setFormOpen(open);
          if (!open) {
            setCreateDefaultsSnapshot({});
            scheduleEditingClearAfterExit();
          }
          onFormOpenChange?.(open);
        }}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDeleteDialog
        open={allowDelete && !!deleteTarget && crudMode !== "view"}
        label={
          deleteTarget?.username
            ? String(deleteTarget.username)
            : deleteTarget?.code
              ? String(deleteTarget.code)
              : label
        }
        deleting={mutating}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
  </div>
  );
}