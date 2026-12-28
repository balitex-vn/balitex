import type { MessageKey } from "@/lib/i18n";
import { catalogFieldLabelKey, hiddenFormFields, readOnlyFormFields } from "@/lib/ui/field-labels";
import { roles } from "@/lib/auth/permissions";

const skipFormFields = new Set([...hiddenFormFields, ...readOnlyFormFields]);

export type FormFieldKind = "text" | "number" | "boolean" | "date" | "select";

export type FormOption = { value: string; labelKey: MessageKey };

export type FormFieldLayout =
  | "third"
  | "thirdLead"
  | "half"
  | "wide"
  | "full"
  | "multiline"
  | "multilineWide";

export type FormFieldSection = "profile" | "location" | "work" | "schedule" | "meta";

export type FormFieldDef = {
  key: string;
  kind: FormFieldKind;
  options?: FormOption[];
  required?: boolean;
  layout: FormFieldLayout;
  /** Overrides default `field.{key}` label when a form uses different copy (e.g. position `active` → status). */
  labelKey?: MessageKey;
  /** Overrides default `placeholder.{key}` when the same field means different things across forms. */
  placeholderKey?: MessageKey;
  /** Immutable in this form mode (e.g. system username on edit). */
  readOnly?: boolean;
};

function isPositionForm(formKeys?: ReadonlySet<string>) {
  return Boolean(
    formKeys?.has("department") &&
      formKeys?.has("status") &&
      formKeys?.has("code") &&
      !formKeys?.has("hireDate") &&
      !formKeys?.has("position"),
  );
}

function isOrgUnitForm(formKeys?: ReadonlySet<string>) {
  // `segment` is absent on the company root sample (often rows[0]), so do not require it.
  return Boolean(formKeys?.has("parentId") && formKeys?.has("type"));
}

function isJobGradeForm(formKeys?: ReadonlySet<string>) {
  return Boolean(
    formKeys?.has("code") &&
      formKeys?.has("name") &&
      formKeys?.has("description") &&
      formKeys?.has("status") &&
      !formKeys?.has("startTime") &&
      !formKeys?.has("parentId") &&
      !formKeys?.has("department") &&
      !formKeys?.has("jobGradeId") &&
      !formKeys?.has("type") &&
      !formKeys?.has("username"),
  );
}

/** Catalog job titles: name + parent grade + optional description (no code/department). */
function isJobTitleForm(formKeys?: ReadonlySet<string>) {
  return Boolean(
    formKeys?.has("jobGradeId") &&
      formKeys?.has("name") &&
      formKeys?.has("description") &&
      formKeys?.has("status") &&
      !formKeys?.has("code") &&
      !formKeys?.has("department") &&
      !formKeys?.has("parentId") &&
      !formKeys?.has("startTime"),
  );
}

function isShiftForm(formKeys?: ReadonlySet<string>) {
  return Boolean(
    formKeys?.has("startTime") &&
      formKeys?.has("endTime") &&
      formKeys?.has("status") &&
      !formKeys?.has("punchedAt"),
  );
}

/** Catalog education levels: code + name + rank order + status (no description). */
function isEducationLevelForm(formKeys?: ReadonlySet<string>) {
  return Boolean(
    formKeys?.has("code") &&
      formKeys?.has("name") &&
      formKeys?.has("rankOrder") &&
      formKeys?.has("status") &&
      !formKeys?.has("description") &&
      !formKeys?.has("jobGradeId") &&
      !formKeys?.has("type"),
  );
}

/** Catalog labor contract kinds (read-only list): code + name + category + status. */
function isContractTypeForm(formKeys?: ReadonlySet<string>) {
  return Boolean(
    formKeys?.has("category") &&
      formKeys?.has("code") &&
      formKeys?.has("name") &&
      formKeys?.has("status") &&
      !formKeys?.has("parentId") &&
      !formKeys?.has("parentName") &&
      !formKeys?.has("segment") &&
      !formKeys?.has("hireDate") &&
      !formKeys?.has("startTime"),
  );
}

function namePlaceholderKey(formKeys: ReadonlySet<string>): MessageKey | undefined {
  if (isOrgUnitForm(formKeys)) return "placeholder.orgUnitName";
  if (isPositionForm(formKeys)) return "placeholder.positionName";
  if (isJobTitleForm(formKeys)) return "placeholder.jobTitleName";
  if (isJobGradeForm(formKeys)) return "placeholder.jobGradeName";
  if (isEducationLevelForm(formKeys)) return "placeholder.educationLevelName";
  if (isShiftForm(formKeys)) return "placeholder.shiftName";
  return undefined;
}

function placeholderKeyForField(key: string, formKeys: ReadonlySet<string>): MessageKey | undefined {
  if (key === "name") return namePlaceholderKey(formKeys);
  if (key === "jobGradeId" && (isJobTitleForm(formKeys) || isPositionForm(formKeys))) {
    return "placeholder.jobGradeId";
  }
  if (
    key === "rankOrder" &&
    (isJobGradeForm(formKeys) ||
      (formKeys.has("code") && formKeys.has("rankOrder") && !formKeys.has("jobGradeId")))
  ) {
    return "placeholder.rankOrder";
  }
  if (key === "description" && (isJobGradeForm(formKeys) || isJobTitleForm(formKeys))) {
    return "placeholder.description";
  }
  if (key === "headcountQuota" && isPositionForm(formKeys)) return "placeholder.headcountQuota";
  if (key === "password" && isSystemUserForm(formKeys)) return "placeholder.password";
  return undefined;
}

const fieldLayoutByKey: Record<string, FormFieldLayout> = {
  code: "third",
  username: "half",
  email: "full",
  name: "wide",
  address: "wide",
  note: "multiline",
  description: "multilineWide",
  department: "half",
  position: "half",
  phone: "third",
  gender: "third",
  hireDate: "third",
  status: "third",
  role: "half",
  password: "half",
  parentName: "half",
  reason: "half",
  type: "third",
  grade: "half",
  segment: "half",
  sortOrder: "half",
  parentId: "wide",
  orgUnitId: "wide",
  startTime: "half",
  endTime: "half",
  punchedAt: "third",
  direction: "third",
  source: "third",
  shiftName: "half",
  fromDate: "third",
  toDate: "third",
  days: "third",
  accountStatus: "half",
  createdAt: "third",
};

const fieldSectionByKey: Record<string, FormFieldSection> = {
  code: "profile",
  username: "profile",
  email: "profile",
  role: "profile",
  accountStatus: "profile",
  password: "profile",
  name: "profile",
  employeeName: "profile",
  gender: "profile",
  phone: "profile",
  address: "location",
  hireDate: "work",
  department: "work",
  orgUnitId: "work",
  position: "work",
  status: "work",
  parentName: "profile",
  parentId: "profile",
  segment: "profile",
  sortOrder: "meta",
  grade: "profile",
  jobGradeId: "work",
  rankOrder: "meta",
  type: "profile",
  reason: "work",
  recommendation: "work",
  startTime: "profile",
  endTime: "profile",
  date: "schedule",
  fromDate: "schedule",
  toDate: "schedule",
  days: "schedule",
  punchedAt: "schedule",
  direction: "schedule",
  source: "schedule",
  shiftName: "schedule",
  createdAt: "meta",
  note: "meta",
  description: "profile",
  paid: "meta",
};

function isSystemUserForm(formKeys?: ReadonlySet<string>) {
  return Boolean(formKeys?.has("username") && formKeys?.has("email") && !formKeys?.has("code"));
}

export function layoutForFieldKey(
  key: string,
  kind?: FormFieldKind,
  formKeys?: ReadonlySet<string>,
): FormFieldLayout {
  if (isSystemUserForm(formKeys) && (key === "email" || key === "employeeName")) {
    return "half";
  }
  if (key === "employeeName") {
    return formKeys?.has("code") ? "wide" : "full";
  }
  if (key === "name" && !formKeys?.has("code")) {
    return "half";
  }
  if (key === "status" && formKeys?.has("hireDate") && formKeys?.has("code")) {
    return "thirdLead";
  }
  if (
    formKeys?.has("parentName") &&
    formKeys?.has("type") &&
    formKeys?.has("status") &&
    (key === "parentName" || key === "type")
  ) {
    return "half";
  }
  if (
    formKeys?.has("parentId") &&
    formKeys?.has("type") &&
    formKeys?.has("segment") &&
    (key === "parentId" || key === "type" || key === "segment")
  ) {
    return key === "parentId" ? "wide" : "half";
  }
  if (formKeys?.has("parentName") && formKeys?.has("type") && formKeys?.has("status") && key === "status") {
    return "third";
  }
  if (
    formKeys?.has("startTime") &&
    formKeys?.has("endTime") &&
    formKeys?.has("status") &&
    !formKeys?.has("punchedAt") &&
    (key === "startTime" || key === "endTime")
  ) {
    return "half";
  }
  if (
    formKeys?.has("startTime") &&
    formKeys?.has("endTime") &&
    formKeys?.has("status") &&
    !formKeys?.has("punchedAt") &&
    key === "status"
  ) {
    return "third";
  }
  if (
    formKeys?.has("department") &&
    formKeys?.has("status") &&
    formKeys?.has("code") &&
    !formKeys?.has("hireDate") &&
    !formKeys?.has("position") &&
    (key === "department" || (formKeys.has("grade") && key === "grade"))
  ) {
    return "half";
  }
  if (isPositionForm(formKeys) && key === "status") {
    return "thirdLead";
  }
  if (isJobGradeForm(formKeys)) {
    if (key === "code") return "third";
    if (key === "name") return "wide";
    if (key === "rankOrder" || key === "status") return "half";
    if (key === "description") return "multiline";
  }
  if (isJobTitleForm(formKeys) && (key === "name" || key === "jobGradeId" || key === "status")) {
    if (key === "name") return "wide";
    if (key === "jobGradeId") return "wide";
    return "third";
  }
  if (
    isContractTypeForm(formKeys) &&
    (key === "code" || key === "name" || key === "category" || key === "status")
  ) {
    return "half";
  }
  if (key === "type" && formKeys?.has("parentName")) {
    return "half";
  }
  if (
    isSystemUserForm(formKeys) &&
    formKeys?.has("role") &&
    formKeys?.has("accountStatus") &&
    formKeys?.has("password") &&
    (key === "role" || key === "password")
  ) {
    return "half";
  }
  if (
    isSystemUserForm(formKeys) &&
    formKeys?.has("role") &&
    formKeys?.has("accountStatus") &&
    formKeys?.has("password") &&
    key === "accountStatus"
  ) {
    return "thirdLead";
  }
  if (fieldLayoutByKey[key]) return fieldLayoutByKey[key];
  if (key === "note") return "multiline";
  if (kind === "select") return "third";
  if (dateKeys.has(key) || numberKeys.has(key)) return "third";
  return "half";
}

export function sectionForFieldKey(key: string, formKeys?: ReadonlySet<string>): FormFieldSection {
  if (key === "status" && formKeys && !formKeys.has("hireDate")) {
    return "meta";
  }
  return fieldSectionByKey[key] ?? "meta";
}

const formSectionOrder: FormFieldSection[] = ["profile", "location", "work", "schedule", "meta"];

const sectionFieldOrder: string[] = [
  "code",
  "username",
  "name",
  "email",
  "employeeName",
  "gender",
  "phone",
  "address",
  "department",
  "position",
  "parentName",
  "parentId",
  "type",
  "segment",
  "sortOrder",
  "grade",
  "jobGradeId",
  "description",
  "headcountQuota",
  "managerEmployeeId",
  "rankOrder",
  "hireDate",
  "status",
  "role",
  "password",
  "startTime",
  "endTime",
  "accountStatus",
  "shiftName",
  "punchedAt",
  "direction",
  "source",
  "fromDate",
  "toDate",
  "days",
  "createdAt",
  "note",
  "reason",
];

export function sortFieldKeys(keys: string[]): string[] {
  return [...keys].sort((a, b) => {
    const ai = sectionFieldOrder.indexOf(a);
    const bi = sectionFieldOrder.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

/** Group read-only detail keys into the same section blocks as create/edit forms. */
export function groupDetailKeysBySection(keys: string[]): { section: FormFieldSection; keys: string[] }[] {
  const sorted = sortFieldKeys(keys);
  const groups = new Map<FormFieldSection, string[]>();
  for (const key of sorted) {
    const section = sectionForFieldKey(key, new Set(keys));
    const list = groups.get(section) ?? [];
    list.push(key);
    groups.set(section, list);
  }
  return formSectionOrder
    .filter((section) => groups.has(section))
    .map((section) => ({ section, keys: groups.get(section)! }));
}

export function detailUsesSections(keys: string[]): boolean {
  if (keys.length === 0) return false;
  const formKeys = new Set(keys);
  const sections = new Set(keys.map((k) => sectionForFieldKey(k, formKeys)));
  if (sections.size <= 1) return false;
  if (keys.some((k) => sectionForFieldKey(k, formKeys) === "location")) return true;
  return keys.length >= 8;
}

/** Section blocks only for long employee-style forms (address block or many fields). */
export function formUsesSections(fields: FormFieldDef[]): boolean {
  const regular = fields.filter((f) => f.kind !== "boolean");
  const sections = groupFieldsBySection(regular);
  if (sections.length <= 1) return false;
  const location = sections.find((s) => s.section === "location");
  if (location && location.fields.length > 0) return true;
  return regular.length >= 9;
}

export function groupFieldsBySection(fields: FormFieldDef[]): { section: FormFieldSection; fields: FormFieldDef[] }[] {
  const groups = new Map<FormFieldSection, FormFieldDef[]>();
  for (const field of fields) {
    const section = sectionForFieldKey(field.key, new Set(fields.map((f) => f.key)));
    const list = groups.get(section) ?? [];
    list.push(field);
    groups.set(section, list);
  }
  return formSectionOrder
    .filter((section) => groups.has(section))
    .map((section) => {
      const sectionFields = groups.get(section)!;
      sectionFields.sort((a, b) => {
        const ai = sectionFieldOrder.indexOf(a.key);
        const bi = sectionFieldOrder.indexOf(b.key);
        if (ai === -1 && bi === -1) return a.key.localeCompare(b.key);
        if (ai === -1) return 1;
        if (bi === -1) return -1;
        return ai - bi;
      });
      return { section, fields: sectionFields };
    });
}

function options(group: string, values: string[]): FormOption[] {
  return values.map((value) => ({
    value,
    labelKey: `enum.${group}.${value}` as MessageKey,
  }));
}

const enumSelectLabelKey = /^enum\./;
const roleSelectLabelKey = /^role\./;

/** Schema select fields backed by i18n enums (or roles) — use a plain dropdown without search. */
export function selectFieldIsEnum(field: FormFieldDef): boolean {
  if (field.kind !== "select" || !field.options?.length) return false;
  return field.options.every(
    (opt) => enumSelectLabelKey.test(opt.labelKey) || roleSelectLabelKey.test(opt.labelKey),
  );
}

const catalogRecordStatusOptions = options("record", ["active", "inactive"]);
const employmentStatusOptions = options("employment", ["active", "probation", "resigned"]);
const workdayStatusOptions = options("workday", ["present", "absent", "leave", "holiday", "off"]);
const documentStatusOptions = options("document", ["draft", "submitted", "approved", "rejected", "cancelled"]);
const leaveTypeOptions = options("leave", ["annual", "sick", "unpaid"]);
const orgTypeOptions = options("org", ["group", "company", "division", "factory", "department", "team"]);
const orgSegmentOptions = options("orgSegment", ["office", "production_direct", "production_support"]);

const roleOptions: FormOption[] = roles.map((value) => ({
  value,
  labelKey: `role.${value}` as MessageKey,
}));

const selectOptions: Record<string, FormOption[]> = {
  gender: options("gender", ["male", "female"]),
  role: roleOptions,
  accountStatus: options("account", ["active", "locked"]),
  employmentType: options("employmentType", ["fullTime", "partTime"]),
  salaryType: options("salaryType", ["daily", "pieceProduct", "piecePerformance", "hybrid"]),
  socialInsuranceMode: options("socialInsuranceMode", ["full", "partial"]),
  documentType: options("documentType", ["national_id_scan", "labor_contract", "diploma", "other"]),
  direction: options("direction", ["in", "out"]),
  source: options("source", ["device", "import", "mobile", "manual"]),
  reason: options("assignment", ["hire", "transfer", "promotion"]),
  recommendation: options("recommendation", ["bonus", "promote", "maintain"]),
};

const dateKeys = new Set([
  "createdAt",
  "lastLoginAt",
  "hireDate",
  "birthDate",
  "nationalIdIssuedOn",
  "probationEndDate",
  "officialDate",
  "lastWorkingDate",
  "date",
  "fromDate",
  "toDate",
  "effectiveFrom",
  "effectiveTo",
]);
const numberKeys = new Set([
  "sortOrder",
  "rankOrder",
  "headcountQuota",
  "baseSalaryGross",
  "socialInsuranceSalary",
  "allowanceLunch",
  "allowanceTransport",
  "allowancePhone",
  "allowanceOther",
  "annualLeaveQuota",
  "carryOverLeave",
  "days",
  "year",
  "entitled",
  "used",
  "remaining",
  "workMinutes",
  "lateMinutes",
  "otMinutes",
  "attendanceScore",
  "outputScore",
  "behaviorScore",
  "total",
  "rank",
]);

function optionsFor(key: string, sample: Record<string, unknown>) {
  if (key === "status") {
    if ("hireDate" in sample) return employmentStatusOptions;
    const value = String(sample.status ?? "");
    if (value in { present: 1, absent: 1, leave: 1, holiday: 1, off: 1 }) return workdayStatusOptions;
    if (value in { draft: 1, submitted: 1, approved: 1, rejected: 1, cancelled: 1 }) {
      return documentStatusOptions;
    }
    return catalogRecordStatusOptions;
  }
  if (key === "type") {
    const value = String(sample.type ?? "");
    if (value in { annual: 1, unpaid: 1, sick: 1 }) return leaveTypeOptions;
    if (value in { group: 1, company: 1, division: 1, factory: 1, department: 1, team: 1 }) {
      return orgTypeOptions;
    }
  }
  if (key === "segment") return orgSegmentOptions;
  return selectOptions[key];
}

function inferKind(key: string, sample: Record<string, unknown>): FormFieldKind {
  if (optionsFor(key, sample)) return "select";
  if (typeof sample[key] === "boolean") return "boolean";
  if (numberKeys.has(key) || typeof sample[key] === "number") return "number";
  if (dateKeys.has(key)) return "date";
  return "text";
}

export function buildFormFields(
  sample: Record<string, unknown> | undefined,
  mode: "create" | "edit",
): FormFieldDef[] {
  if (!sample) {
    return [
      { key: "code", kind: "text", required: false, layout: layoutForFieldKey("code") },
      { key: "name", kind: "text", required: true, layout: layoutForFieldKey("name") },
    ];
  }

  const keys = Object.keys(sample).filter((key) => !skipFormFields.has(key));
  const formKeys = new Set(keys);
  let sortedKeys = sortFieldKeys(keys);
  if (isJobGradeForm(formKeys)) {
    const order = ["code", "name", "rankOrder", "status", "description"];
    sortedKeys = [...sortedKeys].sort((a, b) => {
      const ai = order.indexOf(a);
      const bi = order.indexOf(b);
      if (ai === -1 && bi === -1) return a.localeCompare(b);
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    });
  }

  return sortedKeys
    .filter((key) => mode === "edit" || key !== "id")
    .map((key) => {
      const kind = inferKind(key, sample);
      const labelKey =
        catalogFieldLabelKey(key, formKeys) ??
        (key === "status" && (isPositionForm(formKeys) || isJobTitleForm(formKeys))
          ? ("field.status" as MessageKey)
          : undefined);
      const placeholderKey = placeholderKeyForField(key, formKeys);
      const readOnly =
        mode === "edit" && isSystemUserForm(formKeys) && key === "username";
      return {
        key,
        kind,
        options: optionsFor(key, sample),
        required:
          key === "name" ||
          key === "employeeName" ||
          key === "username" ||
          (key === "password" && mode === "create" && isSystemUserForm(formKeys)) ||
          (key === "jobGradeId" && isJobTitleForm(formKeys)),
        layout: layoutForFieldKey(key, kind, formKeys),
        ...(labelKey ? { labelKey } : {}),
        ...(placeholderKey ? { placeholderKey } : {}),
        ...(readOnly ? { readOnly: true } : {}),
      };
    });
}

export function coerceFormValue(kind: FormFieldKind, raw: string | boolean): unknown {
  if (kind === "boolean") return Boolean(raw);
  if (kind === "number") {
    const n = Number(raw);
    return Number.isFinite(n) ? n : 0;
  }
  return raw;
}
