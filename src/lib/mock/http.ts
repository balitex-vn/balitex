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
    "job-titles": db.jobTitles,
    "contract-types": db.contractTypes,
    "education-levels": db.educationLevels,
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

function filterByJobGradeId(rows: unknown[], jobGradeId: string | null): unknown[] {
  if (!jobGradeId) return rows;
  return rows.filter((row) => isRecord(row) && matchCsvField(row, "jobGradeId", jobGradeId));
}

function enrichJobTitleRows(rows: unknown[], db: ReturnType<typeof mockDb.get>): unknown[] {
  return rows.map((row) => {
    if (!isRecord(row)) return row;
    const grade = db.jobGrades.find((g) => g.id === row.jobGradeId);
    return {
      ...row,
      jobGradeName: grade?.name ?? "",
      jobGradeRankOrder: grade?.rankOrder ?? null,
    };
  });
}

function isRecord(row: unknown): row is Record<string, unknown> {
  return row != null && typeof row === "object";
}

function foldViSimple(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

function matchCsvField(row: Record<string, unknown>, field: string, param: string | null) {
  if (!param) return true;
  const values = param.split(",").filter(Boolean);
  return values.includes(String(row[field] ?? ""));
}

const CATALOG_COLLECTIONS = new Set([
  "job-grades",
  "job-titles",
  "shifts",
  "contract-types",
  "education-levels",
]);

function parseListSortParam(raw: string | null): { field: string; desc: boolean } | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("-")) return { field: trimmed.slice(1), desc: true };
  if (trimmed.startsWith("+")) return { field: trimmed.slice(1), desc: false };
  return { field: trimmed, desc: false };
}

function compareListSortValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  const aEmpty = a == null || a === "";
  const bEmpty = b == null || b === "";
  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1;
  if (bEmpty) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  const as = String(a);
  const bs = String(b);
  const ad = Date.parse(as);
  const bd = Date.parse(bs);
  if (!Number.isNaN(ad) && !Number.isNaN(bd)) return ad - bd;
  return as.localeCompare(bs, undefined, { numeric: true });
}

function resolveListSortField(collection: string, field: string): string {
  if (collection === "job-titles" && field === "jobGradeId") return "jobGradeRankOrder";
  return field;
}

function applyListSort(rows: unknown[], sortParam: string | null, collection?: string): unknown[] {
  const parsed = parseListSortParam(sortParam);
  if (!parsed) return rows;
  const { field, desc } = parsed;
  const sortField = collection ? resolveListSortField(collection, field) : field;
  return [...rows].sort((left, right) => {
    if (!isRecord(left) || !isRecord(right)) return 0;
    let cmp = compareListSortValues(left[sortField], right[sortField]);
    if (desc) cmp = -cmp;
    return cmp;
  });
}

function applyListQueryFilters(rows: unknown[], collection: string, query: URLSearchParams): unknown[] {
  let out = rows;
  if (CATALOG_COLLECTIONS.has(collection) && query.get("activeOnly") === "true") {
    out = out.filter((row) => isRecord(row) && row.status !== "inactive");
  }
  if (collection === "org-units") {
    const type = query.get("type");
    if (type) {
      out = out.filter((row) => isRecord(row) && matchCsvField(row, "type", type));
    }
    const segment = query.get("segment");
    if (segment) {
      out = out.filter((row) => isRecord(row) && matchCsvField(row, "segment", segment));
    }
  }
  if (collection === "employees") {
    if (query.get("activeOnly") === "true") {
      out = out.filter(
        (row) =>
          isRecord(row) &&
          row.isActive !== false &&
          String(row.status ?? "") !== "resigned",
      );
    }
    const status = query.get("status");
    if (status) {
      const statuses = status.split(",").filter(Boolean);
      out = out.filter((row) => isRecord(row) && statuses.includes(String(row.status ?? "")));
    }
    const gender = query.get("gender");
    if (gender) {
      out = out.filter((row) => isRecord(row) && matchCsvField(row, "gender", gender));
    }
    const department = query.get("department");
    if (department) {
      out = out.filter((row) => isRecord(row) && matchCsvField(row, "department", department));
    }
    const orgUnitId = query.get("orgUnitId");
    if (orgUnitId) {
      out = out.filter((row) => isRecord(row) && matchCsvField(row, "orgUnitId", orgUnitId));
    }
    const position = query.get("position");
    if (position) {
      const positions = position.split(",").filter(Boolean);
      out = out.filter(
        (row) =>
          isRecord(row) &&
          (positions.includes(String(row.position ?? "")) ||
            positions.includes(String(row.jobTitleName ?? ""))),
      );
    }
    const q = query.get("q")?.trim();
    if (q) {
      const needle = foldViSimple(q);
      out = out.filter((row) => {
        if (!isRecord(row)) return false;
        const code = foldViSimple(String(row.code ?? ""));
        const name = foldViSimple(String(row.name ?? ""));
        return code.includes(needle) || name.includes(needle);
      });
    }
  }
  return out;
}

function paginateList(rows: unknown[], query: URLSearchParams): unknown {
  const hasPaging = query.has("page") || query.has("pageSize");
  if (!hasPaging) return rows;

  const page = Math.max(1, Number(query.get("page")) || 1);
  const pageSize = Math.min(500, Math.max(1, Number(query.get("pageSize")) || 20));
  const total = rows.length;
  const start = (page - 1) * pageSize;
  const data = rows.slice(start, start + pageSize);

  return {
    error: null,
    message: "success",
    data,
    page: { number: page, size: pageSize, total },
  };
}

function successBody<T>(data: T): { error: null; message: "success"; data: T } {
  return { error: null, message: "success", data };
}

export function handleMockApi(
  method: string,
  path: string[],
  body: Record<string, unknown> = {},
  query: URLSearchParams = new URLSearchParams(),
): MockApiResult {
  if (method === "POST" && path[0] === "_dev" && path[1] === "reset-mock") {
    mockDb.reset();
    return { status: 200, body: { ok: true, reloaded: true } };
  }

  const db = mockDb.get();
  const map = resourceMap(db);
  const key = path[0];

  if (method === "GET") {
    if (path.length === 0) {
      return { status: 200, body: { resources: Object.keys(map) } };
    }
    if (key === "health") {
      return {
        status: 200,
        body: { status: "ok", mock: true, mockDataVersion: mockDb.version },
      };
    }
    const data = map[key as keyof typeof map];
    if (data === undefined) {
      return { status: 404, body: { error: "Not found" } };
    }
    if (Array.isArray(data)) {
      let rows = data as unknown[];
      if (key === "job-titles") {
        rows = enrichJobTitleRows(rows, db);
        rows = filterByJobGradeId(rows, query.get("jobGradeId"));
      } else if (key === "positions") {
        rows = filterByJobGradeId(rows, query.get("jobGradeId"));
      }
      rows = applyListQueryFilters(rows, key, query);
      rows = applyListSort(rows, query.get("sort"), key);
      return { status: 200, body: paginateList(rows, query) };
    }
    return { status: 200, body: successBody(data) };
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
      return { status: 400, body: { error: "api.missingRecordId" } };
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
      return { status: 400, body: { error: "api.missingRecordId" } };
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