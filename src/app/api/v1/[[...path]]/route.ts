import { NextRequest, NextResponse } from "next/server";
import {
  createMockRecord,
  crudCollections,
  deleteMockRecord,
  updateMockRecord,
} from "@/lib/mock/crud";
import { mockDb } from "@/lib/mock/store";
import { applyWorkflowAction } from "@/lib/mock/workflow";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> },
) {
  const { path = [] } = await ctx.params;
  const db = mockDb.get();
  const key = path[0];

  const map: Record<string, unknown> = {
    customers: db.customers,
    suppliers: db.suppliers,
    styles: db.styles,
    warehouses: db.warehouses,
    lines: db.lines,
    "qc-defects": db.qcDefects,
    "sales-orders": db.salesOrders,
    mo: db.manufacturingOrders,
    pr: db.purchaseRequests,
    po: db.purchaseOrders,
    receipts: db.receipts,
    issues: db.issues,
    stock: db.stock,
    employees: db.employees,
    attendance: db.attendance,
    "production-reports": db.productionReports,
    qc: db.qcInspections,
    bom: db.bom,
    "fg-receipts": db.fgReceipts,
    shipments: db.shipments,
    contracts: db.contracts,
    machines: db.machines,
    maintenance: db.maintenance,
    invoices: db.invoices,
    capa: db.capa,
    "audit-logs": db.auditLogs,
    documents: db.documents,
    config: db.config,
    dashboard: {
      productionToday: 800,
      lateOrders: 1,
      lowStock: db.stock.filter((s) => s.qty < s.minQty).length,
      overduePo: 0,
      defectRate: 1.2,
      productionSeries: [
        { day: "T2", qty: 620 },
        { day: "T3", qty: 710 },
        { day: "T4", qty: 685 },
        { day: "T5", qty: 740 },
        { day: "T6", qty: 800 },
        { day: "T7", qty: 420 },
        { day: "CN", qty: 0 },
      ],
      moList: db.manufacturingOrders.map((m) => ({
        code: m.code,
        progress: m.progress,
        dueDate: m.dueDate,
        lineId: m.lineId,
      })),
      recentActivity: db.auditLogs.slice(0, 8),
    },
    traceability: {
      lot: "LOT-V-102",
      mo: "MO-2025-0001",
      cartons: ["CTN-001"],
    },
  };

  if (path.length === 0) {
    return NextResponse.json({ resources: Object.keys(map) });
  }

  if (key === "health") {
    return NextResponse.json({ status: "ok", mock: true });
  }

  const data = map[key];
  if (data === undefined) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> },
) {
  const { path = [] } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  const db = mockDb.get();

  if (path[0] === "production-reports") {
    const report = {
      id: `prod${db.productionReports.length + 1}`,
      moId: body.moId,
      lineId: body.lineId,
      date: body.date ?? new Date().toISOString().slice(0, 10),
      lines: body.lines ?? [],
    };
    db.productionReports.push(report);
    db.auditLogs.unshift({
      id: `log${db.auditLogs.length + 1}`,
      at: new Date().toISOString(),
      user: body.userName ?? "Trưởng chuyền",
      action: "Báo sản lượng",
      entity: body.moId ?? "MO",
    });
    return NextResponse.json(report, { status: 201 });
  }

  if (path[0] === "workflow") {
    const action = body.action === "reject" || body.action === "submit" ? body.action : "approve";
    const result = applyWorkflowAction(
      db,
      String(body.entity ?? ""),
      String(body.id ?? ""),
      action,
      String(body.userName ?? "Hệ thống"),
    );
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result.doc, { status: 200 });
  }

  const collection = path[0];
  if (path.length === 1 && collection && crudCollections[collection]) {
    const result = createMockRecord(db, collection, body as Record<string, unknown>);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result.record, { status: 201 });
  }

  return NextResponse.json({ ok: true, echo: body }, { status: 201 });
}

export async function PATCH(
  req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> },
) {
  const { path = [] } = await ctx.params;
  if (path.length < 2) {
    return NextResponse.json({ error: "Thiếu id bản ghi" }, { status: 400 });
  }

  const [collection, id] = path;
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const db = mockDb.get();

  if (!crudCollections[collection]) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const result = updateMockRecord(db, collection, id, body);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }
  return NextResponse.json(result.record);
}

export async function DELETE(
  _req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> },
) {
  const { path = [] } = await ctx.params;
  if (path.length < 2) {
    return NextResponse.json({ error: "Thiếu id bản ghi" }, { status: 400 });
  }

  const [collection, id] = path;
  const db = mockDb.get();

  if (!crudCollections[collection]) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const result = deleteMockRecord(db, collection, id);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}