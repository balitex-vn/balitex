"use client";

import { X } from "lucide-react";
import type { RowData } from "@tanstack/react-table";
import type { DataTableFilter, DataTableInstance } from "@/components/data-table/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/use-i18n";

export function DataTableToolbar<TData extends RowData>({
  table,
  searchPlaceholder,
  searchable = true,
  filters: _filters = [],
  columnLabels: _columnLabels,
  actions,
  showViewOptions: _showViewOptions = true,
}: {
  table: DataTableInstance<TData>;
  searchPlaceholder?: string;
  searchable?: boolean;
  filters?: DataTableFilter[];
  columnLabels?: Record<string, string>;
  actions?: React.ReactNode;
  showViewOptions?: boolean;
}) {
  const { t } = useI18n();
  const isFiltered = Boolean(table.getState().globalFilter);
  if (!searchable && !actions && !isFiltered) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {searchable ? (
        <Input
          placeholder={searchPlaceholder ?? t("common.searchTable")}
          value={(table.getState().globalFilter as string) ?? ""}
          onChange={(event) => table.setGlobalFilter(event.target.value)}
          className="h-8 w-full sm:w-52"
        />
      ) : null}
      {isFiltered ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-8 px-2"
          onClick={() => {
            table.resetColumnFilters();
            table.setGlobalFilter("");
          }}
        >
          {t("table.reset")}
          <X className="size-3.5" />
        </Button>
      ) : null}
      <div className="ms-auto flex items-center gap-2">
        {actions}
      </div>
    </div>
  );
}
