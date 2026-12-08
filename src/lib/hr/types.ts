export type EmploymentStatus = "active" | "probation" | "resigned";
export type EmploymentType = "fullTime" | "partTime";
export type SalaryType = "monthly" | "pieceRate";
export type SocialInsuranceMode = "full" | "partial";

export type Employee = {
  id: string;
  code: string;
  name: string;
  preferredName: string;
  gender: "male" | "female";
  maritalStatus: "single" | "married";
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
  hometown: string;
  permanentAddress: string;
  address: string;
  emergencyContact: string;
  orgUnitId: string;
  department: string;
  positionId: string;
  position: string;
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
  /** Legacy display field (bank name · account no.) */
  bankAccount: string;
  personalTaxCode: string;
  socialInsuranceNumber: string;
  hospitalRegCode: string;
  timekeeperId: string;
  shiftPolicy: string;
  annualLeaveQuota: number;
  carryOverLeave: number;
  isActive: boolean;
};

export type EmployeeDocumentType = "national_id_scan" | "labor_contract" | "other";

export type EmployeeDocument = {
  id: string;
  employeeId: string;
  documentType: EmployeeDocumentType;
  title: string;
  fileName: string;
};

export type JobGrade = {
  id: string;
  code: string;
  name: string;
  rankOrder: number;
  active: boolean;
};