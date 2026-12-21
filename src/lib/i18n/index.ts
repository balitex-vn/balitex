import { en, vi, type MessageKey } from "./messages";

export const locales = ["vi", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "vi";

export type { MessageKey };
export type TranslateVars = Record<string, string | number>;
export type Translator = (key: MessageKey, vars?: TranslateVars) => string;

export function hasMessage(key: string): key is MessageKey {
  return Object.prototype.hasOwnProperty.call(en, key);
}

export function translate(locale: Locale, key: MessageKey, vars?: TranslateVars): string {
  const table = locale === "en" ? en : vi;
  const template = table[key] ?? (locale === "en" ? en[key] : vi[key]) ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    vars[name] === undefined ? `{${name}}` : String(vars[name]),
  );
}

export function intlLocale(locale: Locale): string {
  return locale === "en" ? "en-US" : "vi-VN";
}

export function enumLabel(t: Translator, group: string, value: string) {
  const key = `enum.${group}.${value}`;
  return hasMessage(key) ? t(key) : value;
}

/** Stored audit rows may use a message key (e.g. demo user) or a display name. */
export function personOrMessageLabel(t: Translator, value: string) {
  return hasMessage(value) ? t(value as MessageKey) : value;
}
