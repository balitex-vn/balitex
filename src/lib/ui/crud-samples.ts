/** Fields omitted from create/edit dialogs per API resource (table may still show them). */
/** Catalog codes are server-assigned (`PREFIX-XX`) and not editable in forms. */
const autoAssignedCodeFields = ["code"] as const;

export const crudFormHiddenFields: Record<string, readonly string[]> = {
  employees: ["department", "positionId", "code", "jobGradeId"],
  positions: ["orgUnitId", ...autoAssignedCodeFields],
  "org-units": ["parentName", "managerName"],
  "job-grades": [...autoAssignedCodeFields],
  "contract-types": [...autoAssignedCodeFields],
  "education-levels": [...autoAssignedCodeFields],
  shifts: [...autoAssignedCodeFields],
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
    active: true,
  },
  positions: {
    code: "",
    name: "",
    department: "Chuyền 1",
    grade: "",
    jobGradeId: "jg-6",
    headcountQuota: 0,
    active: true,
  },
  "job-grades": {
    code: "",
    name: "",
    description: "",
    rankOrder: 1,
    active: true,
  },
  "job-titles": {
    jobGradeId: "jg-6",
    name: "",
    description: "",
    active: true,
  },
  "contract-types": {
    code: "",
    name: "",
    type: "official",
    active: true,
  },
  "education-levels": {
    code: "",
    name: "",
    rankOrder: 1,
    active: true,
  },
  shifts: {
    code: "",
    name: "",
    startTime: "07:00",
    endTime: "16:30",
    active: true,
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
    createdAt: "",
  },
};
