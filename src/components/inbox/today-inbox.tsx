"use client";

import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { subscribeApiResource } from "@/hooks/api-resource-events";
import { useApiResource } from "@/hooks/use-api-resource";
import { useCrudResource } from "@/hooks/use-crud-resource";
import { useOrgUnitTree } from "@/hooks/use-org-unit-tree";
import { isReleasedOfficePath } from "@/lib/auth/navigation";
import { can } from "@/lib/auth/permissions";
import { matchesScope } from "@/lib/auth/scope";
import { buildInbox, daySnapshot, viewCounts, type InboxItem, type TodaySource } from "@/lib/inbox/today";
import type { DashboardPayload, Employee, LeaveBalance, LeaveRequest, Workday } from "@/lib/mock/seed";
import type { OrgUnit } from "@/lib/org/types";
import { useAuthStore } from "@/stores/auth-store";

type TodayInboxValue = {
  enabled: boolean;
  loading: boolean;
  error: string | null;
  mutating: boolean;
  source: TodaySource | null;
  items: InboxItem[];
  counts: ReturnType<typeof viewCounts>;
  snapshot: ReturnType<typeof daySnapshot> | null;
  /** Approve / reject a submitted leave request through the existing leave-requests PATCH. */
  decide: (requestId: string, status: "approved" | "rejected") => Promise<boolean>;
  refresh: () => void;
};

const emptyCounts = { all: 0, approvals: 0, attendance: 0, due: 0, fyi: 0, done: 0 };
const TodayInboxContext = createContext<TodayInboxValue | null>(null);

/** Loads "Hôm nay" data once per office session; shared by the dashboard, the today sub-nav and the rail/tab badges. */
export function TodayInboxProvider({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const user = useAuthStore((s) => s.user);
  const onDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const enabled = Boolean(
    user && can(user.role, "dashboard.view") && isReleasedOfficePath("/dashboard") && onDashboard,
  );

  const employees = useApiResource<Employee[]>("employees?pageSize=100", { enabled });
  const orgTree = useOrgUnitTree({ enabled });
  const workdays = useApiResource<Workday[]>("workdays", { enabled });
  const balances = useApiResource<LeaveBalance[]>("leave-balances", { enabled });
  const dashboard = useApiResource<DashboardPayload>("dashboard", { enabled });
  const leave = useCrudResource("leave-requests", { enabled, toastOnLoadError: false });

  const loading = employees.loading || orgTree.loading || workdays.loading || balances.loading || dashboard.loading || leave.loading;
  const error = employees.error ?? workdays.error ?? balances.error ?? dashboard.error;

  const source = useMemo<TodaySource | null>(() => {
    if (!enabled || !employees.data || !workdays.data || !balances.data || !dashboard.data) return null;
    const units = orgTree.flat as unknown as OrgUnit[];
    const scoped = <T extends object>(rows: T[]) => rows.filter((row) => matchesScope(user, row as Record<string, unknown>, units));
    return {
      asOf: dashboard.data.asOf,
      employees: scoped(employees.data),
      orgUnits: units,
      workdays: scoped(workdays.data),
      leaveRequests: scoped(leave.rows as unknown as LeaveRequest[]),
      leaveBalances: scoped(balances.data),
      activity: dashboard.data.recentActivity ?? [],
    };
  }, [enabled, user, employees.data, orgTree.flat, workdays.data, balances.data, dashboard.data, leave.rows]);

  const items = useMemo(() => (source ? buildInbox(source) : []), [source]);
  const counts = useMemo(() => (source ? viewCounts(items) : emptyCounts), [source, items]);
  const snapshot = useMemo(() => (source ? daySnapshot(source) : null), [source]);

  const update = leave.update;
  const decide = useCallback(
    async (requestId: string, status: "approved" | "rejected") => {
      try {
        await update(requestId, { status });
        return true;
      } catch {
        return false;
      }
    },
    [update],
  );

  const refreshEmployees = employees.refresh;
  const refreshWorkdays = workdays.refresh;
  const refreshDashboard = dashboard.refresh;
  const reloadLeave = leave.reload;
  const refresh = useCallback(() => {
    const ignore = () => undefined;
    refreshEmployees().catch(ignore);
    refreshWorkdays().catch(ignore);
    refreshDashboard().catch(ignore);
    void reloadLeave();
  }, [refreshEmployees, refreshWorkdays, refreshDashboard, reloadLeave]);

  // Keep in sync when leave requests change elsewhere (e.g. the leave page).
  useEffect(() => {
    if (!enabled) return;
    return subscribeApiResource("leave-requests", () => void reloadLeave());
  }, [enabled, reloadLeave]);

  const value = useMemo<TodayInboxValue>(
    () => ({ enabled, loading, error, mutating: leave.mutating, source, items, counts, snapshot, decide, refresh }),
    [enabled, loading, error, leave.mutating, source, items, counts, snapshot, decide, refresh],
  );

  return <TodayInboxContext.Provider value={value}>{children}</TodayInboxContext.Provider>;
}

export function useTodayInbox() {
  const ctx = useContext(TodayInboxContext);
  if (!ctx) throw new Error("useTodayInbox must be used inside <TodayInboxProvider>");
  return ctx;
}
