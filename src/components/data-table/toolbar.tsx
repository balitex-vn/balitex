"use client";

import { Search, X } from "lucide-react";
import type { RowData } from "@tanstack/react-table";
import { DataTablePanelFilter } from "@/components/data-table/panel-filter";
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
  onFacetFilterChange,
  onClearFacetFilters,
  filtersSlot,
  extraFiltersActive = false,
  onResetExtraFilters,
}: {
  table: DataTableInstance<TData>;
  searchPlaceholder?: string;
  searchable?: boolean;
  filters?: DataTableFilter[];
  columnLabels?: Record<string, string>;
  actions?: React.ReactNode;
  showViewOptions?: boolean;
  className?: string;
  onFacetFilterChange?: (columnId: string, values: string[]) => void;
  onClearFacetFilters?: () => void;
  /** Extra filter controls rendered after the facet filters (e.g. org-tree filter). */
  filtersSlot?: React.ReactNode;
  /** Marks an external filter as active so the Reset button shows. */
  extraFiltersActive?: boolean;
  onResetExtraFilters?: () => void;
}) {
  const { t } = useI18n();
  const searchValue = (table.getState().globalFilter as string) ?? "";
  // Only facet filters show the external "Reset" button; search is cleared via the inline × in the input,
  // so typing never adds a button that wraps the toolbar onto a second line.
  const isFiltered = table.getState().columnFilters.length > 0 || extraFiltersActive;
  if (!searchable && !actions && !filters.length && !showViewOptions && !isFiltered && !searchValue) return null;

  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2.5", className)}>
      <div className="flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-x-auto overflow-y-hidden pb-px [scrollbar-width:thin]">
        {searchable ? (
          <div className="relative w-full min-w-0 max-w-full shrink-0 sm:w-44 sm:max-w-44">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={searchPlaceholder ?? t("common.searchTable")}
              value={searchValue}
              onChange={(event) => table.setGlobalFilter(event.target.value)}
              className="h-8 w-full rounded-[min(var(--radius-md),12px)] px-2.5 py-0 pl-8 pr-7 text-xs shadow-none placeholder:text-xs"
            />
            {searchValue ? (
              <button
                type="button"
                aria-label={t("common.clear")}
                title={t("common.clear")}
                className="absolute right-1.5 top-1/2 flex size-5 -translate-y-1/2 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45"
                onClick={() => table.setGlobalFilter("")}
              >
                <X className="size-3" />
              </button>
            ) : null}
          </div>
        ) : null}
        {filters.map((filter) => {
          const column = table.getColumn(filter.columnId);
          if (!column) return null;
          const rawFilter = table.getState().columnFilters.find((entry) => entry.id === filter.columnId)?.value;
          return (
            <DataTablePanelFilter
              key={filter.columnId}
              column={column}
              title={filter.title}
              options={filter.options}
              searchable={filter.searchable !== false}
              filterValue={rawFilter}
              onFilterValueChange={
                onFacetFilterChange
                  ? (values) => onFacetFilterChange(filter.columnId, values)
                  : undefined
              }
            />
          );
        })}
        {filtersSlot ? <div className="shrink-0">{filtersSlot}</div> : null}
        {isFiltered ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 shrink-0 gap-1 whitespace-nowrap px-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => {
              if (onClearFacetFilters) onClearFacetFilters();
              else table.resetColumnFilters();
              onResetExtraFilters?.();
              table.setGlobalFilter("");
            }}
          >
            {t("table.reset")}
            <X className="size-3" />
          </Button>
        ) : null}
      </div>

      {showViewOptions || actions ? (
        <div className="flex shrink-0 flex-nowrap items-center gap-1.5 sm:justify-end">
          {showViewOptions ? <DataTableViewOptions table={table} labels={columnLabels} /> : null}
          {actions}
        </div>
      ) : null}
    </div>
  );
}