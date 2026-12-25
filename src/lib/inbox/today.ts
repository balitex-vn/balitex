/**
 * "Hôm nay · Cần xử lý" — derives the dashboard inbox from the existing mock resources.
 * Pure functions only: no backend fields are invented; anything estimated is flagged where it is computed.
 */
import type { AuditLog, Employee, LeaveBalance, LeaveRequest, Workday } from "@/lib/mock/seed";
import type { OrgUnit } from "@/lib/org/types";

/**
 * TODO(M04 config): probation length is not stored on the employee record yet.
 * Estimated as 60 days (Bộ luật Lao động 2019, Điều 25 — max for roles needing college-level skills).
 */
export const PROBATION_DAYS = 60;
/** Probation endings within this many days show under "Sắp đến hạn". */
export const DUE_WINDOW_DAYS = 14;

export type InboxGroupId = "approvals" | "attendance" | "due" | "fyi" | "done";
export type InboxViewId = "all" | Exclude<InboxGroupId, "done"> | "done";

export type InboxItem =
  | { id: string; group: "approvals" | "done"; kind: "leave"; request: LeaveRequest }
  | { id: string; group: "attendance"; kind: "absent"; workday: Workday }
  | { id: string; group: "attendance"; kind: "late"; workdays: Workday[] }
  | { id: string; group: "due"; kind: "probation"; employee: Employee; endDate: string; daysLeft: number }
  | { id: string; group: "fyi"; kind: "activity"; log: AuditLog };

export type TodaySource = {
  asOf: string;
  employees: Employee[];
  orgUnits: OrgUnit[];
  workdays: Workday[];
  leaveRequests: LeaveRequest[];
  leaveBalances: LeaveBalance[];
  activity: AuditLog[];
};

/* ---------- dates ---------- */

const DAY_MS = 86_400_000;
export function parseDay(date: string) {
  return Date.parse(`${date.slice(0, 10)}T00:00:00Z`);
}
export function addDays(date: string, days: number) {
  return new Date(parseDay(date) + days * DAY_MS).toISOString().slice(0, 10);
}
export function diffDays(from: string, to: string) {
  return Math.round((parseDay(to) - parseDay(from)) / DAY_MS);
}
/** dd/mm */
export function shortDate(date: string) {
  return `${date.slice(8, 10)}/${date.slice(5, 7)}`;
}
/** dd/mm/yyyy */
export function longDate(date: string) {
  return `${date.slice(8, 10)}/${date.slice(5, 7)}/${date.slice(0, 4)}`;
}
const viDow = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const viDowLong = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
const enDow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const enDowLong = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export function weekday(date: string, locale: string, long = false) {
  const d = new Date(parseDay(date)).getUTCDay();
  if (locale === "en") return (long ? enDowLong : enDow)[d];
  return (long ? viDowLong : viDow)[d];
}
/** "today" | "tomorrow" | "on dd/mm" relative to asOf. */
export function relativeDayKind(asOf: string, date: string): { kind: "today" | "tomorrow" | "date"; date: string } {
  const diff = diffDays(asOf, date);
  if (diff === 0) return { kind: "today", date: shortDate(date) };
  if (diff === 1) return { kind: "tomorrow", date: shortDate(date) };
  return { kind: "date", date: shortDate(date) };
}
export function overlaps(request: Pick<LeaveRequest, "fromDate" | "toDate">, date: string) {
  return request.fromDate <= date && date <= request.toDate;
}

/* ---------- org ---------- */

/** Site label: "NM1" for factory units (division code NM-01), null for the office block. */
export function siteOf(orgUnitId: string, orgUnits: OrgUnit[]): string | null {
  const byId = new Map(orgUnits.map((u) => [u.id, u]));
  let cur = byId.get(orgUnitId);
  let guard = 0;
  while (cur && guard++ < 10) {
    if (cur.type === "division") {
      const m = /^NM-?0*(\d+)$/i.exec(cur.code);
      return m ? `NM${m[1]}` : null;
    }
    cur = cur.parentId ? byId.get(cur.parentId) : undefined;
  }
  return null;
}

/** "Chuyền may 01 · NM1" (or "Phòng Nhân sự · Văn phòng"). */
export function unitLabel(row: { orgUnitId: string; department: string }, orgUnits: OrgUnit[], officeLabel: string) {
  return `${row.department} · ${siteOf(row.orgUnitId, orgUnits) ?? officeLabel}`;
}

export function tenure(hireDate: string | null | undefined, asOf: string) {
  if (!hireDate) return { years: 0, months: 0 };
  const months = Math.max(0, Math.floor(diffDays(hireDate, asOf) / 30.44));
  return { years: Math.floor(months / 12), months: months % 12 };
}

/* ---------- day snapshot ---------- */

export function daySnapshot(source: TodaySource) {
  const today = source.workdays.filter((w) => w.date === source.asOf && w.status !== "off" && w.status !== "holiday");
  const present = today.filter((w) => w.status === "present");
  const onLeave = today.filter((w) => w.status === "leave");
  const absent = today.filter((w) => w.status === "absent");
  const late = present.filter((w) => w.lateMinutes > 0);
  const otMinutes = today.reduce((sum, w) => sum + (w.otMinutes ?? 0), 0);
  const headcount = source.employees.filter((e) => e.status !== "resigned").length;
  return { today, present, onLeave, absent, late, otMinutes, headcount, scheduled: today.length };
}

/** Per-unit attendance today, for the "Nhịp chuyền hôm nay" widget (sewing lines first). */
export function linePulse(source: TodaySource, officeLabel: string) {
  const { today } = daySnapshot(source);
  const byUnit = new Map<string, { label: string; present: number; total: number; line: boolean }>();
  for (const w of today) {
    const entry = byUnit.get(w.orgUnitId) ?? {
      label: unitLabel(w, source.orgUnits, officeLabel),
      present: 0,
      total: 0,
      line: /chuyền/i.test(w.department),
    };
    entry.total += 1;
    if (w.status === "present") entry.present += 1;
    byUnit.set(w.orgUnitId, entry);
  }
  return [...byUnit.values()].sort((a, b) => Number(b.line) - Number(a.line) || a.label.localeCompare(b.label, "vi"));
}

/* ---------- inbox ---------- */

export function buildInbox(source: TodaySource): InboxItem[] {
  const { asOf } = source;
  const items: InboxItem[] = [];

  // Cần duyệt — submitted leave requests, earliest first.
  const pending = source.leaveRequests
    .filter((r) => r.status === "submitted")
    .sort((a, b) => a.fromDate.localeCompare(b.fromDate) || a.code.localeCompare(b.code));
  for (const request of pending) items.push({ id: `leave:${request.id}`, group: "approvals", kind: "leave", request });

  // Bất thường chấm công — absent with no covering leave request, then one grouped "late" item.
  const { absent, late } = daySnapshot(source);
  for (const workday of absent) {
    const covered = source.leaveRequests.some(
      (r) => r.employeeId === workday.employeeId && (r.status === "approved" || r.status === "submitted") && overlaps(r, asOf),
    );
    if (!covered) items.push({ id: `absent:${workday.id}`, group: "attendance", kind: "absent", workday });
  }
  if (late.length) {
    items.push({
      id: `late:${asOf}`,
      group: "attendance",
      kind: "late",
      workdays: [...late].sort((a, b) => b.lateMinutes - a.lateMinutes || a.employeeName.localeCompare(b.employeeName, "vi")),
    });
  }

  // Sắp đến hạn — probation endings (estimated, see PROBATION_DAYS).
  for (const employee of source.employees) {
    if (employee.status !== "probation" || !employee.hireDate) continue;
    const endDate = addDays(employee.hireDate, PROBATION_DAYS);
    const daysLeft = diffDays(asOf, endDate);
    if (daysLeft >= 0 && daysLeft <= DUE_WINDOW_DAYS) {
      items.push({ id: `probation:${employee.id}`, group: "due", kind: "probation", employee, endDate, daysLeft });
    }
  }

  // Để biết — recent activity from the audit log.
  for (const log of source.activity.slice(0, 5)) items.push({ id: `activity:${log.id}`, group: "fyi", kind: "activity", log });

  // Đã xử lý — decided leave requests, most recent first.
  const decided = source.leaveRequests
    .filter((r) => r.status === "approved" || r.status === "rejected")
    .sort((a, b) => b.fromDate.localeCompare(a.fromDate));
  for (const request of decided) items.push({ id: `done:${request.id}`, group: "done", kind: "leave", request });

  return items;
}

export const actionableGroups: InboxGroupId[] = ["approvals", "attendance", "due"];

export function itemsForView(items: InboxItem[], view: InboxViewId) {
  if (view === "all") return items.filter((i) => i.group !== "done");
  return items.filter((i) => i.group === view);
}

export function viewCounts(items: InboxItem[]) {
  const count = (g: InboxGroupId) => items.filter((i) => i.group === g).length;
  return {
    all: items.filter((i) => actionableGroups.includes(i.group)).length,
    approvals: count("approvals"),
    attendance: count("attendance"),
    due: count("due"),
    fyi: count("fyi"),
    done: count("done"),
  } satisfies Record<InboxViewId, number>;
}

/* ---------- preview helpers ---------- */

export type WeekDot = { date: string; status: "present" | "late" | "absent" | "leave" | "off" | "request" };

/** Last 7 calendar days up to `until` for one employee (the requested day is marked "request"). */
export function weekDots(source: TodaySource, employeeId: string, until: string, requestDates: string[] = []): WeekDot[] {
  const rows = new Map(source.workdays.filter((w) => w.employeeId === employeeId).map((w) => [w.date, w]));
  const dots: WeekDot[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = addDays(until, -i);
    if (requestDates.includes(date)) {
      dots.push({ date, status: "request" });
      continue;
    }
    const w = rows.get(date);
    if (!w || w.status === "off" || w.status === "holiday") dots.push({ date, status: "off" });
    else if (w.status === "present") dots.push({ date, status: w.lateMinutes > 0 ? "late" : "present" });
    else dots.push({ date, status: w.status });
  }
  return dots;
}

export function sickCountThisYear(source: TodaySource, request: LeaveRequest) {
  const year = source.asOf.slice(0, 4);
  return source.leaveRequests.filter(
    (r) =>
      r.employeeId === request.employeeId &&
      r.id !== request.id &&
      r.type === "sick" &&
      r.status === "approved" &&
      r.fromDate.startsWith(year),
  ).length;
}

export type ImpactRow =
  | { kind: "requesting"; employee: Employee }
  | { kind: "leave"; employee: Employee }
  | { kind: "pending"; employee: Employee }
  | { kind: "expected"; employee: Employee; shiftName: string };

/**
 * Who in the same unit would be present on the first requested day if this request is approved.
 * Derived from employees + other leave requests + each member's latest known shift (no roster data exists yet).
 */
export function lineImpact(source: TodaySource, request: LeaveRequest) {
  const date = request.fromDate;
  const members = source.employees.filter((e) => e.orgUnitId === request.orgUnitId && e.status !== "resigned");
  const latestShift = (employeeId: string) =>
    source.workdays
      .filter((w) => w.employeeId === employeeId && w.shiftName)
      .sort((a, b) => b.date.localeCompare(a.date))[0]?.shiftName ?? "";
  const rows: ImpactRow[] = members.map((employee) => {
    if (employee.id === request.employeeId) return { kind: "requesting", employee };
    const other = source.leaveRequests.find(
      (r) => r.employeeId === employee.id && r.id !== request.id && overlaps(r, date) && (r.status === "approved" || r.status === "submitted"),
    );
    if (other) return other.status === "approved" ? { kind: "leave", employee } : { kind: "pending", employee };
    return { kind: "expected", employee, shiftName: latestShift(employee.id) };
  });
  const order = { requesting: 0, leave: 1, pending: 2, expected: 3 } as const;
  rows.sort((a, b) => order[a.kind] - order[b.kind] || a.employee.name.localeCompare(b.employee.name, "vi"));
  const present = rows.filter((r) => r.kind === "expected").length;
  return { date, rows, present, total: members.length };
}

/** Given name for the greeting: last word of a Vietnamese full name. */
export function givenName(fullName: string) {
  const parts = fullName.trim().split(/\s+/);
  return parts[parts.length - 1] ?? fullName;
}
