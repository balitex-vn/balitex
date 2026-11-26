import { defaultLocale, hasMessage, type Locale, type MessageKey, type Translator } from "@/lib/i18n";

export const hiddenTableFields = new Set([
  "id",
  "employeeId",
  "orgUnitId",
  "positionId",
  "shiftId",
  "parentId",
  "password",
]);

/** Shown in tables/detail but not editable in create/edit dialogs. */
export const readOnlyFormFields = new Set(["orgUnitName", "lastLoginAt"]);

export function labelForField(key: string, t: Translator, locale: Locale = defaultLocale): string {
  const messageKey = `field.${key}`;
  if (hasMessage(messageKey)) return t(messageKey as MessageKey);
  const spaced = key.replace(/([A-Z])/g, " $1").trim();
  if (locale === "vi") return spaced.toLowerCase();
  return spaced.replace(/^./, (s) => s.toUpperCase());
}
