import { hasMessage, type MessageKey, type Translator } from "@/lib/i18n";

export const hiddenTableFields = new Set([
  "id",
  "employeeId",
  "orgUnitId",
  "positionId",
  "shiftId",
  "parentId",
]);

export function labelForField(key: string, t: Translator): string {
  const messageKey = `field.${key}`;
  if (hasMessage(messageKey)) return t(messageKey as MessageKey);
  return key.replace(/([A-Z])/g, " $1").replace(/^./, (s) => s.toUpperCase());
}
