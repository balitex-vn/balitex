/** Fields omitted from create/edit dialogs per API resource (table may still show them). */
export const crudFormHiddenFields: Record<string, readonly string[]> = {
  "system-users": [
    "employeeName",
    "employeeCode",
    "orgUnitId",
    "orgUnitName",
    "lastLoginAt",
  ],
  employees: ["department", "positionId", "code", "jobGradeId"],
  positions: ["orgUnitId", "grade"],
  "org-units": ["parentName", "managerName"],
  "job-grades": [],
  "contract-types": [],
  "education-levels": [],
  shifts: [],
};

/** Shown in dialogs but not editable (`PREFIX-XX` is system-assigned). */
export const crudFormReadOnlyFields: Record<string, readonly string[]> = {
  positions: ["code"],
  "job-grades": ["code"],
  "contract-types": ["code"],
  "education-levels": ["code"],
  shifts: ["code"],
};

/** Empty-list form samples. Department names match the demo org records. */
export const crudFormSamples: Record<string, Record<string, unknown>> = {
  "system-users": {
    username: "",
    name: "",
    email: "",
    role: "hr",
    accountStatus: "active",
    employeeName: "",
    employeeId: "",
    password: "",
  },
  employees: {
    code: "",
    name: "",
    gender: "female",
    hireDate: "",
    address: "",
    phone: "",
    orgUnitId: "ou-bl6-ch1",
    position: "Công nhân may",
    status: "active",
  },
  "org-units": {
    code: "",
    name: "",
    parentId: "ou-co-btx",
    type: "department",
    segment: "office",
    sortOrder: 1,
    status: "active",
  },
  positions: {
    code: "",
    name: "",
    department: "Chuyền 1",
    grade: "",
    jobGradeId: "jg-6",
    headcountQuota: 0,
    status: "active",
  },
  "job-grades": {
    code: "",
    name: "",
    description: "",
    rankOrder: 1,
    status: "active",
  },
  "job-titles": {
    jobGradeId: "jg-6",
    name: "",
    description: "",
    status: "active",
  },
  "contract-types": {
    code: "",
    name: "",
    type: "official",
    status: "active",
  },
  "education-levels": {
    code: "",
    name: "",
    rankOrder: 1,
    status: "active",
  },
  shifts: {
    code: "",
    name: "",
    startTime: "07:00",
    endTime: "16:30",
    status: "active",
  },
  punches: {
    employeeName: "",
    punchedAt: "",
    direction: "in",
    source: "manual",
    note: "",
  },
  "leave-requests": {
    code: "",
    employeeName: "",
    type: "annual",
    fromDate: "",
    toDate: "",
    days: 1,
    status: "submitted",
    note: "",
  },
};
