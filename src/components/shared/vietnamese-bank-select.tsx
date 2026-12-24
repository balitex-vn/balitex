"use client";

import { useMemo } from "react";
import { BankLogo, BankLogoLabel } from "@/components/shared/bank-logo";
import { FormFieldShell } from "@/components/shared/form-field";
import type { FormFieldLayout } from "@/lib/ui/record-form-fields";
import { SearchableSelect } from "@/components/shared/searchable-select";
import { useI18n } from "@/lib/i18n/use-i18n";
import {
  formatVietnameseBankShortName,
  isKnownVietnameseBankName,
  resolveBankLogoUrl,
  VIETNAMESE_BANK_NAMES,
} from "@/lib/reference/vietnamese-banks";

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
  const canClear = !required && !disabled && trimmed.length > 0;

  const options = useMemo(() => {
    const rows = VIETNAMESE_BANK_NAMES.map((bankName) => ({
      value: bankName,
      label: formatVietnameseBankShortName(bankName),
      searchText: bankName,
    }));
    if (trimmed && !isKnownVietnameseBankName(trimmed)) {
      rows.push({ value: trimmed, label: trimmed, searchText: trimmed });
    }
    return rows;
  }, [trimmed]);

  return (
    <FormFieldShell id={id} label={label} required={required} error={error} layout={layout}>
      <SearchableSelect
        id={id}
        value={value}
        onValueChange={onValueChange}
        options={options}
        placeholder={t("common.select")}
        disabled={disabled}
        invalid={error || invalid ? true : undefined}
        clearable={canClear}
        className="w-full max-w-full"
        renderOption={(option) => <BankOptionLabel bankName={option.value} placement="listbox" />}
        renderTriggerLeading={(option) => {
          const logoUrl = resolveBankLogoUrl(option.value);
          if (!logoUrl) return null;
          return (
            <BankLogo src={logoUrl} alt={formatVietnameseBankShortName(option.value)} />
          );
        }}
      />
    </FormFieldShell>
  );
}