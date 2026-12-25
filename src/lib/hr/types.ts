export type EmploymentStatus = "active" | "probation" | "resigned";
export type EmploymentType = "fullTime" | "partTime";
/** Sheet: Công nhật / Khoán sản phẩm / Khoán hiệu quả / Hỗn hợp */
export type SalaryType = "daily" | "pieceProduct" | "piecePerformance" | "hybrid";
export type SocialInsuranceMode = "full" | "partial";

export type Employee = {
  id: string;
  code: string;
  name: string;
  preferredName: string;
  gender: "male" | "female";
  birthDate: string;
  birthPlace: string;
  nationality: string;
  ethnicity: string;
  nationalId: string;
  nationalIdIssuedOn: string;
  nationalIdIssuedAt: string;
  phone: string | null;
  workEmail: string;
  personalEmail: string;
  permanentAddress: string;
  address: string;
  emergencyContact: string;
  orgUnitId: string;
  department: string;
  positionId: string;
  position: string;
  /** Optional catalog title from sheet «Chức danh - Cấp bậc». */
  jobTitleId: string;
  managementTitle: string;
  jobGradeId: string;
  workLocation: string;
  employmentType: EmploymentType;
  status: EmploymentStatus;
  hireDate: string | null;
  probationEndDate: string;
  officialDate: string;
  lastWorkingDate: string;
  terminationReason: string;
  managerEmployeeId: string;
  lineManagerName?: string | null;
  dottedManagerEmployeeId: string;
  dottedLineManagerName?: string | null;
  jobTitleName?: string | null;
  jobGradeName?: string | null;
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
  /** Legacy display field (bank name · account no.) */
  bankAccount: string;
  personalTaxCode: string;
  socialInsuranceNumber: string;
  hospitalRegCode: string;
  timekeeperId: string;
  shiftId: string;
  shiftName: string;
  annualLeaveQuota: number;
  carryOverLeave: number;
  /** Prototype: metadata only (file name), no binary upload. */
  avatarFileName: string;
  /** Prototype: in-browser preview (data URL) after the user picks a file. */
  avatarDataUrl: string;
  /** Presigned GET from R2 (BE). */
  avatarUrl?: string | null;
  isActive: boolean;
};

export type EmployeeDocumentType = "national_id_scan" | "labor_contract" | "diploma" | "other";

export type LaborContractType = "probation" | "under_12" | "fixed_12_to_36" | "indefinite";

export type EmployeeDocument = {
  id: string;
  employeeId: string;
  documentType: EmployeeDocumentType;
  title: string | null;
  contractType?: LaborContractType | null;
  contractTypeName?: string | null;
  fileName: string | null;
  downloadUrl?: string | null;
  contractNo?: string | null;
  signedDate?: string | null;
  effectiveDate?: string | null;
  expiryDate?: string | null;
  contractSalary?: number | null;
  contractStatus?: string | null;
  notes?: string | null;
};

/** Sheet «Chức danh - Cấp bậc»: six bands (1–6). */
export type JobGrade = {
  id: string;
  code: string;
  name: string;
  /** Sheet column «Bản chất vai trò». */
  description: string;
  rankOrder: number;
  status: string;
};

/** Job title under a job grade (not org-scoped; see Position for headcount). */
export type JobTitle = {
  id: string;
  jobGradeId: string;
  name: string;
  /** Optional free-text; empty in seed from sheet «Chức danh tương ứng». */
  description: string;
  status: string;
};

export type ContractCategory = "probation" | "official";

export type ContractType = {
  code: LaborContractType;
  name: string;
  /** Sheet Column C: thử việc | chính thức */
  category: ContractCategory;
  status: string;
};

export type EducationLevel = {
  id: string;
  code: string;
  name: string;
  rankOrder: number;
  status: string;
};
