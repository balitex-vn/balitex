import { createMockRecord, crudCollections, deleteMockRecord, updateMockRecord } from "./crud.js";
import { buildDashboard } from "./seed.js";
import { mockDb } from "./store.js";

export type MockApiResult = {
  status: number;
  body: unknown;
};

function resourceMap(db: ReturnType<typeof mockDb.get>) {
  return {
    employees: db.employees,
    "employee-documents": db.employeeDocuments,
    "job-grades": db.jobGrades,
    "system-users": db.systemUsers,
    "org-units": db.orgUnits,
    positions: db.positions,
    shifts: db.shifts,
    punches: db.punches,
    workdays: db.workdays,
    "leave-requests": db.leaveRequests,
    "leave-balances": db.leaveBalances,
    assignments: db.assignments,
    reviews: db.reviews,
    "audit-logs": db.auditLogs,
    dashboard: buildDashboard(db),
  } as const;
}

export function handleMockApi(method: string, path: string[], body: Record<string, unknown> = {}): MockApiResult {
  const db = mockDb.get();
  const map = resourceMap(db);
  const key = path[0];

  if (method === "GET") {
    if (path.length === 0) {
      return { status: 200, body: { resources: Object.keys(map) } };
    }
    if (key === "health") {
      return { status: 200, body: { status: "ok", mock: true } };
    }
    const data = map[key as keyof typeof map];
    if (data === undefined) {
      return { status: 404, body: { error: "Not found" } };
    }
    return { status: 200, body: data };
  }

  if (method === "POST") {
    const collection = path[0];
    if (path.length === 1 && collection && crudCollections[collection]) {
      const result = createMockRecord(db, collection, body);
      if (!result.ok) {
        return { status: 400, body: { error: result.error } };
      }
      return { status: 201, body: result.record };
    }
    return { status: 404, body: { error: "Not found" } };
  }

  if (method === "PATCH") {
    if (path.length < 2) {
      return { status: 400, body: { error: "Thiếu id bản ghi" } };
    }
    const [collection, id] = path;
    if (!crudCollections[collection]) {
      return { status: 404, body: { error: "Not found" } };
    }
    const result = updateMockRecord(db, collection, id, body);
    if (!result.ok) {
      return { status: 404, body: { error: result.error } };
    }
    return { status: 200, body: result.record };
  }

  if (method === "DELETE") {
    if (path.length < 2) {
      return { status: 400, body: { error: "Thiếu id bản ghi" } };
    }
    const [collection, id] = path;
    if (!crudCollections[collection]) {
      return { status: 404, body: { error: "Not found" } };
    }
    const result = deleteMockRecord(db, collection, id);
    if (!result.ok) {
      return { status: 404, body: { error: result.error } };
    }
    return { status: 200, body: { ok: true } };
  }

  return { status: 405, body: { error: "Method not allowed" } };
}