import type { MessageKey } from "@/lib/i18n";
import { hiddenTableFields, readOnlyFormFields } from "@/lib/ui/field-labels";
import { roles } from "@/lib/auth/permissions";

const skipFormFields = new Set([...hiddenTableFields, ...readOnlyFormFields]);

export type FormFieldKind = "text" | "number" | "boolean" | "date" | "select";

export type FormOption = { value: string; labelKey: MessageKey };

export type FormFieldLayout = "half" | "wide" | "full" | "multiline" | "multilineWide";

export type FormFieldSection = "profile" | "location" | "work" | "schedule" | "meta";

export type FormFieldDef = {
  key: string;
  kind: FormFieldKind;
  options?: FormOption[];
  required?: boolean;
  layout: FormFieldLayout;
};

const fieldLayoutByKey: Record<string, FormFieldLayout> = {
  code: "half",
  username: "half",
  email: "half",
  name: "wide",
  employeeName: "wide",
  hometown: "half",
  address: "multilineWide",
  note: "multiline",
  department: "half",
  position: "half",
  phone: "half",
};

const fieldSectionByKey: Record<string, FormFieldSection> = {
  code: "profile",
  username: "profile",
  email: "profile",
  role: "work",
  accountStatus: "meta",
  password: "meta",
  name: "profile",
  employeeName: "profile",
  gender: "profile",
  maritalStatus: "profile",
  phone: "profile",
  hometown: "location",
  address: "location",
  hireDate: "work",
  department: "work",
  position: "work",
  status: "work",
  parentName: "work",
  grade: "work",
  type: "work",
  reason: "work",
  recommendation: "work",
  startTime: "schedule",
  endTime: "schedule",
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
  active: "meta",
  paid: "meta",
};

export function layoutForFieldKey(key: string): FormFieldLayout {
  if (fieldLayoutByKey[key]) return fieldLayoutByKey[key];
  if (key === "note") return "multiline";
  return "half";
}

export function sectionForFieldKey(key: string): FormFieldSection {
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
  "maritalStatus",
  "phone",
  "hometown",
  "address",
  "hireDate",
  "department",
  "position",
  "status",
];

export function groupFieldsBySection(fields: FormFieldDef[]): { section: FormFieldSection; fields: FormFieldDef[] }[] {
  const groups = new Map<FormFieldSection, FormFieldDef[]>();
  for (const field of fields) {
    const section = sectionForFieldKey(field.key);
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

const employmentStatusOptions = options("employment", ["active", "probation", "resigned"]);
const workdayStatusOptions = options("workday", ["present", "absent", "leave", "holiday", "off"]);
const documentStatusOptions = options("document", ["draft", "submitted", "approved", "rejected", "cancelled"]);
const leaveTypeOptions = options("leave", ["annual", "sick", "unpaid"]);
const orgTypeOptions = options("org", ["company", "division", "department", "team"]);

const roleOptions: FormOption[] = roles.map((value) => ({
  value,
  labelKey: `role.${value}` as MessageKey,
}));

const selectOptions: Record<string, FormOption[]> = {
  gender: options("gender", ["male", "female"]),
  role: roleOptions,
  accountStatus: options("account", ["active", "locked"]),
  maritalStatus: options("marital", ["single", "married"]),
  direction: options("direction", ["in", "out"]),
  source: options("source", ["device", "import", "mobile", "manual"]),
  reason: options("assignment", ["hire", "transfer", "promotion"]),
  recommendation: options("recommendation", ["bonus", "promote", "maintain"]),
};

const dateKeys = new Set([
  "createdAt",
  "lastLoginAt",
  "hireDate",
  "date",
  "fromDate",
  "toDate",
  "effectiveFrom",
  "effectiveTo",
]);
const numberKeys = new Set([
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
    const value = String(sample.status ?? "");
    if (value in { active: 1, probation: 1, resigned: 1 }) return employmentStatusOptions;
    if (value in { present: 1, absent: 1, leave: 1, holiday: 1, off: 1 }) return workdayStatusOptions;
    return documentStatusOptions;
  }
  if (key === "type") {
    const value = String(sample.type ?? "");
    if (value in { annual: 1, unpaid: 1, sick: 1 }) return leaveTypeOptions;
    if (value in { company: 1, division: 1, department: 1, team: 1 }) return orgTypeOptions;
  }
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
  const order = [
    "code",
    "username",
    "name",
    "email",
    "role",
    "accountStatus",
    "password",
    "employeeName",
    "gender",
    "maritalStatus",
    "phone",
    "hometown",
    "address",
    "hireDate",
    "department",
    "position",
    "status",
    "parentName",
    "grade",
    "startTime",
    "endTime",
    "active",
    "date",
    "punchedAt",
    "direction",
    "source",
    "shiftName",
    "type",
    "fromDate",
    "toDate",
    "days",
    "note",
    "reason",
  ];
  keys.sort((a, b) => {
    const ai = order.indexOf(a);
    const bi = order.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });

  return keys
    .filter((key) => mode === "edit" || key !== "id")
    .map((key) => ({
      key,
      kind: inferKind(key, sample),
      options: optionsFor(key, sample),
      required: key === "name" || key === "employeeName" || key === "username",
      layout: layoutForFieldKey(key),
    }));
}

export function coerceFormValue(kind: FormFieldKind, raw: string | boolean): unknown {
  if (kind === "boolean") return Boolean(raw);
  if (kind === "number") {
    const n = Number(raw);
    return Number.isFinite(n) ? n : 0;
  }
  return raw;
}
