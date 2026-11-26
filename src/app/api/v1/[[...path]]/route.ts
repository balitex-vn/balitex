import { NextRequest, NextResponse } from "next/server";
import { createMockRecord, crudCollections, deleteMockRecord, updateMockRecord } from "@/lib/mock/crud";
import { buildDashboard } from "@/lib/mock/seed";
import { mockDb } from "@/lib/mock/store";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> },
) {
  const { path = [] } = await ctx.params;
  const db = mockDb.get();
  const key = path[0];

  const map: Record<string, unknown> = {
    employees: db.employees,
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
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const db = mockDb.get();
  const collection = path[0];

  if (path.length === 1 && collection && crudCollections[collection]) {
    const result = createMockRecord(db, collection, body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json(result.record, { status: 201 });
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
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
