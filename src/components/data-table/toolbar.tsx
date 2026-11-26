"use client";

import { Search, X } from "lucide-react";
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
    <div className={cn("flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3", className)}>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        {searchable ? (
          <div className="relative w-full min-w-0 max-w-full sm:w-56 sm:max-w-[min(14rem,calc(100vw-20rem))] md:w-60 md:max-w-[min(15rem,calc(100vw-22rem))] lg:w-64 lg:max-w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder ?? t("common.searchTable")}
              value={(table.getState().globalFilter as string) ?? ""}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="h-10 w-full pl-9 text-xs placeholder:text-xs"
            />
          </div>
        ) : null}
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
            className="h-10 px-2.5 text-xs text-muted-foreground"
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

      {showViewOptions || actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
          {showViewOptions ? <DataTableViewOptions table={table} labels={columnLabels} /> : null}
          {actions}
        </div>
      ) : null}
    </div>
  );
}