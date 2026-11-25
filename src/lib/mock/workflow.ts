import type { MockDatabase } from "./seed";
import type { DocumentStatus } from "@/lib/schemas/common";

const entityMap: Record<string, keyof MockDatabase> = {
  pr: "purchaseRequests",
  po: "purchaseOrders",
  qc: "qcInspections",
  maintenance: "maintenance",
  shipments: "shipments",
  capa: "capa",
};

type DocRow = {
  id: string;
  code: string;
  status: DocumentStatus;
  approvals: { step: number; action: string; at?: string }[];
};

export function applyWorkflowAction(
  db: MockDatabase,
  entity: string,
  id: string,
  action: "approve" | "reject" | "submit",
  actorName: string,
) {
  const key = entityMap[entity];
  if (!key) return { ok: false as const, error: "Unknown entity" };

  const list = db[key] as unknown as DocRow[];
  const doc = list.find((d) => d.id === id);
  if (!doc) return { ok: false as const, error: "Not found" };

  if (action === "submit" && doc.status === "draft") {
    doc.status = "submitted";
  }
  if (action === "approve") {
    doc.status = "approved";
    doc.approvals = doc.approvals.map((s) =>
      s.action === "pending" ? { ...s, action: "approved", at: new Date().toISOString() } : s,
    );
  }
  if (action === "reject") {
    doc.status = "rejected";
  }

  db.auditLogs.unshift({
    id: `log${db.auditLogs.length + 1}`,
    at: new Date().toISOString(),
    user: actorName,
    action: action === "approve" ? "Duyệt" : action === "reject" ? "Từ chối" : "Trình duyệt",
    entity: doc.code,
  });

  return { ok: true as const, doc };
}