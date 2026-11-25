import type { MockDatabase } from "./seed";

/** API path segment → field on in-memory mock DB (array collections only). */
export const crudCollections: Record<string, keyof MockDatabase> = {
  employees: "employees",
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
  positions: "CD",
  shifts: "CA",
  "leave-requests": "NP",
};

function nextCode(apiPath: string, count: number): string {
  if (apiPath === "employees") return `NV${String(count + 1).padStart(4, "0")}`;
  const prefix = codePrefixes[apiPath] ?? "REC";
  const year = new Date().getFullYear();
  return `${prefix}-${year}-${String(count + 1).padStart(4, "0")}`;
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
      else if (key === "active") base[key] = true;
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

  return base;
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

function linkOrg(db: MockDatabase, record: Record<string, unknown>) {
  if (typeof record.department === "string" && !record.orgUnitId) {
    const unit = db.orgUnits.find((item) => item.name === record.department);
    if (unit) record.orgUnitId = unit.id;
  }
  if (typeof record.position === "string" && !record.positionId) {
    const position = db.positions.find((item) => item.name === record.position);
    if (position) record.positionId = position.id;
  }
  if (typeof record.parentName === "string" && record.parentName && !record.parentId) {
    const parent = db.orgUnits.find((item) => item.name === record.parentName);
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
  if (!list) return { ok: false, error: "Không hỗ trợ thao tác trên tài nguyên này" };

  const sample = list[0] as Record<string, unknown> | undefined;
  const defaults = templateDefaults(apiPath, sample);
  const id = String(body.id ?? `${apiPath.replace(/[^a-z]/gi, "").slice(0, 3)}${Date.now()}`);

  const record: Record<string, unknown> = {
    ...defaults,
    ...body,
    id,
  };

  if (apiPath === "employees") linkOrg(db, record);
  else linkEmployee(db, record);
  if (apiPath === "org-units") linkOrg(db, record);

  const hasCode = sample ? "code" in sample : "code" in body;
  if (hasCode && (!record.code || String(record.code).trim() === "")) {
    record.code = nextCode(apiPath, list.length);
  }

  if (!record.name && sample && "name" in sample) {
    record.name = `Bản ghi mới ${list.length + 1}`;
  }

  list.unshift(record);

  db.auditLogs.unshift({
    id: `log${Date.now()}`,
    at: new Date().toISOString(),
    user: "Người dùng demo",
    action: "Tạo mới",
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
  if (!list) return { ok: false, error: "Không hỗ trợ thao tác trên tài nguyên này" };

  const idx = list.findIndex((row) => row.id === id);
  if (idx === -1) return { ok: false, error: "Không tìm thấy bản ghi" };

  const prev = list[idx];
  const { id: _ignored, ...rest } = body;
  const record: Record<string, unknown> = { ...prev, ...rest, id: prev.id };
  if (apiPath === "employees" || apiPath === "org-units") linkOrg(db, record);
  if (apiPath !== "employees") linkEmployee(db, record);
  list[idx] = record;

  db.auditLogs.unshift({
    id: `log${Date.now()}`,
    at: new Date().toISOString(),
    user: "Người dùng demo",
    action: "Cập nhật",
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
  if (!list) return { ok: false, error: "Không hỗ trợ thao tác trên tài nguyên này" };

  const idx = list.findIndex((row) => row.id === id);
  if (idx === -1) return { ok: false, error: "Không tìm thấy bản ghi" };

  const removed = list[idx];
  list.splice(idx, 1);

  db.auditLogs.unshift({
    id: `log${Date.now()}`,
    at: new Date().toISOString(),
    user: "Người dùng demo",
    action: "Xóa",
    entity: auditEntity(removed, id),
  });

  return { ok: true };
}
