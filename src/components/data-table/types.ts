import type { RowData } from "@tanstack/react-table";
import type { LegacyColumn, LegacyReactTable } from "@tanstack/react-table/legacy";

export type DataTableFilterOption = {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
};

export type DataTableFilter = {
  columnId: string;
  title: string;
  options: DataTableFilterOption[];
  /** False for enum facet columns (short fixed lists). Defaults to true. */
  searchable?: boolean;
};

export type DataTableInstance<TData extends RowData> = LegacyReactTable<TData>;
export type DataTableColumn<TData extends RowData, TValue = unknown> = LegacyColumn<TData, TValue>;
