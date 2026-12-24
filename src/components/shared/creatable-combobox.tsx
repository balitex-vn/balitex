"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import { dialogFieldControlClass } from "@/components/shared/form-field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useDropdownMenu } from "@/hooks/use-dropdown-menu";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

const menuPanelClass =
  "pointer-events-auto isolate z-[200] max-h-[min(18rem,calc(100vh-16px))] overflow-hidden rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-[var(--shadow-elevated)] ring-1 ring-foreground/[0.06]";

const optionClass =
  "relative flex w-full min-h-9 cursor-pointer items-center gap-2 rounded-md py-2 pr-2.5 pl-2.5 text-left text-sm leading-snug text-foreground outline-none select-none transition-[color,background-color,box-shadow] duration-150 hover:bg-muted/70 focus-visible:bg-muted/70";

export function CreatableCombobox({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  invalid,
  className,
}: {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  invalid?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const listId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const committed = value.trim();
  const emptyLabel = placeholder ?? t("common.select");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, query]);

  const showCustom =
    query.trim().length > 0 && !options.some((opt) => opt.toLowerCase() === query.trim().toLowerCase());

  const listItems = useMemo(() => {
    const rows: { key: string; label: string; pickValue: string; custom?: boolean }[] = filtered.map(
      (opt) => ({ key: opt, label: opt, pickValue: opt }),
    );
    if (showCustom) {
      rows.push({
        key: `__custom__:${query.trim()}`,
        label: t("hr.wizard.diplomaUseCustom", { name: query.trim() }),
        pickValue: query.trim(),
        custom: true,
      });
    }
    return rows;
  }, [filtered, query, showCustom, t]);

  const { open, setOpen, close, position, triggerRef, menuRef } = useDropdownMenu({
    positionAnchorRef: anchorRef,
    gap: 8,
    repositionDeps: [listItems.length, query, committed, options.length, isEditing],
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
  }, [query, listItems.length]);

  const openForSearch = useCallback(() => {
    setIsEditing(true);
    setQuery("");
    setOpen(true);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  }, [setOpen]);

  const pick = useCallback(
    (next: string) => {
      onValueChange(next);
      setQuery("");
      setIsEditing(false);
      close();
    },
    [close, onValueChange],
  );

  const inputValue = isEditing ? query : value;

  const onSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.min(index + 1, Math.max(listItems.length - 1, 0)));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }
    if (event.key === "Enter" && listItems[activeIndex]) {
      event.preventDefault();
      pick(listItems[activeIndex].pickValue);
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
            data-slot="combobox-content"
            className={menuPanelClass}
            style={{
              position: "fixed",
              top: `${position.top}px`,
              left: `${position.left}px`,
              width: `${position.width}px`,
            }}
            onMouseDown={(e) => e.preventDefault()}
          >
            <div className="max-h-[min(17rem,calc(100vh-24px))] overflow-y-auto scroll-py-1">
              {listItems.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">{t("common.empty")}</p>
              ) : (
                listItems.map((row, index) => {
                  const selected = row.pickValue.toLowerCase() === committed.toLowerCase();
                  const active = index === activeIndex;
                  return (
                    <button
                      key={row.key}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => pick(row.pickValue)}
                      className={cn(
                        optionClass,
                        selected && "bg-cham-soft font-medium text-cham hover:bg-cham-soft focus-visible:bg-cham-soft",
                        active && !selected && "bg-muted/70",
                        row.custom && "text-muted-foreground",
                      )}
                    >
                      <span
                        className={cn(
                          "line-clamp-2 min-w-0 flex-1 break-words",
                          row.custom && "text-foreground",
                        )}
                      >
                        {row.label}
                      </span>
                      <span className="pointer-events-none flex size-4 shrink-0 items-center justify-center">
                        {selected ? (
                          <span className="flex size-4 items-center justify-center rounded-md bg-cham/15 text-cham ring-1 ring-cham/20">
                            <CheckIcon className="size-3 stroke-[2.25]" aria-hidden />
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
      <div ref={anchorRef} className={cn("relative min-w-0", className)}>
        <InputGroup
          className={cn(
            "h-10 w-full bg-card shadow-soft dark:bg-input/30",
            open && "border-ring bg-card shadow-[var(--shadow-soft)] ring-2 ring-ring/45 dark:bg-card",
          )}
        >
          <InputGroupInput
            ref={inputRef}
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            value={inputValue}
            placeholder={!committed || isEditing ? emptyLabel : undefined}
            className={cn(dialogFieldControlClass, "text-foreground")}
            aria-invalid={invalid || undefined}
            autoComplete="off"
            onChange={(e) => {
              setIsEditing(true);
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={openForSearch}
            onClick={openForSearch}
            onKeyDown={onSearchKeyDown}
          />
          <InputGroupAddon align="inline-end" className="pr-1.5">
            <InputGroupButton
              ref={triggerRef}
              type="button"
              size="icon-xs"
              tabIndex={-1}
              aria-label={t("common.select")}
              className={cn("text-muted-foreground", open && "text-foreground")}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (open) {
                  close();
                } else {
                  openForSearch();
                }
              }}
            >
              <ChevronDownIcon
                className={cn("size-4 transition-transform duration-200 ease-out", open && "rotate-180")}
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