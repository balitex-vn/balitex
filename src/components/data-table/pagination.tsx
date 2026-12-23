"use client";

import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn, getPageNumbers } from "@/lib/utils";
import type { RowData } from "@tanstack/react-table";
import type { DataTableInstance } from "@/components/data-table/types";

const PAGE_SIZE_SELECT_WIDTH = "4.75rem";

export function DataTablePagination<TData extends RowData>({
  table,
  className,
  pageSizeOptions = [20, 30, 50, 100],
  compact = false,
}: {
  table: DataTableInstance<TData>;
  className?: string;
  pageSizeOptions?: number[];
  compact?: boolean;
}) {
  const { t } = useI18n();
  const currentPage = table.getState().pagination.pageIndex + 1;
  const totalPages = Math.max(table.getPageCount(), 1);
  const pageNumbers = getPageNumbers(currentPage, totalPages);
  const serverPaginated = table.options.manualPagination === true;
  const filtered = serverPaginated ? table.getRowCount() : table.getFilteredRowModel().rows.length;
  const total = serverPaginated ? table.getRowCount() : table.getPreFilteredRowModel().rows.length;
  const sizes = [...new Set(pageSizeOptions)].sort((a, b) => a - b);

  return (
    <div className={cn("flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between", className)}>
      <p className="hidden text-xs text-muted-foreground sm:block">
        {filtered === total
          ? t("common.recordCount", { count: total })
          : t("table.filteredCount", { count: filtered, total })}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
        {compact ? null : (
        <div className="flex items-center gap-2">
          <p className="text-xs text-muted-foreground">{t("table.rowsPerPage")}</p>
          <Select
            value={`${table.getState().pagination.pageSize}`}
            onValueChange={(value) => table.setPageSize(Number(value))}
          >
            <SelectTrigger
              size="sm"
              className="h-8 shrink-0 gap-1 px-2 text-xs shadow-none *:data-[slot=select-value]:flex-none *:data-[slot=select-value]:truncate-none"
              style={{ width: PAGE_SIZE_SELECT_WIDTH, minWidth: PAGE_SIZE_SELECT_WIDTH }}
            >
              <SelectValue className="tabular-nums" placeholder={table.getState().pagination.pageSize} />
            </SelectTrigger>
            <SelectContent
              side="top"
              align="end"
              className="p-1"
              style={{ width: PAGE_SIZE_SELECT_WIDTH, minWidth: PAGE_SIZE_SELECT_WIDTH }}
            >
              {sizes.map((pageSize) => (
                <SelectItem
                  key={pageSize}
                  value={`${pageSize}`}
                  className="min-h-7 gap-1.5 px-2 py-1 text-xs tabular-nums"
                >
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        )}
        <div className="flex items-center gap-1.5">
          <span className="hidden text-xs font-medium tabular-nums md:inline">
            {t("table.pageOf", { page: currentPage, total: totalPages })}
          </span>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="hidden h-8 w-8 md:inline-flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
              aria-label={t("table.first")}
            >
              <ChevronsLeft className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              aria-label={t("common.previous")}
            >
              <ChevronLeft className="size-4" />
            </Button>
            {compact
              ? null
              : pageNumbers.map((pageNumber, index) =>
                  pageNumber === "..." ? (
                    <span key={`ellipsis-${index}`} className="px-1 text-sm text-muted-foreground">
                      ...
                    </span>
                  ) : (
                    <Button
                      key={pageNumber}
                      type="button"
                      variant={currentPage === pageNumber ? "default" : "outline"}
                      className="h-8 min-w-8 px-2"
                      onClick={() => table.setPageIndex(pageNumber - 1)}
                      aria-label={t("table.goToPage", { page: pageNumber })}
                    >
                      {pageNumber}
                    </Button>
                  ),
                )}
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              aria-label={t("common.next")}
            >
              <ChevronRight className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="hidden h-8 w-8 md:inline-flex"
              onClick={() => table.setPageIndex(totalPages - 1)}
              disabled={!table.getCanNextPage()}
              aria-label={t("table.last")}
            >
              <ChevronsRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}