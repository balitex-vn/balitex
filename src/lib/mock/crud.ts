import {
  nextSequentialCatalogCode,
  resolveCatalogCodeInput,
  usesCatalogCodeConvention,
} from "../catalog/reference-codes.js";
import { inferSegment, validateOrgUnit } from "../org/tree.js";
import type { OrgUnit } from "../org/types.js";
const DEMO_SYSTEM_PASSWORD = "balitex";
import type { MockDatabase } from "./seed.js";

/** API path segment → field on in-memory mock DB (array collections only). */
export const crudCollections: Record<string, keyof MockDatabase> = {
  employees: "employees",
  "employee-documents": "employeeDocuments",
  "job-grades": "jobGrades",
  "job-titles": "jobTitles",
  "contract-types": "contractTypes",
  "education-levels": "educationLevels",
  "system-users": "systemUsers",
  "org-units": "orgUnits",
  positions: "positions",
  shifts: "shifts",
  punches: "punches",
  workdays: "workdays",
  "leave-requests": "leaveRequests",
  "leave-balances": "leaveBalances",
  assignments: "assignments",
  reviews: "reviews",
};

export function getCollection(db: MockDatabase, apiPath: string): Record<string, unknown>[] | null {
  const key = crudCollections[apiPath];
  if (!key) return null;
  const value = db[key];
  return Array.isArray(value) ? (value as Record<string, unknown>[]) : null;
}

const codePrefixes: Record<string, string> = {
  "org-units": "PB",
  "leave-requests": "NP",
};

function nextCode(
  apiPath: string,
  count: number,
  list: Record<string, unknown>[],
): string {
  if (apiPath === "employees") return `BL-${String(count + 1).padStart(4, "0")}`;
  const catalogCode = nextSequentialCatalogCode(apiPath, list);
  if (catalogCode) return catalogCode;
  const prefix = codePrefixes[apiPath] ?? "REC";
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${String(count + 1).padStart(4, "0")}`;
}

function syncPositionGradeFromJobGrade(db: MockDatabase, record: Record<string, unknown>) {
  const jobGradeId = typeof record.jobGradeId === "string" ? record.jobGradeId.trim() : "";
  if (!jobGradeId) return;
  const grade = db.jobGrades.find((g) => g.id === jobGradeId);
  if (grade) record.grade = grade.code;
}

function normalizeCatalogCode(apiPath: string, record: Record<string, unknown>) {
  if (!usesCatalogCodeConvention(apiPath)) return;
  const raw = record.code;
  if (typeof raw !== "string") return;
  const resolved = resolveCatalogCodeInput(apiPath, raw);
  if (resolved === null) return;
  if (resolved === "") return;
  record.code = resolved;
}

function templateDefaults(
  apiPath: string,
  sample: Record<string, unknown> | undefined,
): Record<string, unknown> {
  const base: Record<string, unknown> = {};
  if (sample) {
    for (const [key, value] of Object.entries(sample)) {
      if (Array.isArray(value)) base[key] = [];
      else if (value !== null && typeof value === "object") continue;
      else if (key === "status") {
        base[key] = "hireDate" in sample ? "probation" : "active";
      }
      else if (key === "createdAt") base[key] = new Date().toISOString().slice(0, 10);
    }
  }

  if (apiPath === "leave-requests") {
    base.status = "submitted";
    base.createdAt = new Date().toISOString().slice(0, 10);
    base.days = 1;
    base.type = "annual";
  }

  if (apiPath === "punches") {
    base.punchedAt = `${new Date().toISOString().slice(0, 10)} 08:00`;
    base.direction = "in";
    base.source = "manual";
    base.note = "";
  }

  if (apiPath === "system-users") {
    base.role = "hr";
    base.accountStatus = "active";
    base.password = "";
  }

  return base;
}

function linkSystemUser(db: MockDatabase, record: Record<string, unknown>) {
  const username = typeof record.username === "string" ? record.username.trim().toLowerCase() : "";
  if (username) record.username = username;

  const employeeName = typeof record.employeeName === "string" ? record.employeeName.trim() : "";
  if (employeeName) {
    const emp = db.employees.find((item) => item.name === employeeName);
    if (emp) {
      record.employeeId = emp.id;
      record.employeeName = emp.name;
      record.orgUnitId = emp.orgUnitId;
      record.orgUnitName = db.orgUnits.find((unit) => unit.id === emp.orgUnitId)?.name ?? "";
      if (!record.name || String(record.name).trim() === "") record.name = emp.name;
    }
    return;
  }

  delete record.employeeId;
  delete record.employeeName;
  delete record.orgUnitId;
  delete record.orgUnitName;
}

function linkEmployee(db: MockDatabase, record: Record<string, unknown>) {
  const named =
    typeof record.employeeName === "string"
      ? db.employees.find((emp) => emp.name === record.employeeName)
      : undefined;
  const byId =
    typeof record.employeeId === "string"
      ? db.employees.find((emp) => emp.id === record.employeeId)
      : undefined;
  const emp = named ?? byId;
  if (!emp) return;
  record.employeeId = emp.id;
  record.employeeName = emp.name;
  record.orgUnitId = emp.orgUnitId;
  record.department = emp.department;
}

function syncUnitDenormalizedName(db: MockDatabase, unitId: string, name: string) {
  for (const emp of db.employees) {
    if (emp.orgUnitId === unitId) emp.department = name;
  }
  for (const pos of db.positions) {
    if (pos.orgUnitId === unitId) pos.department = name;
  }
}

function finalizeOrgUnit(db: MockDatabase, record: Record<string, unknown>) {
  const units = db.orgUnits as OrgUnit[];
  if (typeof record.parentId === "string" && record.parentId) {
    const parent = units.find((item) => item.id === record.parentId);
    if (parent) {
      record.parentName = parent.name;
    }
  } else if (typeof record.parentName === "string" && record.parentName) {
    const parent = units.find((item) => item.name === record.parentName);
    if (parent) {
      record.parentId = parent.id;
      record.parentName = parent.name;
    }
  } else if (!record.parentId && !record.parentName) {
    record.parentId = "";
    record.parentName = "";
  }

  const draft = {
    id: String(record.id),
    parentId: String(record.parentId ?? ""),
    type: record.type as OrgUnit["type"],
  };
  const validationError = validateOrgUnit(units, draft);
  if (validationError) throw new Error(validationError);

  const unit = record as unknown as OrgUnit;
  if (!unit.segment) unit.segment = inferSegment(unit, units);
  if (record.sortOrder === undefined || record.sortOrder === null || record.sortOrder === "") {
    record.sortOrder = 1;
  }
  syncOrgUnitManager(db, record);
}

function syncOrgUnitManager(db: MockDatabase, record: Record<string, unknown>) {
  const mgrId = typeof record.managerEmployeeId === "string" ? record.managerEmployeeId : "";
  if (mgrId) {
    const emp = db.employees.find((item) => item.id === mgrId);
    record.managerName = emp?.name ?? "";
  } else {
    record.managerEmployeeId = "";
    record.managerName = "";
  }
}

function validateEmployeeNationalId(
  db: MockDatabase,
  nationalId: string,
  exceptId?: string,
): string | null {
  const normalized = nationalId.trim();
  if (!normalized) return null;
  const dup = db.employees.find((emp) => emp.nationalId === normalized && emp.id !== exceptId);
  if (dup) return "api.nationalIdDuplicate";
  return null;
}

function linkOrg(db: MockDatabase, record: Record<string, unknown>) {
  const units = db.orgUnits;

  if (typeof record.orgUnitId === "string" && record.orgUnitId) {
    const unit = units.find((item) => item.id === record.orgUnitId);
    if (unit) record.department = unit.name;
  } else if (typeof record.department === "string" && record.department) {
    const unit = units.find((item) => item.name === record.department);
    if (unit) {
      record.orgUnitId = unit.id;
      record.department = unit.name;
    }
  }

  if (typeof record.jobTitleId === "string" && record.jobTitleId) {
    const title = db.jobTitles.find((item) => item.id === record.jobTitleId);
    if (title) {
      if (!record.jobGradeId) record.jobGradeId = title.jobGradeId;
      if (!record.position && !record.positionId) record.position = title.name;
    }
  }

  if (typeof record.position === "string" && record.position) {
    const scoped =
      typeof record.orgUnitId === "string"
        ? db.positions.find((item) => item.name === record.position && item.orgUnitId === record.orgUnitId)
        : undefined;
    const position = scoped ?? db.positions.find((item) => item.name === record.position);
    if (position) {
      record.positionId = position.id;
      record.position = position.name;
      if (!record.jobGradeId) record.jobGradeId = position.jobGradeId;
    }
  } else if (typeof record.positionId === "string" && record.positionId) {
    const position = db.positions.find((item) => item.id === record.positionId);
    if (position) {
      record.position = position.name;
      if (!record.jobGradeId) record.jobGradeId = position.jobGradeId;
    }
  }

  if (typeof record.shiftId === "string" && record.shiftId) {
    const shift = db.shifts.find((item) => item.id === record.shiftId);
    if (shift) record.shiftName = shift.name;
  } else if (typeof record.shiftName === "string" && record.shiftName) {
    const shift = db.shifts.find((item) => item.name === record.shiftName);
    if (shift) {
      record.shiftId = shift.id;
      record.shiftName = shift.name;
    }
  }

  if (typeof record.parentId === "string" && record.parentId) {
    const parent = units.find((item) => item.id === record.parentId);
    if (parent) record.parentName = parent.name;
  } else if (typeof record.parentName === "string" && record.parentName) {
    const parent = units.find((item) => item.name === record.parentName);
    if (parent) record.parentId = parent.id;
  }
}

function auditEntity(record: Record<string, unknown>, id: string) {
  return String(record.code ?? record.name ?? record.employeeName ?? id);
}

export function createMockRecord(
  db: MockDatabase,
  apiPath: string,
  body: Record<string, unknown>,
): { ok: true; record: Record<string, unknown> } | { ok: false; error: string } {
  const list = getCollection(db, apiPath);
  if (!list) return { ok: false, error: "api.unsupportedResource" };

  const sample = list[0] as Record<string, unknown> | undefined;
  const defaults = templateDefaults(apiPath, sample);
  const idPrefix = apiPath === "system-users" ? "su" : apiPath.replace(/[^a-z]/gi, "").slice(0, 3);
  const id = String(body.id ?? `${idPrefix}${Date.now()}`);

  const record: Record<string, unknown> = {
    ...defaults,
    ...body,
    id,
  };

  if (apiPath === "org-units") {
    try {
      linkOrg(db, record);
      finalizeOrgUnit(db, record);
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "api.invalidOrgUnit" };
    }
  } else if (apiPath === "employees") {
    linkOrg(db, record);
    const nationalId = typeof record.nationalId === "string" ? record.nationalId : "";
    const nationalError = validateEmployeeNationalId(db, nationalId);
    if (nationalError) return { ok: false, error: nationalError };
    if (record.isActive === undefined) {
      record.isActive = record.status !== "resigned";
    }
  }
  else if (apiPath === "system-users") linkSystemUser(db, record);
  else linkEmployee(db, record);
  if (apiPath === "positions") {
    linkOrg(db, record);
    syncPositionGradeFromJobGrade(db, record);
    if (record.grade === undefined || record.grade === null) record.grade = "";
  } else if (apiPath === "job-titles") {
    const jobGradeId = typeof record.jobGradeId === "string" ? record.jobGradeId.trim() : "";
    if (!jobGradeId) return { ok: false, error: "api.jobGradeRequired" };
    if (!db.jobGrades.some((g) => g.id === jobGradeId)) {
      return { ok: false, error: "api.unknownJobGrade" };
    }
    record.jobGradeId = jobGradeId;
    if (record.description === undefined || record.description === null) record.description = "";
  }

  if (apiPath === "system-users") {
    const username = String(record.username ?? "").trim();
    if (!username) return { ok: false, error: "api.usernameRequired" };
    const taken = list.some((row) => String(row.username).toLowerCase() === username.toLowerCase());
    if (taken) return { ok: false, error: "api.usernameExists" };
    if (!record.name || String(record.name).trim() === "") record.name = username;
    const password = String(record.password ?? "").trim();
    if (!password) return { ok: false, error: "api.passwordRequired" };
    if (password.length < 8) return { ok: false, error: "api.passwordMinLength" };
    record.password = password;
    const email = String(record.email ?? "").trim();
    if (!email) record.email = `${username}@balitex.local`;
  }

  const hasCode = sample ? "code" in sample : "code" in body;
  if (apiPath === "employees") {
    record.code = nextCode(apiPath, list.length, list);
  } else if (hasCode && usesCatalogCodeConvention(apiPath)) {
    record.code = nextCode(apiPath, list.length, list);
  } else if (hasCode && (!record.code || String(record.code).trim() === "")) {
    record.code = nextCode(apiPath, list.length, list);
  } else {
    normalizeCatalogCode(apiPath, record);
  }

  if (!record.name && sample && "name" in sample && apiPath !== "system-users") {
    record.name = `New record ${list.length + 1}`;
  }

  list.unshift(record);

  db.auditLogs.unshift({
    id: `log${Date.now()}`,
    at: new Date().toISOString(),
    user: "audit.demoUser",
    action: "recordCreated",
    entity: auditEntity(record, id),
  });

  return { ok: true, record };
}

export function updateMockRecord(
  db: MockDatabase,
  apiPath: string,
  id: string,
  body: Record<string, unknown>,
): { ok: true; record: Record<string, unknown> } | { ok: false; error: string } {
  const list = getCollection(db, apiPath);
  if (!list) return { ok: false, error: "api.unsupportedResource" };

  const idx = list.findIndex((row) => row.id === id);
  if (idx === -1) return { ok: false, error: "api.recordNotFound" };

  const prev = list[idx];
  const rest = { ...body };
  delete rest.id;
  const record: Record<string, unknown> = { ...prev, ...rest, id: prev.id };
  const prevName = apiPath === "org-units" ? String(prev.name ?? "") : "";
  if (apiPath === "org-units") {
    try {
      linkOrg(db, record);
      finalizeOrgUnit(db, record);
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : "api.invalidOrgUnit" };
    }
    const nextName = String(record.name ?? "");
    if (prevName && nextName && prevName !== nextName) {
      syncUnitDenormalizedName(db, String(record.id), nextName);
    }
  } else if (apiPath === "employees") {
    linkOrg(db, record);
    const nationalId = typeof record.nationalId === "string" ? record.nationalId : "";
    const nationalError = validateEmployeeNationalId(db, nationalId, id);
    if (nationalError) return { ok: false, error: nationalError };
    if (record.isActive === undefined) {
      record.isActive = record.status !== "resigned";
    }
  } else if (apiPath === "positions") {
    linkOrg(db, record);
    syncPositionGradeFromJobGrade(db, record);
    if (record.grade === undefined || record.grade === null) record.grade = "";
  } else if (apiPath === "job-titles") {
    const jobGradeId = typeof record.jobGradeId === "string" ? record.jobGradeId.trim() : "";
    if (!jobGradeId) return { ok: false, error: "api.jobGradeRequired" };
    if (!db.jobGrades.some((g) => g.id === jobGradeId)) {
      return { ok: false, error: "api.unknownJobGrade" };
    }
    record.jobGradeId = jobGradeId;
    if (record.description === undefined || record.description === null) record.description = "";
  }
  if (apiPath === "system-users") {
    record.username = String(prev.username ?? record.username ?? "");
    const username = String(record.username ?? "").trim();
    if (!username) return { ok: false, error: "api.usernameRequired" };
    const taken = list.some((row, rowIdx) => rowIdx !== idx && String(row.username).toLowerCase() === username.toLowerCase());
    if (taken) return { ok: false, error: "api.usernameExists" };
    if (!record.password || String(record.password).trim() === "") record.password = String(prev.password ?? DEMO_SYSTEM_PASSWORD);
    linkSystemUser(db, record);
  } else if (apiPath !== "employees") linkEmployee(db, record);
  if (usesCatalogCodeConvention(apiPath)) {
    record.code = prev.code;
  } else {
    normalizeCatalogCode(apiPath, record);
  }
  list[idx] = record;

  db.auditLogs.unshift({
    id: `log${Date.now()}`,
    at: new Date().toISOString(),
    user: "audit.demoUser",
    action: "recordUpdated",
    entity: auditEntity(record, id),
  });

  return { ok: true, record };
}

export function deleteMockRecord(
  db: MockDatabase,
  apiPath: string,
  id: string,
): { ok: true } | { ok: false; error: string } {
  const list = getCollection(db, apiPath);
  if (!list) return { ok: false, error: "api.unsupportedResource" };

  const idx = list.findIndex((row) => row.id === id);
  if (idx === -1) return { ok: false, error: "api.recordNotFound" };

  const removed = list[idx];

  if (apiPath === "org-units") {
    const unitId = String(removed.id);
    const activeChildren = db.orgUnits.filter((u) => u.parentId === unitId && u.status !== "inactive");
    if (activeChildren.length) {
      return {
        ok: false,
        error: `api.cannotDeactivateChildUnits:${activeChildren.length}`,
      };
    }
    const activePositions = db.positions.filter((p) => p.orgUnitId === unitId && p.status !== "inactive");
    if (activePositions.length) {
      return {
        ok: false,
        error: `api.cannotDeactivatePositions:${activePositions.length}`,
      };
    }
    const unit = list[idx] as Record<string, unknown>;
    unit.status = "inactive";
    db.auditLogs.unshift({
      id: `log${Date.now()}`,
      at: new Date().toISOString(),
      user: "audit.demoUser",
      action: "recordUpdated",
      entity: auditEntity(unit, id),
    });
    return { ok: true };
  }

  if (apiPath === "job-grades") {
    const gradeId = String(removed.id);
    if (db.positions.some((p) => p.jobGradeId === gradeId)) {
      return { ok: false, error: "api.cannotDeleteJobGradePositions" };
    }
    if (db.jobTitles.some((t) => t.jobGradeId === gradeId)) {
      return { ok: false, error: "api.cannotDeleteJobGradeTitles" };
    }
  }

  if (apiPath === "employee-documents") {
    list.splice(idx, 1);
    db.auditLogs.unshift({
      id: `log${Date.now()}`,
      at: new Date().toISOString(),
      user: "audit.demoUser",
      action: "recordDeleted",
      entity: auditEntity(removed, id),
    });
    return { ok: true };
  }

  list.splice(idx, 1);

  db.auditLogs.unshift({
    id: `log${Date.now()}`,
    at: new Date().toISOString(),
    user: "audit.demoUser",
    action: "recordDeleted",
    entity: auditEntity(removed, id),
  });

  return { ok: true };
}
