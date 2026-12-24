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
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useDropdownMenu } from "@/hooks/use-dropdown-menu";
import { useI18n } from "@/lib/i18n/use-i18n";
import { foldVi } from "@/lib/ui/fold-vi";
import { maxTextWidth, measureTextFonts, measureTextWidth } from "@/lib/ui/measure-text-width";
import { cn } from "@/lib/utils";
import type { RowData } from "@tanstack/react-table";
import type { DataTableColumn, DataTableFilterOption } from "@/components/data-table/types";

/** Minimum toolbar facet width (matches legacy fixed control). */
export const DATA_TABLE_PANEL_FILTER_MIN_WIDTH_PX = 148;
export const DATA_TABLE_PANEL_FILTER_MAX_WIDTH_PX = 288;
/** @deprecated Use inline width from {@link panelFilterAnchorWidthPx}; kept for docs/previews. */
export const DATA_TABLE_PANEL_FILTER_WIDTH_CLASS = "min-w-[9.25rem]";

const PANEL_FILTER_INPUT_PADDING_PX = 14;
const PANEL_FILTER_CHROME_PX = 50;

function panelFilterAnchorWidthPx({
  title,
  allLabel,
  committedSummary,
  optionLabels,
  hasSelection,
}: {
  title?: string;
  allLabel: string;
  committedSummary: string;
  optionLabels: string[];
  hasSelection: boolean;
}) {
  const titlePx = title
    ? measureTextWidth(`${title}:`, measureTextFonts.regular) + 10
    : 0;
  const summaryPx = hasSelection
    ? measureTextWidth(committedSummary, measureTextFonts.semibold)
    : 0;
  const placeholderPx = measureTextWidth(allLabel, measureTextFonts.regular);
  const optionsPx = maxTextWidth(optionLabels, measureTextFonts.regular);
  const contentPx = Math.max(summaryPx || placeholderPx, optionsPx, placeholderPx);
  const total = titlePx + contentPx + PANEL_FILTER_INPUT_PADDING_PX + PANEL_FILTER_CHROME_PX;
  return Math.min(
    DATA_TABLE_PANEL_FILTER_MAX_WIDTH_PX,
    Math.max(DATA_TABLE_PANEL_FILTER_MIN_WIDTH_PX, Math.ceil(total)),
  );
}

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
): string {
  if (!selected.length) return "";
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
  searchable = true,
}: {
  column?: DataTableColumn<TData, TValue>;
  title?: string;
  options: DataTableFilterOption[];
  /** Controlled filter value (preferred — keeps server list query in sync). */
  filterValue?: unknown;
  onFilterValueChange?: (values: string[]) => void;
  searchable?: boolean;
}) {
  const { t } = useI18n();
  const listId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const committed = readFacetValues(filterValueProp ?? column?.getFilterValue());
  const committedSet = useMemo(() => new Set(committed), [committed]);
  const allLabel = t("table.filterAll");
  const committedSummary = useMemo(
    () => summaryLabel(committed, options, (count) => t("table.filterSelectedCount", { count })),
    [committed, options, t],
  );
  const optionLabels = useMemo(() => options.map((option) => option.label), [options]);
  const anchorWidthPx = useMemo(
    () =>
      panelFilterAnchorWidthPx({
        title,
        allLabel,
        committedSummary,
        optionLabels,
        hasSelection: committed.length > 0,
      }),
    [allLabel, committed.length, committedSummary, optionLabels, title],
  );

  const filtered = useMemo(() => {
    if (!searchable) return options;
    const needle = foldVi(query.trim());
    if (!needle) return options;
    return options.filter((option) => foldVi(option.label).includes(needle));
  }, [options, query, searchable]);

  const { open, setOpen, close, position, triggerRef, menuRef } = useDropdownMenu({
    positionAnchorRef: anchorRef,
    gap: 6,
    repositionDeps: [filtered.length, query, committed.join(","), options.length, isEditing, anchorWidthPx],
  });

  useEffect(() => {
    if (!open) {
      setQuery("");
      setIsEditing(false);
      setActiveIndex(0);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, filtered.length]);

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

  const openMenu = useCallback(() => {
    if (searchable) {
      setIsEditing(true);
      setQuery("");
    }
    setOpen(true);
    if (searchable) window.requestAnimationFrame(() => inputRef.current?.focus());
  }, [searchable, setOpen]);

  const toggle = useCallback(
    (value: string) => {
      const next = new Set(committedSet);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      setCommitted(Array.from(next));
      setQuery("");
      inputRef.current?.focus();
    },
    [committedSet, setCommitted],
  );

  const clear = useCallback(
    (event?: MouseEvent) => {
      event?.stopPropagation();
      setCommitted([]);
      setQuery("");
      setIsEditing(false);
      close();
      inputRef.current?.blur();
    },
    [close, setCommitted],
  );

  const showClear =
    committed.length > 0 || (searchable && isEditing && query.trim().length > 0);
  const inputValue = searchable && isEditing ? query : committedSummary;
  const placeholder = allLabel;
  const hasSelection = committed.length > 0;

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.min(index + 1, Math.max(filtered.length - 1, 0)));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }
    if (event.key === "Enter" && filtered[activeIndex]) {
      event.preventDefault();
      toggle(filtered[activeIndex].value);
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
              width: `${Math.max(position.width, anchorWidthPx)}px`,
              boxSizing: "border-box",
            }}
            onMouseDown={(e) => e.preventDefault()}
          >
            <div className="max-h-[min(16rem,calc(100vh-24px))] overflow-y-auto scroll-py-1">
              {filtered.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">{t("table.noFilterMatch")}</p>
              ) : (
                filtered.map((option, index) => {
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

  return (
    <>
      <div
        ref={anchorRef}
        data-slot="panel-filter"
        className={cn("shrink-0", DATA_TABLE_PANEL_FILTER_WIDTH_CLASS)}
        style={{ width: anchorWidthPx }}
      >
        <InputGroup
          className={cn(
            "h-8 w-full border-border/80 bg-muted/35 shadow-none hover:bg-muted/55",
            open && "border-ring/80 bg-background ring-2 ring-ring/35",
            hasSelection && !open && "border-primary/25 bg-primary/[0.04]",
          )}
        >
          {title ? (
            <span className="pointer-events-none shrink-0 pl-2.5 text-xs font-normal text-muted-foreground">
              {title}:
            </span>
          ) : null}
          <InputGroupInput
            ref={inputRef}
            role="combobox"
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-autocomplete={searchable ? "list" : "none"}
            aria-label={title}
            readOnly={!searchable || undefined}
            value={searchable ? inputValue : inputValue || placeholder}
            placeholder={searchable ? placeholder : undefined}
            className={cn(
              "h-8 min-w-0 flex-1 border-0 bg-transparent px-1.5 text-xs shadow-none ring-0 focus-visible:ring-0",
              !searchable && "cursor-pointer caret-transparent select-none",
              !(isEditing) && hasSelection && "font-semibold text-foreground",
              !(isEditing) && !hasSelection && "font-normal text-muted-foreground",
            )}
            autoComplete="off"
            onChange={(e) => {
              if (!searchable) return;
              setIsEditing(true);
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={openMenu}
            onClick={openMenu}
            onKeyDown={onSearchKeyDown}
          />
          <InputGroupAddon align="inline-end" className="gap-0 pr-1">
            {showClear ? (
              <InputGroupButton
                type="button"
                size="icon-xs"
                tabIndex={-1}
                aria-label={t("table.clearFilters")}
                title={t("table.clearFilters")}
                className="text-muted-foreground hover:text-foreground"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => clear()}
              >
                <X className="size-3" aria-hidden />
              </InputGroupButton>
            ) : null}
            <InputGroupButton
              ref={triggerRef}
              type="button"
              size="icon-xs"
              tabIndex={-1}
              aria-label={t("common.select")}
              className={cn("text-muted-foreground", open && "text-foreground")}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (open) close();
                else openMenu();
              }}
            >
              <ChevronDownIcon
                className={cn("size-3.5 transition-transform duration-200", open && "rotate-180")}
                aria-hidden
              />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </div>
      {menu}
    </>
  );
}