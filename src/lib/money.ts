import { defaultLocale, type Locale } from "@/lib/i18n";
import { formatNumber } from "@/lib/utils";

export const MONEY_FIELD_KEYS = new Set([
  "baseSalaryGross",
  "socialInsuranceSalary",
  "allowanceLunch",
  "allowanceTransport",
  "allowancePhone",
  "allowanceOther",
]);

export function isMoneyFieldKey(key: string) {
  return MONEY_FIELD_KEYS.has(key);
}

export function coerceMoneyAmount(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const num = Number(trimmed.replace(/\s/g, ""));
    return Number.isFinite(num) ? num : null;
  }
  return null;
}

export function formatMoneyAmount(value: unknown, locale: Locale = defaultLocale): string | null {
  const amount = coerceMoneyAmount(value);
  if (amount === null) return null;
  return formatNumber(amount, locale);
}