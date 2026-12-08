import { defaultLocale, hasMessage, type Locale, type MessageKey, type Translator } from "@/lib/i18n";

export const hiddenTableFields = new Set([
  "id",
  "employeeId",
  "orgUnitId",
  "positionId",
  "shiftId",
  "parentId",
  "password",
  "preferredName",
  "birthDate",
  "birthPlace",
  "nationality",
  "ethnicity",
  "nationalId",
  "nationalIdIssuedOn",
  "nationalIdIssuedAt",
  "workEmail",
  "personalEmail",
  "permanentAddress",
  "emergencyContact",
  "managementTitle",
  "jobGradeId",
  "workLocation",
  "employmentType",
  "probationEndDate",
  "officialDate",
  "managerEmployeeId",
  "dottedManagerEmployeeId",
  "lastWorkingDate",
  "terminationReason",
  "salaryType",
  "baseSalaryGross",
  "socialInsuranceSalary",
  "allowanceLunch",
  "allowanceTransport",
  "allowancePhone",
  "allowanceOther",
  "socialInsuranceMode",
  "bankAccountNo",
  "bankName",
  "bankBranch",
  "bankAccount",
  "personalTaxCode",
  "socialInsuranceNumber",
  "hospitalRegCode",
  "timekeeperId",
  "shiftPolicy",
  "annualLeaveQuota",
  "carryOverLeave",
  "isActive",
  "managerName",
  "jobGradeId",
  "headcountQuota",
  "rankOrder",
  "documentType",
  "fileName",
  "title",
]);

/** Hidden in create/edit dialogs (table-only keys stay out; password allowed for system users). */
export const hiddenFormFields = new Set(
  [...hiddenTableFields].filter(
    (key) => key !== "password" && key !== "orgUnitId" && key !== "parentId",
  ),
);

/** Shown in tables/detail but not editable in create/edit dialogs. */
export const readOnlyFormFields = new Set(["orgUnitName", "lastLoginAt"]);

export function labelForField(key: string, t: Translator, locale: Locale = defaultLocale): string {
  const messageKey = `field.${key}`;
  if (hasMessage(messageKey)) return t(messageKey as MessageKey);
  const spaced = key.replace(/([A-Z])/g, " $1").trim();
  if (locale === "vi") return spaced.toLowerCase();
  return spaced.replace(/^./, (s) => s.toUpperCase());
}

type PlaceholderFieldKind = "text" | "number" | "date" | "boolean" | "select";

export function placeholderForField(
  key: string,
  t: Translator,
  kind?: PlaceholderFieldKind,
): string | undefined {
  if (kind === "boolean" || kind === "select" || kind === "date") return undefined;
  if (key === "code") return t("crud.codePlaceholder");
  const messageKey = `placeholder.${key}`;
  if (hasMessage(messageKey)) return t(messageKey as MessageKey);
  return undefined;
}
