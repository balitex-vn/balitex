import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("vi-VN");
}

export function formatNumber(n: number) {
  return new Intl.NumberFormat("vi-VN").format(n);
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