"use client";

import { X } from "lucide-react";
import type { RowData } from "@tanstack/react-table";
import { DataTableFacetedFilter } from "@/components/data-table/faceted-filter";
import { DataTableViewOptions } from "@/components/data-table/view-options";
import type { DataTableFilter, DataTableInstance } from "@/components/data-table/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

export function DataTableToolbar<TData extends RowData>({
  table,
  searchPlaceholder,
  searchable = true,
  filters = [],
  columnLabels,
  actions,
  showViewOptions = true,
  className,
}: {
  table: DataTableInstance<TData>;
  searchPlaceholder?: string;
  searchable?: boolean;
  filters?: DataTableFilter[];
  columnLabels?: Record<string, string>;
  actions?: React.ReactNode;
  showViewOptions?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const isFiltered = table.getState().columnFilters.length > 0 || Boolean(table.getState().globalFilter);
  if (!searchable && !actions && !filters.length && !showViewOptions && !isFiltered) return null;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {/* Top row: search + right-side controls */}
      <div className="flex items-center gap-2">
        {searchable ? (
          <Input
            placeholder={searchPlaceholder ?? t("common.searchTable")}
            value={(table.getState().globalFilter as string) ?? ""}
            onChange={(event) => table.setGlobalFilter(event.target.value)}
            className="h-8 w-full sm:w-56"
          />
        ) : null}
        <div className="ms-auto flex shrink-0 items-center gap-2">
          {showViewOptions ? <DataTableViewOptions table={table} labels={columnLabels} /> : null}
          {actions}
        </div>
      </div>

      {/* Filter chips row (shown when there are faceted filters or active filters) */}
      {(filters.length > 0 || isFiltered) ? (
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((filter) => {
            const column = table.getColumn(filter.columnId);
            if (!column) return null;
            return (
              <DataTableFacetedFilter
                key={filter.columnId}
                column={column}
                title={filter.title}
                options={filter.options}
              />
            );
          })}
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
        </div>
      ) : null}
    </div>
  );
}
