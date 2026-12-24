"use client";

import type { KeyboardEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, ChevronDownIcon, X } from "lucide-react";
import { dialogFieldControlClass } from "@/components/shared/form-field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useDropdownMenu } from "@/hooks/use-dropdown-menu";
import { useI18n } from "@/lib/i18n/use-i18n";
import { foldVi } from "@/lib/ui/fold-vi";
import { cn } from "@/lib/utils";

export type SearchableSelectOption = { label: string; value: string; searchText?: string };

const menuPanelClass =
  "pointer-events-auto isolate z-[200] max-h-[min(18rem,calc(100vh-16px))] overflow-hidden rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-[var(--shadow-elevated)] ring-1 ring-foreground/[0.06] outline-none";

const optionClass =
  "relative flex w-full min-h-9 cursor-pointer items-center gap-2 rounded-md py-2 pr-2.5 pl-2.5 text-left text-sm leading-snug text-foreground outline-none select-none transition-[color,background-color,box-shadow] duration-150 hover:bg-muted/70 focus-visible:bg-muted/70";

function stopTriggerActivation(event: MouseEvent | PointerEvent) {
  event.preventDefault();
  event.stopPropagation();
}

function optionMatchesQuery(option: SearchableSelectOption, needle: string) {
  if (!needle) return true;
  const texts = [option.label, option.searchText].filter((part): part is string => Boolean(part));
  return texts.some((text) => foldVi(text).includes(needle));
}

/** Single-select combobox: type in the trigger input to filter options. */
export function SearchableSelect({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  disabled,
  invalid,
  clearable = false,
  className,
  inputClassName,
  size = "default",
  searchable = true,
  "aria-label": ariaLabel,
  renderOption,
  renderTriggerLeading,
}: {
  id?: string;
  value: string;
  onValueChange: (value: string) => void;
  options: SearchableSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  clearable?: boolean;
  className?: string;
  inputClassName?: string;
  size?: "default" | "sm";
  /** Fixed enum lists: open menu without typing in the trigger. */
  searchable?: boolean;
  "aria-label"?: string;
  renderOption?: (option: SearchableSelectOption) => ReactNode;
  /** Leading adornment beside the trigger text (e.g. bank logo); stays visible while searching. */
  renderTriggerLeading?: (option: SearchableSelectOption) => ReactNode;
}) {
  const { t } = useI18n();
  const listId = useId();
  const anchorRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const committed = value.trim();
  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? (committed ? { value, label: value } : undefined),
    [committed, options, value],
  );
  const emptyLabel = placeholder ?? t("common.select");

  const filtered = useMemo(() => {
    if (!searchable) return options;
    const needle = foldVi(query.trim());
    if (!needle) return options;
    return options.filter((option) => optionMatchesQuery(option, needle));
  }, [options, query, searchable]);

  const { open, setOpen, close, position, triggerRef, menuRef } = useDropdownMenu({
    positionAnchorRef: anchorRef,
    gap: size === "sm" ? 6 : 8,
    repositionDeps: [filtered.length, query, committed, options.length, isEditing],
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

  const openMenu = useCallback(() => {
    if (disabled) return;
    if (searchable) {
      setIsEditing(true);
      setQuery("");
    }
    setOpen(true);
    if (searchable) window.requestAnimationFrame(() => inputRef.current?.focus());
  }, [disabled, searchable, setOpen]);

  const pick = useCallback(
    (next: string) => {
      onValueChange(next);
      setQuery("");
      setIsEditing(false);
      close();
    },
    [close, onValueChange],
  );

  const canClear = clearable && !disabled && committed.length > 0;

  const displayText = searchable && isEditing ? query : selectedOption?.label ?? "";

  const showTriggerLeading =
    Boolean(renderTriggerLeading) &&
    searchable &&
    committed.length > 0 &&
    selectedOption != null;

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
      pick(filtered[activeIndex].value);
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
            aria-label={ariaLabel ?? placeholder}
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
          >
            <div className="max-h-[min(17rem,calc(100vh-24px))] overflow-y-auto scroll-py-1">
              {filtered.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">{t("table.noFilterMatch")}</p>
              ) : (
                filtered.map((option, index) => {
                  const selected = option.value === value;
                  const active = index === activeIndex;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => pick(option.value)}
                      className={cn(
                        optionClass,
                        size === "sm" && "min-h-8 py-1.5 pl-2 pr-2 text-xs",
                        selected && "bg-cham-soft font-medium text-cham hover:bg-cham-soft focus-visible:bg-cham-soft",
                        active && !selected && "bg-muted/70",
                      )}
                    >
                      <span className="line-clamp-2 min-w-0 flex-1 break-words text-left">
                        {renderOption ? renderOption(option) : option.label}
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

  const sm = size === "sm";

  const enumTriggerClass =
    "cursor-pointer caret-transparent select-none read-only:pointer-events-auto read-only:cursor-pointer";

  const triggerTextClass = cn(
    sm ? "h-8 px-2 text-xs" : cn(dialogFieldControlClass, "h-full min-h-0 py-0 text-foreground"),
    !searchable && enumTriggerClass,
    inputClassName,
  );

  return (
    <>
      <div ref={anchorRef} className={cn("relative w-full min-w-0", className)}>
        <InputGroup
          className={cn(
            "w-full bg-card shadow-soft dark:bg-input/30",
            sm ? "h-8" : "h-10",
            open && "border-ring bg-card shadow-[var(--shadow-soft)] ring-2 ring-ring/45 dark:bg-card",
            committed && !open && !invalid && "border-input",
            invalid && "border-destructive ring-2 ring-destructive/20",
          )}
        >
          {showTriggerLeading ? (
            <InputGroupAddon align="inline-start" className={cn("shrink-0 py-0", sm ? "pl-1.5 pr-0" : "pl-2 pr-0")}>
              {renderTriggerLeading!(selectedOption!)}
            </InputGroupAddon>
          ) : null}
          <InputGroupInput
            ref={inputRef}
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete={searchable ? "list" : "none"}
            aria-label={ariaLabel}
            disabled={disabled}
            readOnly={!searchable || undefined}
            value={searchable ? displayText : displayText || emptyLabel}
            placeholder={searchable && (!committed || isEditing) ? emptyLabel : undefined}
            className={cn(
              triggerTextClass,
              sm && "placeholder:text-xs",
              !searchable && !displayText && "font-normal text-muted-foreground",
            )}
            aria-invalid={invalid || undefined}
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
          <InputGroupAddon align="inline-end" className={cn("gap-0", sm ? "pr-1" : "pr-1.5")}>
            {canClear ? (
              <InputGroupButton
                type="button"
                size="icon-xs"
                tabIndex={-1}
                aria-label={t("common.clear")}
                title={t("common.clear")}
                className="text-muted-foreground hover:text-foreground"
                onPointerDown={stopTriggerActivation}
                onMouseDown={stopTriggerActivation}
                onClick={(event) => {
                  stopTriggerActivation(event);
                  onValueChange("");
                  setQuery("");
                  setIsEditing(false);
                  close();
                }}
              >
                <X className={cn(sm ? "size-3" : "size-3.5")} aria-hidden />
              </InputGroupButton>
            ) : null}
            <InputGroupButton
              ref={triggerRef}
              type="button"
              size="icon-xs"
              tabIndex={-1}
              disabled={disabled}
              aria-label={t("common.select")}
              className={cn("text-muted-foreground", open && "text-foreground")}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                if (open) close();
                else openMenu();
              }}
            >
              <ChevronDownIcon
                className={cn(
                  sm ? "size-3.5" : "size-4",
                  "transition-transform duration-200 ease-out",
                  open && "rotate-180",
                )}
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