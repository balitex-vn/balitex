"use client";

import { ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";
import type { RowData } from "@tanstack/react-table";
import type { DataTableColumn, DataTableFilterOption } from "@/components/data-table/types";

export function DataTableFacetedFilter<TData extends RowData, TValue>({
  column,
  title,
  options,
}: {
  column?: DataTableColumn<TData, TValue>;
  title?: string;
  options: DataTableFilterOption[];
}) {
  const { t } = useI18n();
  const facets = column?.getFacetedUniqueValues();
  const selectedValues = new Set((column?.getFilterValue() as string[] | undefined) ?? []);
  const hasSelection = selectedValues.size > 0;

  function toggle(value: string, checked: boolean) {
    const next = new Set(selectedValues);
    if (checked) next.add(value);
    else next.delete(value);
    const filterValues = Array.from(next);
    column?.setFilterValue(filterValues.length ? filterValues : undefined);
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className={cn(
            "max-w-none shrink-0 gap-1 shadow-none",
            hasSelection
              ? "border-primary/30 bg-primary/5 font-medium text-foreground hover:border-primary/40 hover:bg-primary/10"
              : "font-medium text-muted-foreground hover:text-foreground",
          )}
        >
          <span className="whitespace-nowrap">{title}</span>
          {hasSelection ? (
            <>
              <Badge
                variant="secondary"
                className="h-5 min-w-5 shrink-0 rounded-full border-transparent bg-primary/15 px-1.5 py-0 text-[10px] font-semibold leading-5 text-primary lg:hidden"
              >
                {selectedValues.size}
              </Badge>
              <div className="hidden items-center gap-1 lg:flex">
                {selectedValues.size > 2 ? (
                  <Badge
                    variant="secondary"
                    className="h-5 min-w-5 rounded-full border-transparent bg-primary/15 px-1.5 py-0 text-[10px] font-semibold leading-5 text-primary"
                  >
                    {selectedValues.size}
                  </Badge>
                ) : (
                  options
                    .filter((option) => selectedValues.has(option.value))
                    .map((option) => (
                      <Badge
                        key={option.value}
                        variant="secondary"
                        className="h-5 max-w-[7.5rem] truncate rounded-md border-transparent bg-muted px-1.5 py-0 text-[10px] font-medium leading-5"
                      >
                        {option.label}
                      </Badge>
                    ))
                )}
              </div>
            </>
          ) : null}
          <ChevronDown className="size-3 shrink-0 opacity-50" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64 max-w-[min(20rem,calc(100vw-2rem))] p-1.5">
        {options.length === 0 ? (
          <p className="rounded-lg px-2.5 py-3 text-center text-sm text-muted-foreground">{t("table.noFilterMatch")}</p>
        ) : (
          options.map((option) => {
            const selected = selectedValues.has(option.value);
            return (
              <DropdownMenuCheckboxItem
                key={option.value}
                aria-label={option.label}
                checked={selected}
                onCheckedChange={(checked) => toggle(option.value, checked === true)}
                onSelect={(event) => event.preventDefault()}
              >
                <span className="flex min-w-0 flex-1 items-center gap-2">
                  {option.icon ? <option.icon className="size-4 text-muted-foreground" /> : null}
                  <span className="min-w-0 whitespace-normal text-xs leading-snug">{option.label}</span>
                </span>
                {facets?.get(option.value) ? (
                  <span className="ms-auto font-mono text-xs text-muted-foreground">{facets.get(option.value)}</span>
                ) : null}
              </DropdownMenuCheckboxItem>
            );
          })
        )}
        {selectedValues.size > 0 ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="justify-center" onClick={() => column?.setFilterValue(undefined)}>
              {t("table.clearFilters")}
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
