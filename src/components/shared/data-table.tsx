"use client";

import { useMemo, useState } from "react";
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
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
  DataTablePagination,
  DataTableToolbar,
  facetFiltersFromRows,
  includesSelectedValues,
  labelForCellValue,
} from "@/components/data-table";
import { RecordDetailDialog } from "@/components/shared/record-detail-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useI18n } from "@/lib/i18n/use-i18n";
import { formatCellValue } from "@/lib/ui/format-cell";
import { hiddenTableFields, labelForField } from "@/lib/ui/field-labels";
import { cn } from "@/lib/utils";

export type DataTableCrudProps = {
  entityLabel?: string;
  mutating?: boolean;
  mode?: DataTableCrudMode;
  onAdd: () => void;
  onEdit: (row: Record<string, unknown>) => void;
  onDelete: (row: Record<string, unknown>) => void;
};

export type DataTableCrudMode = "full" | "view";

/** Layout hints for dense tables such as employee records. */
const columnClassName: Record<string, string> = {
  code: "whitespace-nowrap",
  name: "min-w-[9rem]",
  gender: "whitespace-nowrap hidden 2xl:table-cell",
  maritalStatus: "whitespace-nowrap hidden 2xl:table-cell",
  status: "whitespace-nowrap",
  department: "min-w-[8rem]",
  position: "min-w-[8rem]",
  hireDate: "whitespace-nowrap",
  phone: "whitespace-nowrap hidden xl:table-cell",
  hometown: "min-w-[7rem] hidden 2xl:table-cell",
  address: "min-w-[16rem] max-w-[20rem]",
  actions: "sticky right-0 z-20 w-12 whitespace-nowrap bg-card shadow-[-8px_0_12px_-8px_rgba(15,23,42,0.16)] group-hover:bg-muted/50",
};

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


const preferredOrder = [
  "username",
  "code",
  "name",
  "email",
  "role",
  "accountStatus",
  "employeeName",
  "orgUnitName",
  "lastLoginAt",
  "gender",
  "maritalStatus",
  "status",
  "department",
  "position",
  "hireDate",
  "phone",
  "hometown",
  "address",
  "date",
  "punchedAt",
  "direction",
  "source",
  "shiftName",
  "type",
  "fromDate",
  "toDate",
  "days",
  "cycle",
  "total",
  "rank",
  "recommendation",
  "effectiveFrom",
  "effectiveTo",
  "reason",
];

function pickColumns(rows: Record<string, unknown>[]) {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]).filter((key) => !hiddenTableFields.has(key) && typeof rows[0][key] !== "object");
  return [...keys].sort((a, b) => {
    const ai = preferredOrder.indexOf(a);
    const bi = preferredOrder.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

export function DataTable({
  rows,
  loading,
  searchable = true,
  filterable,
  pageSize = 15,
  variant = "default",
  className,
  emptyMessage,
  crud,
  toolbarActions,
}: {
  rows: Record<string, unknown>[];
  loading?: boolean;
  searchable?: boolean;
  filterable?: boolean;
  pageSize?: number;
  variant?: "default" | "embedded";
  className?: string;
  emptyMessage?: string;
  crud?: DataTableCrudProps;
  /** Extra controls rendered beside view options and add (e.g. import, scan). */
  toolbarActions?: React.ReactNode;
}) {
  const { t, locale } = useI18n();
  const resolvedEmpty = emptyMessage ?? t("common.empty");
  const embedded = variant === "embedded";
  const showFilters = filterable ?? searchable;
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});
  const [globalFilter, setGlobalFilter] = useState("");
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize });
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);

  const columnKeys = useMemo(() => pickColumns(rows), [rows]);
  const filters = useMemo(
    () => (showFilters ? facetFiltersFromRows(rows, columnKeys, t, locale) : []),
    [columnKeys, rows, showFilters, t, locale],
  );
  const columnLabels = useMemo(
    () => Object.fromEntries(columnKeys.map((key) => [key, labelForField(key, t, locale)])),
    [columnKeys, t, locale],
  );

  const columns = useMemo<LegacyColumnDef<Record<string, unknown>>[]>(() => {
    const dataColumns: LegacyColumnDef<Record<string, unknown>>[] = columnKeys.map((key) => ({
      id: key,
      accessorFn: (row) => row[key],
      header: ({ column }) => <DataTableColumnHeader column={column} title={labelForField(key, t, locale)} />,
      cell: ({ row }) =>
        key === "address" ? (
          <TruncatedCell value={row.original[key]} />
        ) : (
          formatCellValue(key, row.original[key], t, locale)
        ),
      filterFn: (row, columnId, value) => includesSelectedValues(row, columnId, value),
    }));

    if (!crud) return dataColumns;

    dataColumns.push({
      id: "actions",
      enableSorting: false,
      enableHiding: false,
      header: () => <div className="text-right text-xs font-medium text-muted-foreground">{t("common.actions")}</div>,
      cell: ({ row }) => (
        <div className="text-right">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(event) => event.stopPropagation()}
                disabled={crud.mutating}
              >
                <MoreHorizontal className="size-4" />
                <span className="sr-only">{t("common.actionMenu")}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
              <DropdownMenuItem onClick={() => setSelected(row.original)}>{t("common.view")}</DropdownMenuItem>
              {crud.mode !== "view" ? (
                <DropdownMenuItem className="gap-2" onClick={() => crud.onEdit(row.original)}>
                  <Pencil className="size-3.5" />
                  {t("common.edit")}
                </DropdownMenuItem>
              ) : null}
              {crud.mode !== "view" ? (
                <DropdownMenuItem
                  className="gap-2 text-destructive focus:text-destructive"
                  onClick={() => crud.onDelete(row.original)}
                >
                  <Trash2 className="size-3.5" />
                  {t("common.delete")}
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    });

    return dataColumns;
  }, [columnKeys, crud, t, locale]);

  const table = useLegacyTable({
    data: rows,
    columns,
    state: { sorting, columnFilters, columnVisibility, globalFilter, pagination },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
    globalFilterFn: (row, columnId, filterValue) => {
      const query = String(filterValue ?? "").trim().toLowerCase();
      if (!query) return true;
      const raw = row.getValue(columnId);
      if (raw == null || typeof raw === "object") return false;
      if (String(raw).toLowerCase().includes(query)) return true;
      return typeof raw === "string" && labelForCellValue(columnId, raw, t).toLowerCase().includes(query);
    },
  });

  if (loading) {
    return (
      <div className={cn("space-y-3", className)}>
        <Skeleton className="h-8 w-full max-w-sm" />
        <Skeleton className="h-64 w-full rounded-md" />
      </div>
    );
  }

  if (!rows.length) {
    return (
      <div className={cn("space-y-3", className)}>
        {toolbarActions || (crud && crud.mode !== "view") ? (
          <div className="flex flex-wrap justify-end gap-2">
            {toolbarActions}
            {crud && crud.mode !== "view" ? (
              <Button type="button" size="sm" className="h-10 text-xs" onClick={crud.onAdd} disabled={crud.mutating}>
                <Plus className="size-4" />
                {t("common.addEntity", { entity: crud.entityLabel ?? t("entity.record") })}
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

  const pageSizeOptions = [...new Set([pageSize, 15, 20, 30, 50])].sort((a, b) => a - b);

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2",
        !embedded && "min-h-0 flex-1 rounded-xl border border-border/70 bg-card p-3 shadow-soft",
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
        actions={
          <>
            {toolbarActions}
            {crud && crud.mode !== "view" ? (
              <Button type="button" size="sm" className="h-10 text-xs" onClick={crud.onAdd} disabled={crud.mutating}>
                <Plus className="size-4" />
                {t("common.addEntity", { entity: crud.entityLabel ?? t("entity.record") })}
              </Button>
            ) : null}
          </>
        }
      />

      <div
        className={cn(
          "min-h-0 min-w-0 overflow-x-auto overflow-y-auto rounded-xl bg-card",
          embedded ? "max-h-56" : "min-h-[12rem] flex-1 border border-border/60",
        )}
      >
        <Table wrapperClassName="overflow-visible" className="min-w-max">
          <TableHeader className="sticky top-0 z-10 bg-card [&_th]:bg-muted/40">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} colSpan={header.colSpan} className={cn("h-9 bg-muted/40 px-3 text-xs", columnChrome(header.column.id), header.column.id === "actions" && "bg-muted/40 shadow-[-8px_0_12px_-8px_rgba(15,23,42,0.16)]")}>
                    {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="group cursor-pointer" onClick={() => setSelected(row.original)}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id} className={cn("px-3 py-2 text-[13px]", columnChrome(cell.column.id))}>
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

      <DataTablePagination table={table} pageSizeOptions={pageSizeOptions} compact={embedded} className="shrink-0" />
      <RecordDetailDialog record={selected} onOpenChange={(open) => !open && setSelected(null)} />
    </div>
  );
}
