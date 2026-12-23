import type { OrgUnit } from "../org/types.js";
import { getUnitPath, inferSegment } from "../org/tree.js";
import type {
  Employee,
  EmployeeDocumentType,
  EmploymentStatus,
  EmploymentType,
  SalaryType,
  SocialInsuranceMode,
} from "./types.js";
import { DEFAULT_VIETCOMBANK_BANK_LABEL, resolveVietnameseBankName } from "../reference/vietnamese-banks.js";

export type EmployeeCreateDraft = {
  name: string;
  preferredName: string;
  gender: Employee["gender"];
  birthDate: string;
  birthPlace: string;
  nationality: string;
  ethnicity: string;
  nationalId: string;
  nationalIdIssuedOn: string;
  nationalIdIssuedAt: string;
  phone: string;
  workEmail: string;
  personalEmail: string;
  permanentAddress: string;
  address: string;
  emergencyContact: string;
  orgUnitId: string;
  jobTitleId: string;
  managementTitle: string;
  jobGradeId: string;
  workLocation: string;
  employmentType: EmploymentType;
  status: EmploymentStatus;
  hireDate: string;
  probationEndDate: string;
  officialDate: string;
  lastWorkingDate: string;
  terminationReason: string;
  managerEmployeeId: string;
  dottedManagerEmployeeId: string;
  salaryType: SalaryType;
  baseSalaryGross: number;
  socialInsuranceSalary: number;
  allowanceLunch: number;
  allowanceTransport: number;
  allowancePhone: number;
  allowanceOther: number;
  socialInsuranceMode: SocialInsuranceMode;
  bankAccountNo: string;
  bankName: string;
  bankBranch: string;
  personalTaxCode: string;
  socialInsuranceNumber: string;
  hospitalRegCode: string;
  timekeeperId: string;
  shiftId: string;
  annualLeaveQuota: number;
  carryOverLeave: number;
  avatarFileName: string;
  avatarDataUrl: string;
};

export type PendingEmployeeDocument = {
  documentType: EmployeeDocumentType;
  title: string;
  fileName: string;
};

/** Seed-aligned defaults for new-employee drafts (catalog ids may differ in production). */
export const EMPLOYEE_DRAFT_DEFAULT_JOB_GRADE_ID = "jg-6";
export const EMPLOYEE_DRAFT_DEFAULT_JOB_TITLE_ID = "jt-sewer";
export const EMPLOYEE_DRAFT_DEFAULT_SHIFT_CODE = "SH-01";

const DEFAULT_BASE_SALARY_GROSS = 6_500_000;
const DEFAULT_WORK_LOCATION = "Nhà máy BL6";

function localTodayIsoDate(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

type CatalogJobGrade = { id: string; status?: string };
type CatalogJobTitle = { id: string; jobGradeId: string; name: string; status?: string };
type CatalogShift = { id: string; code?: string; status?: string };

/** Fills empty placement/time fields from reference catalogs (create flow only). */
export function mergeEmployeeDraftCatalogDefaults(
  draft: EmployeeCreateDraft,
  catalogs: {
    jobGrades: CatalogJobGrade[];
    jobTitles: CatalogJobTitle[];
    shifts: CatalogShift[];
  },
): EmployeeCreateDraft {
  const jobGradeId =
    draft.jobGradeId ||
    catalogs.jobGrades.find((g) => g.id === EMPLOYEE_DRAFT_DEFAULT_JOB_GRADE_ID)?.id ||
    catalogs.jobGrades.find((g) => g.status === "active")?.id ||
    catalogs.jobGrades[0]?.id ||
    "";

  const shiftId =
    draft.shiftId ||
    catalogs.shifts.find((s) => s.code === EMPLOYEE_DRAFT_DEFAULT_SHIFT_CODE)?.id ||
    catalogs.shifts.find((s) => s.status === "active")?.id ||
    catalogs.shifts[0]?.id ||
    "";

  let jobTitleId = draft.jobTitleId;
  let managementTitle = draft.managementTitle;
  if (!jobTitleId && jobGradeId) {
    const title =
      catalogs.jobTitles.find((t) => t.id === EMPLOYEE_DRAFT_DEFAULT_JOB_TITLE_ID && t.jobGradeId === jobGradeId) ??
      catalogs.jobTitles.find((t) => t.jobGradeId === jobGradeId && t.status !== "inactive") ??
      catalogs.jobTitles.find((t) => t.jobGradeId === jobGradeId);
    if (title) {
      jobTitleId = title.id;
      if (!managementTitle.trim()) managementTitle = title.name;
    }
  }

  if (
    jobGradeId === draft.jobGradeId &&
    shiftId === draft.shiftId &&
    jobTitleId === draft.jobTitleId &&
    managementTitle === draft.managementTitle
  ) {
    return draft;
  }

  return { ...draft, jobGradeId, shiftId, jobTitleId, managementTitle };
}

function formatBankAccountDisplay(bankName: string, bankAccountNo: string, bankBranch: string) {
  const head = [bankName, bankBranch].filter(Boolean).join(" — ");
  if (head && bankAccountNo) return `${head} · ${bankAccountNo}`;
  return head || bankAccountNo;
}

function parseLegacyBankAccount(combined: string): Pick<Employee, "bankName" | "bankAccountNo" | "bankBranch"> {
  const trimmed = combined.trim();
  if (!trimmed) return { bankName: "", bankAccountNo: "", bankBranch: "" };
  const segments = trimmed.split("·").map((part) => part.trim());
  if (segments.length >= 2) {
    const bankPart = segments[0];
    const accountNo = segments[segments.length - 1];
    const dashSplit = bankPart.split("—").map((p) => p.trim());
    if (dashSplit.length >= 2) {
      return { bankName: dashSplit[0], bankBranch: dashSplit.slice(1).join(" — "), bankAccountNo: accountNo };
    }
    return { bankName: bankPart, bankBranch: "", bankAccountNo: accountNo };
  }
  return { bankName: "", bankAccountNo: trimmed, bankBranch: "" };
}

export function emptyEmployeeDraft(): EmployeeCreateDraft {
  const hireDate = localTodayIsoDate();
  return {
    name: "",
    preferredName: "",
    gender: "female",
    birthDate: "",
    birthPlace: "",
    nationality: "Việt Nam",
    ethnicity: "Kinh",
    nationalId: "",
    nationalIdIssuedOn: "",
    nationalIdIssuedAt: "",
    phone: "",
    workEmail: "",
    personalEmail: "",
    permanentAddress: "",
    address: "",
    emergencyContact: "",
    orgUnitId: "",
    jobTitleId: "",
    managementTitle: "",
    jobGradeId: "",
    workLocation: DEFAULT_WORK_LOCATION,
    employmentType: "fullTime",
    status: "active",
    hireDate,
    probationEndDate: "",
    officialDate: hireDate,
    lastWorkingDate: "",
    terminationReason: "",
    managerEmployeeId: "",
    dottedManagerEmployeeId: "",
    salaryType: "pieceProduct",
    baseSalaryGross: DEFAULT_BASE_SALARY_GROSS,
    socialInsuranceSalary: DEFAULT_BASE_SALARY_GROSS,
    allowanceLunch: 730_000,
    allowanceTransport: 500_000,
    allowancePhone: 200_000,
    allowanceOther: 0,
    socialInsuranceMode: "full",
    bankAccountNo: "",
    bankName: DEFAULT_VIETCOMBANK_BANK_LABEL,
    bankBranch: "",
    personalTaxCode: "",
    socialInsuranceNumber: "",
    hospitalRegCode: "",
    timekeeperId: "",
    shiftId: "",
    annualLeaveQuota: 12,
    carryOverLeave: 0,
    avatarFileName: "",
    avatarDataUrl: "",
  };
}

export type EmployeeSeedCore = Pick<
  Employee,
  "id" | "name" | "gender" | "hireDate" | "address" | "phone" | "orgUnitId" | "positionId" | "status"
>;

type EmployeeSeedInput = EmployeeSeedCore & Partial<Employee>;

export function enrichEmployeeProfile(input: EmployeeSeedInput, index: number): Employee {
  const status = input.status ?? "active";
  const baseSalary = input.baseSalaryGross ?? 6_500_000;
  const legacyBank = input.bankAccount ?? "";
  const parsedBank =
    input.bankName || input.bankAccountNo
      ? {
          bankName: input.bankName ?? "",
          bankAccountNo: input.bankAccountNo ?? "",
          bankBranch: input.bankBranch ?? "",
        }
      : parseLegacyBankAccount(legacyBank);
  const bankName = resolveVietnameseBankName(parsedBank.bankName) || DEFAULT_VIETCOMBANK_BANK_LABEL;
  const bankAccountNo = parsedBank.bankAccountNo || "0123456789";
  const bankBranch = parsedBank.bankBranch || "";
  const bankAccount =
    input.bankAccount?.trim() || formatBankAccountDisplay(bankName, bankAccountNo, bankBranch);
  return {
    preferredName: input.preferredName ?? "",
    birthDate: input.birthDate ?? "1992-01-15",
    birthPlace: input.birthPlace ?? "Long An",
    nationality: input.nationality ?? "Việt Nam",
    ethnicity: input.ethnicity ?? "Kinh",
    nationalId: input.nationalId ?? `0790920${String(10000 + index).slice(-5)}`,
    nationalIdIssuedOn: input.nationalIdIssuedOn ?? "2020-05-10",
    nationalIdIssuedAt: input.nationalIdIssuedAt ?? "Cục CSQLHC về TTXH",
    workEmail: input.workEmail ?? "",
    personalEmail: input.personalEmail ?? "",
    permanentAddress: input.permanentAddress ?? input.address ?? "",
    emergencyContact: input.emergencyContact ?? "",
    jobTitleId: input.jobTitleId ?? "",
    managementTitle: input.managementTitle ?? "",
    jobGradeId: input.jobGradeId ?? "jg-6",
    workLocation: input.workLocation ?? "Nhà máy BL6",
    employmentType: input.employmentType ?? "fullTime",
    probationEndDate: input.probationEndDate ?? "",
    officialDate: input.officialDate ?? input.hireDate ?? "",
    lastWorkingDate: input.lastWorkingDate ?? "",
    terminationReason: input.terminationReason ?? "",
    managerEmployeeId: input.managerEmployeeId ?? "",
    dottedManagerEmployeeId: input.dottedManagerEmployeeId ?? "",
    salaryType: input.salaryType ?? "pieceProduct",
    baseSalaryGross: baseSalary,
    socialInsuranceSalary: input.socialInsuranceSalary ?? baseSalary,
    allowanceLunch: input.allowanceLunch ?? 730_000,
    allowanceTransport: input.allowanceTransport ?? 500_000,
    allowancePhone: input.allowancePhone ?? 200_000,
    allowanceOther: input.allowanceOther ?? 0,
    socialInsuranceMode: input.socialInsuranceMode ?? "full",
    bankAccountNo,
    bankName,
    bankBranch,
    bankAccount,
    personalTaxCode: input.personalTaxCode ?? "",
    socialInsuranceNumber: input.socialInsuranceNumber ?? "",
    hospitalRegCode: input.hospitalRegCode ?? "",
    timekeeperId: input.timekeeperId ?? String(6000 + index),
    shiftId: input.shiftId ?? "sh-hc",
    shiftName: input.shiftName ?? "",
    annualLeaveQuota: input.annualLeaveQuota ?? 14,
    carryOverLeave: input.carryOverLeave ?? 0,
    avatarFileName: input.avatarFileName ?? "",
    avatarDataUrl: input.avatarDataUrl ?? "",
    isActive: input.isActive ?? status !== "resigned",
    code: input.code ?? `BL-${String(index + 1).padStart(4, "0")}`,
    department: input.department ?? "",
    position: input.position ?? "",
    ...input,
    status,
  };
}

export function draftToCreateBody(draft: EmployeeCreateDraft) {
  return draftToPersistBody(draft);
}

function uuidOrNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

function optionalText(value: string): string | null {
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

/** Writable employee fields for POST/PATCH (no join-only or prototype-only fields). */
export function draftToPersistBody(draft: EmployeeCreateDraft) {
  const socialInsuranceSalary =
    draft.socialInsuranceSalary > 0 ? draft.socialInsuranceSalary : draft.baseSalaryGross;
  return {
    name: draft.name.trim(),
    preferredName: optionalText(draft.preferredName),
    gender: draft.gender,
    birthDate: draft.birthDate,
    birthPlace: optionalText(draft.birthPlace),
    nationality: optionalText(draft.nationality),
    ethnicity: optionalText(draft.ethnicity),
    nationalId: draft.nationalId.trim(),
    nationalIdIssuedOn: draft.nationalIdIssuedOn || null,
    nationalIdIssuedAt: optionalText(draft.nationalIdIssuedAt),
    phone: draft.phone.trim(),
    workEmail: optionalText(draft.workEmail),
    personalEmail: optionalText(draft.personalEmail),
    permanentAddress: optionalText(draft.permanentAddress),
    address: optionalText(draft.address),
    emergencyContact: optionalText(draft.emergencyContact),
    orgUnitId: uuidOrNull(draft.orgUnitId),
    jobTitleId: uuidOrNull(draft.jobTitleId),
    managementTitle: optionalText(draft.managementTitle),
    jobGradeId: uuidOrNull(draft.jobGradeId),
    workLocation: optionalText(draft.workLocation),
    employmentType: draft.employmentType,
    status: draft.status,
    hireDate: draft.hireDate,
    probationEndDate: draft.probationEndDate || null,
    officialDate: draft.officialDate || null,
    lastWorkingDate: draft.lastWorkingDate || null,
    terminationReason: optionalText(draft.terminationReason),
    managerEmployeeId: uuidOrNull(draft.managerEmployeeId),
    dottedManagerEmployeeId: uuidOrNull(draft.dottedManagerEmployeeId),
    salaryType: draft.salaryType,
    baseSalaryGross: draft.baseSalaryGross,
    socialInsuranceSalary,
    allowanceLunch: draft.allowanceLunch,
    allowanceTransport: draft.allowanceTransport,
    allowancePhone: draft.allowancePhone,
    allowanceOther: draft.allowanceOther,
    socialInsuranceMode: draft.socialInsuranceMode,
    bankAccountNo: optionalText(draft.bankAccountNo),
    bankName: optionalText(draft.bankName),
    bankBranch: optionalText(draft.bankBranch),
    personalTaxCode: optionalText(draft.personalTaxCode),
    socialInsuranceNumber: optionalText(draft.socialInsuranceNumber),
    hospitalRegCode: optionalText(draft.hospitalRegCode),
    timekeeperId: optionalText(draft.timekeeperId),
    shiftId: uuidOrNull(draft.shiftId),
    isActive: draft.status !== "resigned",
  };
}

export function employeeToDraft(employee: Employee): EmployeeCreateDraft {
  const parsed =
    employee.bankName || employee.bankAccountNo
      ? {
          bankName: employee.bankName ?? "",
          bankAccountNo: employee.bankAccountNo ?? "",
          bankBranch: employee.bankBranch ?? "",
        }
      : parseLegacyBankAccount(employee.bankAccount ?? "");
  return {
    name: employee.name,
    preferredName: employee.preferredName ?? "",
    gender: employee.gender,
    birthDate: employee.birthDate ?? "",
    birthPlace: employee.birthPlace ?? "",
    nationality: employee.nationality ?? "",
    ethnicity: employee.ethnicity ?? "",
    nationalId: employee.nationalId ?? "",
    nationalIdIssuedOn: employee.nationalIdIssuedOn ?? "",
    nationalIdIssuedAt: employee.nationalIdIssuedAt ?? "",
    phone: employee.phone ?? "",
    workEmail: employee.workEmail ?? "",
    personalEmail: employee.personalEmail ?? "",
    permanentAddress: employee.permanentAddress ?? "",
    address: employee.address ?? "",
    emergencyContact: employee.emergencyContact ?? "",
    orgUnitId: employee.orgUnitId ?? "",
    jobTitleId: employee.jobTitleId ?? "",
    managementTitle: employee.managementTitle ?? "",
    jobGradeId: employee.jobGradeId ?? "",
    workLocation: employee.workLocation ?? "",
    employmentType: employee.employmentType ?? "fullTime",
    status: employee.status,
    hireDate: employee.hireDate ?? "",
    probationEndDate: employee.probationEndDate ?? "",
    officialDate: employee.officialDate ?? "",
    lastWorkingDate: employee.lastWorkingDate ?? "",
    terminationReason: employee.terminationReason ?? "",
    managerEmployeeId: employee.managerEmployeeId || "",
    dottedManagerEmployeeId: employee.dottedManagerEmployeeId || "",
    salaryType: employee.salaryType ?? "daily",
    baseSalaryGross: employee.baseSalaryGross ?? 0,
    socialInsuranceSalary: employee.socialInsuranceSalary ?? 0,
    allowanceLunch: employee.allowanceLunch ?? 0,
    allowanceTransport: employee.allowanceTransport ?? 0,
    allowancePhone: employee.allowancePhone ?? 0,
    allowanceOther: employee.allowanceOther ?? 0,
    socialInsuranceMode: employee.socialInsuranceMode ?? "full",
    bankAccountNo: parsed.bankAccountNo,
    bankName: resolveVietnameseBankName(parsed.bankName),
    bankBranch: parsed.bankBranch,
    personalTaxCode: employee.personalTaxCode ?? "",
    socialInsuranceNumber: employee.socialInsuranceNumber ?? "",
    hospitalRegCode: employee.hospitalRegCode ?? "",
    timekeeperId: employee.timekeeperId ?? "",
    shiftId: employee.shiftId ?? "",
    annualLeaveQuota: employee.annualLeaveQuota ?? 12,
    carryOverLeave: employee.carryOverLeave ?? 0,
    avatarFileName: employee.avatarFileName ?? "",
    avatarDataUrl: employee.avatarDataUrl ?? employee.avatarUrl ?? "",
  };
}

export type OrgPlacementLabels = {
  divisionLabel: string;
  unitLabel: string;
  departmentLabel: string;
  segmentLabel: string;
};

export function orgPlacementLabels(units: OrgUnit[], orgUnitId: string): OrgPlacementLabels {
  const path = getUnitPath(units, orgUnitId);
  const unit = path[path.length - 1];
  const division = path.find((u) => u.type === "division");
  const factory = path.find((u) => u.type === "factory");
  const department = [...path].reverse().find((u) => u.type === "department" || u.type === "team");
  const segment = unit ? inferSegment(unit, units) : "office";
  return {
    divisionLabel: division?.name ?? "—",
    unitLabel:
      factory?.name ??
      path.find((u) => u.type === "division" && u.segment !== "office")?.name ??
      division?.name ??
      "—",
    departmentLabel: department?.name ?? unit?.name ?? "—",
    segmentLabel: segment,
  };
}