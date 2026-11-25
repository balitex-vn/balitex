import type { MockDatabase } from "./seed";

/** API path segment → field on in-memory mock DB (array collections only). */
export const crudCollections: Record<string, keyof MockDatabase> = {
  customers: "customers",
  suppliers: "suppliers",
  styles: "styles",
  warehouses: "warehouses",
  lines: "lines",
  "qc-defects": "qcDefects",
  "sales-orders": "salesOrders",
  mo: "manufacturingOrders",
  pr: "purchaseRequests",
  po: "purchaseOrders",
  receipts: "receipts",
  issues: "issues",
  stock: "stock",
  employees: "employees",
  attendance: "attendance",
  "production-reports": "productionReports",
  qc: "qcInspections",
  bom: "bom",
  "fg-receipts": "fgReceipts",
  shipments: "shipments",
  contracts: "contracts",
  machines: "machines",
  maintenance: "maintenance",
  invoices: "invoices",
  capa: "capa",
  documents: "documents",
};

export function getCollection(db: MockDatabase, apiPath: string): Record<string, unknown>[] | null {
  const key = crudCollections[apiPath];
  if (!key) return null;
  const value = db[key];
  return Array.isArray(value) ? (value as Record<string, unknown>[]) : null;
}

const codePrefixes: Record<string, string> = {
  customers: "CUS",
  suppliers: "NCC",
  styles: "STY",
  warehouses: "KHO",
  lines: "CH",
  "qc-defects": "LOI",
  "sales-orders": "SO",
  mo: "MO",
  pr: "PR",
  po: "PO",
  receipts: "PN",
  issues: "PX",
  employees: "NV",
  contracts: "HD",
  machines: "MAY",
  maintenance: "BT",
  invoices: "HD",
  shipments: "XK",
  capa: "CAPA",
};

function nextCode(apiPath: string, count: number): string {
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
    for (const [k, v] of Object.entries(sample)) {
      if (Array.isArray(v)) base[k] = [];
      else if (v !== null && typeof v === "object") continue;
      else if (k === "status") base[k] = "draft";
      else if (k === "active") base[k] = true;
      else if (k === "paid") base[k] = false;
      else if (k === "progress") base[k] = 0;
      else if (k === "createdAt") base[k] = new Date().toISOString().slice(0, 10);
      else if (k === "approvals") {
        base[k] = [{ step: 1, role: "planning", action: "pending" }];
      }
    }
  }

  if (apiPath === "documents" && !base.refType) {
    base.refType = "generic";
    base.refId = "";
    base.name = "tai-lieu-moi.pdf";
  }

  if (apiPath === "attendance" && sample) {
    base.date = new Date().toISOString().slice(0, 10);
    base.shift = "ca1";
  }

  if (apiPath === "bom" && sample) {
    base.unit = "m";
    base.qtyPerUnit = 1;
  }

  if (apiPath === "stock" && sample) {
    base.minQty = 100;
    base.qty = 0;
  }

  if (apiPath === "capa" && sample) {
    base.status = "draft";
    base.dueDate = new Date().toISOString().slice(0, 10);
  }

  return base;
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

  const hasCode = sample ? "code" in sample : "code" in body;
  if (hasCode && (!record.code || String(record.code).trim() === "")) {
    record.code = nextCode(apiPath, list.length);
  }

  if (!record.name && sample && "name" in sample) {
    record.name = `Bản ghi mới ${list.length + 1}`;
  }

  list.push(record);

  db.auditLogs.unshift({
    id: `log${db.auditLogs.length + 1}`,
    at: new Date().toISOString(),
    user: "Người dùng demo",
    action: "Tạo mới",
    entity: String(record.code),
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

  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return { ok: false, error: "Không tìm thấy bản ghi" };

  const prev = list[idx];
  const { id: _ignored, ...rest } = body;
  const record: Record<string, unknown> = { ...prev, ...rest, id: prev.id };
  list[idx] = record;

  db.auditLogs.unshift({
    id: `log${db.auditLogs.length + 1}`,
    at: new Date().toISOString(),
    user: "Người dùng demo",
    action: "Cập nhật",
    entity: String(record.code ?? record.name ?? record.material ?? id),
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

  const idx = list.findIndex((r) => r.id === id);
  if (idx === -1) return { ok: false, error: "Không tìm thấy bản ghi" };

  const removed = list[idx];
  list.splice(idx, 1);

  db.auditLogs.unshift({
    id: `log${db.auditLogs.length + 1}`,
    at: new Date().toISOString(),
    user: "Người dùng demo",
    action: "Xóa",
    entity: String(removed.code ?? id),
  });

  return { ok: true };
}