import type { IsoDate, IsoDateTime, ListQuery, Uuid } from "@/types/api";

export type Gender = "male" | "female" | "other";
export type EmploymentType = "fullTime" | "partTime";
export type EmploymentStatus = "probation" | "active" | "resigned";
export type SalaryType = "daily" | "pieceProduct" | "piecePerformance" | "hybrid";
export type SocialInsuranceMode = "full" | "partial";
export type InsuranceRegime = SocialInsuranceMode;

export type OrgPlacementLabels = {
  divisionType: "production" | "non_production" | null;
  unitName: string | null;
  subDepartment: string | null;
};

export type Employee = {
  id: Uuid;
  code: string;
  name: string;
  preferredName: string | null;
  gender: Gender;
  birthDate: IsoDate;
  birthPlace: string | null;
  nationality: string | null;
  ethnicity: string | null;
  nationalId: string;
  nationalIdIssuedOn: IsoDate | null;
  nationalIdIssuedAt: string | null;
  phone: string | null;
  workEmail: string | null;
  personalEmail: string | null;
  permanentAddress: string | null;
  address: string | null;
  emergencyContact: string | null;
  orgUnitId: Uuid | null;
  department: string | null;
  orgUnitCode?: string;
  orgPlacementLabels?: OrgPlacementLabels;
  educationLevelIds?: Uuid[];
  educationLevels?: Array<{ id: Uuid; code: string; name: string; rankOrder: number }>;
  jobTitleId: Uuid | null;
  jobTitleName: string | null;
  managementTitle: string | null;
  jobGradeId: Uuid | null;
  jobGradeName: string | null;
  managerEmployeeId: Uuid | null;
  lineManagerName: string | null;
  dottedManagerEmployeeId: Uuid | null;
  dottedLineManagerName: string | null;
  workLocation: string | null;
  employmentType: EmploymentType;
  status: EmploymentStatus;
  hireDate: IsoDate | null;
  probationEndDate: IsoDate | null;
  officialDate: IsoDate | null;
  lastWorkingDate: IsoDate | null;
  terminationReason: string | null;
  salaryType: SalaryType | null;
  baseSalaryGross: number | null;
  socialInsuranceSalary: number | null;
  allowanceLunch: number | null;
  allowanceTransport: number | null;
  allowancePhone: number | null;
  allowanceOther: number | null;
  socialInsuranceMode: SocialInsuranceMode | null;
  bankAccountNo: string | null;
  bankName: string | null;
  bankBranch: string | null;
  personalTaxCode: string | null;
  socialInsuranceNumber: string | null;
  hospitalRegCode: string | null;
  timekeeperId: string | null;
  shiftId: Uuid | null;
  shiftName: string | null;
  avatarUrl: string | null;
  avatarFileName?: string | null;
  avatarDataUrl?: string | null;
  isActive: boolean;
  createdAt?: IsoDateTime;
  updatedAt?: IsoDateTime;
};

export type EmployeeListItem = Pick<
  Employee,
  | "id"
  | "code"
  | "name"
  | "gender"
  | "orgUnitId"
  | "department"
  | "jobTitleName"
  | "status"
  | "employmentType"
  | "hireDate"
  | "phone"
  | "isActive"
  | "avatarUrl"
> & { documentCount: number };

type EmployeeWritable = Omit<
  Employee,
  | "id"
  | "code"
  | "createdAt"
  | "updatedAt"
  | "avatarUrl"
  | "avatarFileName"
  | "avatarDataUrl"
  | "orgPlacementLabels"
  | "jobGradeName"
  | "jobTitleName"
  | "lineManagerName"
  | "dottedLineManagerName"
  | "department"
  | "educationLevels"
  | "shiftName"
  | "orgUnitCode"
>;

export type CreateEmployeeRequest = Partial<EmployeeWritable> &
  Pick<EmployeeWritable, "name" | "gender" | "birthDate" | "nationalId" | "hireDate">;

export type UpdateEmployeeRequest = Partial<EmployeeWritable>;

export type EmployeeListQuery = ListQuery & {
  orgUnitId?: Uuid;
  status?: EmploymentStatus;
  gender?: Gender;
  department?: string;
  position?: string;
  divisionFilter?: "production" | "non_production";
  activeOnly?: boolean;
};

export type EmployeeDocumentType = "national_id_scan" | "labor_contract" | "diploma" | "other";

export type LaborContractType = "probation" | "under_12" | "fixed_12_to_36" | "indefinite";

export type EmployeeDocument = {
  id: Uuid;
  employeeId: Uuid;
  documentType: EmployeeDocumentType;
  title: string | null;
  contractType: LaborContractType | null;
  contractTypeName: string | null;
  fileName: string | null;
  contentType: string | null;
  byteSize: number | null;
  downloadUrl: string | null;
  contractNo?: string | null;
  signedDate?: IsoDate | null;
  effectiveDate?: IsoDate | null;
  expiryDate?: IsoDate | null;
  contractSalary?: number | null;
  contractStatus?: string | null;
  notes?: string | null;
  uploadedByUserId?: Uuid | null;
  uploadedAt?: IsoDateTime;
};

export type PresignUploadPurpose = "employee_document" | "employee_avatar";
export type AllowedUploadContentType = "image/jpeg" | "image/png" | "application/pdf";

export type PresignUploadRequest = {
  purpose: PresignUploadPurpose;
  employeeId: Uuid;
  filename: string;
  contentType: AllowedUploadContentType;
  byteSize: number;
};

export type PresignUploadResponse = {
  uploadUrl: string;
  storageKey: string;
  headers: Record<string, string>;
  expiresAt: IsoDateTime;
};

export type CreateEmployeeDocumentRequest = {
  documentType: EmployeeDocumentType;
  title?: string | null;
  contractType?: LaborContractType | null;
  /** Omit or null = metadata-only labor contract (no file yet). */
  storageKey?: string | null;
  fileName?: string | null;
  contentType?: string | null;
  byteSize?: number | null;
} & ContractMetadataInput;

/** Contract columns on `employee_documents` (all optional / nullable). */
export type ContractMetadataInput = {
  contractNo?: string | null;
  signedDate?: IsoDate | null;
  effectiveDate?: IsoDate | null;
  expiryDate?: IsoDate | null;
  contractSalary?: number | null;
  contractStatus?: string | null;
  notes?: string | null;
};

/** `PATCH /employees/:id/documents/:documentId` — only provided fields change. */
export type UpdateEmployeeDocumentRequest = ContractMetadataInput & {
  title?: string | null;
  contractType?: LaborContractType | null;
  /** New key = attach/replace (send `fileName`); null = clear file. Omit = unchanged. */
  storageKey?: string | null;
  fileName?: string | null;
  contentType?: string | null;
  byteSize?: number | null;
};

export type SetAvatarRequest = { storageKey: string };

export type ContractCategory = "probation" | "official";

/** Read-only catalog row from `GET /contract-types` (fixed enum, not DB CRUD). */
export type ContractType = {
  code: LaborContractType;
  name: string;
  category: ContractCategory;
  status: string;
};

export type EducationLevel = {
  id: Uuid;
  code: string;
  name: string;
  rankOrder: number;
  status: string;
  createdAt?: IsoDateTime;
  updatedAt?: IsoDateTime;
};

export type CreateEducationLevelRequest = { code: string; name: string; rankOrder: number };
export type UpdateEducationLevelRequest = Partial<CreateEducationLevelRequest> & { status?: string };
