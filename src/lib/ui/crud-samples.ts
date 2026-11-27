/** Fields omitted from create/edit dialogs per API resource (table may still show them). */
export const crudFormHiddenFields: Record<string, readonly string[]> = {
  employees: ["department", "positionId"],
  positions: ["grade", "orgUnitId"],
  "org-units": ["parentName"],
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
    maritalStatus: "single",
    hireDate: "",
    hometown: "",
    address: "",
    phone: "",
    orgUnitId: "ou-nm1-ch1",
    position: "Công nhân may",
    status: "active",
  },
  "org-units": {
    code: "",
    name: "",
    parentId: "ou-co",
    type: "department",
    segment: "office",
    sortOrder: 0,
    active: true,
  },
  positions: {
    code: "",
    name: "",
    department: "Chuyền may 01",
    active: true,
  },
  shifts: {
    code: "",
    name: "",
    startTime: "08:00",
    endTime: "17:00",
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
