"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { createPortal } from "react-dom";
import { CheckIcon, ChevronDownIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDropdownMenu } from "@/hooks/use-dropdown-menu";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";
import type { RowData } from "@tanstack/react-table";
import type { DataTableColumn, DataTableFilterOption } from "@/components/data-table/types";

/** Shared trigger + menu width so facet filters align in the toolbar (single-line layout). */
export const DATA_TABLE_PANEL_FILTER_WIDTH_CLASS = "w-[9.25rem]";

const menuPanelClass =
  "pointer-events-auto isolate z-[200] max-h-[min(18rem,calc(100vh-16px))] overflow-hidden rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-[var(--shadow-elevated)] ring-1 ring-foreground/[0.06] outline-none";

const optionClass =
  "relative flex w-full min-h-8 cursor-pointer items-center gap-2 rounded-md py-1.5 pr-2 pl-2 text-left text-xs leading-snug text-foreground outline-none select-none transition-[color,background-color,box-shadow] duration-150 hover:bg-muted/70 focus-visible:bg-muted/70";

function readFacetValues(raw: unknown): string[] {
  if (raw == null || raw === "") return [];
  if (Array.isArray(raw)) {
    return raw
      .map((value) => String(value ?? "").trim())
      .filter((value) => value.length > 0);
  }
  const single = String(raw).trim();
  return single ? [single] : [];
}

function summaryLabel(
  selected: string[],
  options: DataTableFilterOption[],
  countLabel: (count: number) => string,
  allLabel: string,
): string {
  if (!selected.length) return allLabel;
  const labels = selected
    .map((value) => options.find((option) => option.value === value)?.label ?? value)
    .filter(Boolean);
  if (labels.length <= 2) return labels.join(", ");
  return countLabel(labels.length);
}

export function DataTablePanelFilter<TData extends RowData, TValue>({
  column,
  title,
  options,
  filterValue: filterValueProp,
  onFilterValueChange,
}: {
  column?: DataTableColumn<TData, TValue>;
  title?: string;
  options: DataTableFilterOption[];
  /** Controlled filter value (preferred — keeps server list query in sync). */
  filterValue?: unknown;
  onFilterValueChange?: (values: string[]) => void;
}) {
  const { t } = useI18n();
  const listId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const committed = readFacetValues(filterValueProp ?? column?.getFilterValue());
  const committedSet = useMemo(() => new Set(committed), [committed]);
  const allLabel = t("table.filterAll");
  const triggerValue = useMemo(
    () => summaryLabel(committed, options, (count) => t("table.filterSelectedCount", { count }), allLabel),
    [allLabel, committed, options, t],
  );

  const { open, setOpen, close, position, triggerRef, menuRef } = useDropdownMenu({
    positionAnchorRef: anchorRef,
    gap: 6,
    repositionDeps: [committed.join(","), options.length],
  });

  useEffect(() => {
    if (!open) {
      setActiveIndex(0);
    } else {
      window.requestAnimationFrame(() => menuRef.current?.focus());
    }
  }, [open, menuRef]);

  const setCommitted = useCallback(
    (next: string[]) => {
      if (onFilterValueChange) {
        onFilterValueChange(next);
        return;
      }
      column?.setFilterValue(next.length ? next : undefined);
    },
    [column, onFilterValueChange],
  );

  const toggle = useCallback(
    (value: string) => {
      const next = new Set(committedSet);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      setCommitted(Array.from(next));
    },
    [committedSet, setCommitted],
  );

  const clear = useCallback(
    (event: MouseEvent) => {
      event.stopPropagation();
      setCommitted([]);
      close();
    },
    [close, setCommitted],
  );

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, Math.max(options.length - 1, 0)));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }
    if (event.key === "Enter" && options[activeIndex]) {
      event.preventDefault();
      toggle(options[activeIndex].value);
      return;
    }
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
    }
  };

  const menu =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            id={listId}
            ref={menuRef}
            role="listbox"
            tabIndex={-1}
            aria-multiselectable
            aria-label={title}
            data-slot="combobox-content"
            className={menuPanelClass}
            style={{
              position: "fixed",
              top: `${position.top}px`,
              left: `${position.left}px`,
              width: `${position.width}px`,
              boxSizing: "border-box",
            }}
            onMouseDown={(e) => e.preventDefault()}
            onKeyDown={onMenuKeyDown}
          >
            <div className="max-h-[min(16rem,calc(100vh-24px))] overflow-y-auto scroll-py-1">
              {options.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">{t("table.noFilterMatch")}</p>
              ) : (
                options.map((option, index) => {
                  const selected = committedSet.has(option.value);
                  const active = index === activeIndex;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => toggle(option.value)}
                      className={cn(
                        optionClass,
                        selected && "bg-cham-soft font-medium text-cham hover:bg-cham-soft focus-visible:bg-cham-soft",
                        active && !selected && "bg-muted/70",
                      )}
                    >
                      <span className="line-clamp-2 min-w-0 flex-1 break-words">{option.label}</span>
                      <span className="pointer-events-none flex size-3.5 shrink-0 items-center justify-center">
                        {selected ? (
                          <span className="flex size-3.5 items-center justify-center rounded-md bg-cham/15 text-cham ring-1 ring-cham/20">
                            <CheckIcon className="size-2.5 stroke-[2.25]" aria-hidden />
                          </span>
                        ) : null}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body,
        )
      : null;

  const hasSelection = committed.length > 0;

  return (
    <>
      <div
        ref={anchorRef}
        data-slot="panel-filter"
        className={cn("shrink-0", DATA_TABLE_PANEL_FILTER_WIDTH_CLASS)}
      >
        <Button
          ref={triggerRef}
          type="button"
          variant="outline"
          size="sm"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={open ? listId : undefined}
          className={cn(
            "h-8 w-full max-w-none gap-1 border-border/80 bg-muted/35 px-2.5 text-xs shadow-none hover:bg-muted/55",
            open && "border-ring/80 bg-background ring-2 ring-ring/35",
            hasSelection && !open && "border-primary/25 bg-primary/[0.04]",
          )}
          onClick={() => (open ? close() : setOpen(true))}
        >
          <span className="flex min-w-0 flex-1 items-center gap-1 whitespace-nowrap">
            {title ? <span className="shrink-0 font-normal text-muted-foreground">{title}:</span> : null}
            <span className="min-w-0 flex-1 truncate font-semibold text-foreground">{triggerValue}</span>
          </span>
          {hasSelection ? (
            <span
              role="button"
              tabIndex={0}
              aria-label={t("table.clearFilters")}
              title={t("table.clearFilters")}
              className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              onClick={clear}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  clear(event as unknown as MouseEvent);
                }
              }}
            >
              <X className="size-3" aria-hidden />
            </span>
          ) : null}
          <ChevronDownIcon
            className={cn("size-3.5 shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-180")}
            aria-hidden
          />
        </Button>
      </div>
      {menu}
    </>
  );
}