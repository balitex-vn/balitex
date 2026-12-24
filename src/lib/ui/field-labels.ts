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
  "jobTitleId",
  "jobGradeRankOrder",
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
  "annualLeaveQuota",
  "carryOverLeave",
  "documentCount",
  "isActive",
  "managerName",
  "headcountQuota",
  "documentType",
  "fileName",
  "title",
]);

/** Hidden in create/edit dialogs (table-only keys stay out; password allowed for system users). */
export const hiddenFormFields = new Set([
  ...[...hiddenTableFields].filter(
    (key) => key !== "password" && key !== "orgUnitId" && key !== "parentId",
  ),
  "createdAt",
  "updatedAt",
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

type CatalogTableContext =
  | "jobGrade"
  | "jobTitle"
  | "contractType"
  | "educationLevel"
  | "shift"
  | "position"
  | "orgUnit";

const catalogColumnLabels: Record<CatalogTableContext, Partial<Record<string, MessageKey>>> = {
  jobGrade: {
    code: "field.jobGradeCode",
    name: "field.jobGradeName",
  },
  jobTitle: {
    name: "field.jobTitleName",
    jobGradeId: "field.jobGradeId",
    jobGradeName: "field.jobGradeName",
  },
  contractType: {
    code: "field.contractTypeCode",
    name: "field.contractTypeName",
    category: "field.contractCategory",
  },
  educationLevel: {
    code: "field.educationLevelCode",
    name: "field.educationLevelName",
  },
  shift: {
    code: "field.shiftCode",
    name: "field.shiftCatalogName",
  },
  position: {
    code: "field.positionCode",
    name: "field.positionRecordName",
  },
  orgUnit: {
    code: "field.orgUnitCode",
    name: "field.orgUnitName",
  },
};

function catalogTableContext(keys: ReadonlySet<string>): CatalogTableContext | null {
  if (
    keys.has("code") &&
    keys.has("name") &&
    keys.has("description") &&
    keys.has("rankOrder") &&
    keys.has("status") &&
    !keys.has("jobGradeId") &&
    !keys.has("type") &&
    !keys.has("parentId")
  ) {
    return "jobGrade";
  }
  if (
    keys.has("jobGradeId") &&
    keys.has("name") &&
    keys.has("status") &&
    !keys.has("code") &&
    !keys.has("department")
  ) {
    return "jobTitle";
  }
  if (
    keys.has("category") &&
    keys.has("code") &&
    keys.has("name") &&
    keys.has("status") &&
    !keys.has("parentId") &&
    !keys.has("segment") &&
    !keys.has("rankOrder")
  ) {
    return "contractType";
  }
  if (
    keys.has("code") &&
    keys.has("name") &&
    keys.has("rankOrder") &&
    keys.has("status") &&
    !keys.has("description") &&
    !keys.has("jobGradeId") &&
    !keys.has("type")
  ) {
    return "educationLevel";
  }
  if (keys.has("startTime") && keys.has("endTime") && keys.has("code") && keys.has("name") && keys.has("status")) {
    return "shift";
  }
  if (
    keys.has("department") &&
    keys.has("status") &&
    keys.has("code") &&
    !keys.has("hireDate") &&
    !keys.has("position")
  ) {
    return "position";
  }
  if (keys.has("parentId") && keys.has("type") && keys.has("code") && keys.has("name") && !keys.has("hireDate")) {
    return "orgUnit";
  }
  return null;
}

/** Entity-specific column titles for catalog master-data tables and matching forms. */
export function catalogFieldLabelKey(
  fieldKey: string,
  keys: ReadonlySet<string>,
): MessageKey | undefined {
  const ctx = catalogTableContext(keys);
  if (!ctx) return undefined;
  const messageKey = catalogColumnLabels[ctx][fieldKey];
  return messageKey && hasMessage(messageKey) ? messageKey : undefined;
}

function isPositionTableRow(sample: Record<string, unknown>) {
  return catalogTableContext(new Set(Object.keys(sample))) === "position";
}

function isJobTitleTableRow(sample: Record<string, unknown>) {
  return catalogTableContext(new Set(Object.keys(sample))) === "jobTitle";
}

/** List/detail column titles (mirrors form labels such as position `active` → status). */
export function columnLabelForField(
  key: string,
  sampleRow: Record<string, unknown> | undefined,
  t: Translator,
  locale: Locale = defaultLocale,
): string {
  if (sampleRow) {
    const keys = new Set(Object.keys(sampleRow));
    if (key === "active" && catalogTableContext(keys)) {
      return t("field.status");
    }
    if (key === "status" && (isPositionTableRow(sampleRow) || isJobTitleTableRow(sampleRow))) {
      return t("field.status");
    }
    const catalogKey = catalogFieldLabelKey(key, keys);
    if (catalogKey) return t(catalogKey);
  }
  return labelForField(key, t, locale);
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