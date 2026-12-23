"use client";

import type { MouseEvent, PointerEvent } from "react";
import { useMemo } from "react";
import { X } from "lucide-react";
import { BankLogoLabel } from "@/components/shared/bank-logo";
import { FormFieldShell } from "@/components/shared/form-field";
import type { FormFieldLayout } from "@/lib/ui/record-form-fields";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n/use-i18n";
import {
  formatVietnameseBankShortName,
  isKnownVietnameseBankName,
  resolveBankLogoUrl,
  VIETNAMESE_BANK_NAMES,
} from "@/lib/reference/vietnamese-banks";

function stopTriggerActivation(event: MouseEvent | PointerEvent) {
  event.preventDefault();
  event.stopPropagation();
}

function BankOptionLabel({
  bankName,
  placement,
}: {
  bankName: string;
  placement: "trigger" | "listbox";
}) {
  return (
    <BankLogoLabel
      logoUrl={resolveBankLogoUrl(bankName)}
      label={bankName}
      displayLabel={placement === "trigger" ? formatVietnameseBankShortName(bankName) : undefined}
      labelClassName={
        placement === "listbox"
          ? "whitespace-normal line-clamp-2 leading-snug break-words text-left"
          : "truncate"
      }
    />
  );
}

export function VietnameseBankSelect({
  id,
  label,
  value,
  onValueChange,
  layout,
  error,
  invalid,
  required,
  disabled,
}: {
  id: string;
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  layout?: FormFieldLayout;
  error?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
}) {
  const { t } = useI18n();
  const trimmed = value.trim();
  const selected = trimmed.length > 0;
  const canClear = !required && !disabled && selected;

  const options = useMemo(() => {
    const rows = VIETNAMESE_BANK_NAMES.map((bankName) => ({
      value: bankName,
      label: formatVietnameseBankShortName(bankName),
    }));
    if (trimmed && !isKnownVietnameseBankName(trimmed)) {
      rows.push({ value: trimmed, label: trimmed });
    }
    return rows;
  }, [trimmed]);

  return (
    <FormFieldShell id={id} label={label} required={required} error={error} layout={layout}>
      <Select
        value={selected ? value : null}
        items={options}
        disabled={disabled}
        onValueChange={(v) => onValueChange(v ?? "")}
      >
        <SelectTrigger
          id={id}
          className="w-full max-w-full"
          aria-invalid={error || invalid ? true : undefined}
          disabled={disabled}
        >
          {selected ? (
            <span className="min-w-0 flex-1 overflow-hidden">
              <BankOptionLabel bankName={trimmed} placement="trigger" />
            </span>
          ) : (
            <SelectValue placeholder={t("common.select")} />
          )}
          {canClear ? (
            <button
              type="button"
              tabIndex={-1}
              aria-label={t("common.clear")}
              title={t("common.clear")}
              className="pointer-events-auto flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45"
              onPointerDown={stopTriggerActivation}
              onMouseDown={stopTriggerActivation}
              onClick={(event) => {
                stopTriggerActivation(event);
                onValueChange("");
              }}
            >
              <X className="pointer-events-none size-3.5" />
            </button>
          ) : null}
        </SelectTrigger>
        <SelectContent className="w-(--anchor-width) max-w-(--anchor-width)">
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value} className="items-start py-2">
              <BankOptionLabel bankName={opt.value} placement="listbox" />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormFieldShell>
  );
}