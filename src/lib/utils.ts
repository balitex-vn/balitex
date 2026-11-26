import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { defaultLocale, intlLocale, type Locale } from "@/lib/i18n";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

function parseDate(input: string | Date): Date | null {
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : input;
  const trimmed = input.trim();
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnly) return new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]));
  const dateTime = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/.exec(trimmed);
  if (dateTime && !trimmed.includes("T")) {
    return new Date(
      Number(dateTime[1]),
      Number(dateTime[2]) - 1,
      Number(dateTime[3]),
      Number(dateTime[4]),
      Number(dateTime[5]),
      Number(dateTime[6] ?? 0),
    );
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

/** Display dates as dd/MM/yyyy. */
export function formatDate(date: string | Date) {
  const parsed = parseDate(date);
  if (!parsed) return typeof date === "string" ? date : "";
  return `${pad(parsed.getDate())}/${pad(parsed.getMonth() + 1)}/${parsed.getFullYear()}`;
}

/** Display timestamps as dd/MM/yyyy HH:mm. */
export function formatDateTime(date: string | Date) {
  const parsed = parseDate(date);
  if (!parsed) return typeof date === "string" ? date : "";
  return `${formatDate(parsed)} ${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
}

export function isDateOnlyString(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function isDateTimeString(value: string) {
  return /^\d{4}-\d{2}-\d{2}T/.test(value) || /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(value);
}

export function formatNumber(n: number, locale: Locale = defaultLocale) {
  return new Intl.NumberFormat(intlLocale(locale)).format(n);
}

export function getPageNumbers(currentPage: number, totalPages: number): Array<number | "..."> {
  const pages = Math.max(totalPages, 1);
  const current = Math.min(Math.max(currentPage, 1), pages);
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index + 1);

  const start = Math.max(2, current - 1);
  const end = Math.min(pages - 1, current + 1);
  const numbers: Array<number | "..."> = [1];
  if (start > 2) numbers.push("...");
  for (let page = start; page <= end; page += 1) numbers.push(page);
  if (end < pages - 1) numbers.push("...");
  numbers.push(pages);
  return numbers;
}
