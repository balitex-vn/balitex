"use client";

import { useMemo } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { AlertTriangle, CheckSquare, Clock, Eye, FolderCheck, Inbox, Plus, Search, type LucideIcon } from "lucide-react";
import { useTodayInbox } from "@/components/inbox/today-inbox";
import { Kbd } from "@/components/ui/kbd";
import { navIcons } from "@/lib/auth/nav-meta";
import { blockItems, navBlocks, type NavBlockId } from "@/lib/auth/navigation";
import { addDays, linePulse, longDate, unitLabel, weekday, type InboxViewId } from "@/lib/inbox/today";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

/** Tasteful colored nav icons (Option 4 palette), drawn directly beside labels. */
const navIconColors: Record<string, string> = {
  "/dashboard": "text-blue-600 dark:text-blue-400",
  "/hr": "text-blue-600 dark:text-blue-400",
  "/career": "text-violet-600 dark:text-violet-400",
  "/performance": "text-amber-500 dark:text-amber-400",
  "/attendance": "text-cyan-600 dark:text-cyan-400",
  "/leave": "text-emerald-600 dark:text-emerald-400",
  "/payroll": "text-amber-600 dark:text-amber-400",
  "/catalog": "text-teal-600 dark:text-teal-400",
  "/org": "text-teal-600 dark:text-teal-400",
  "/users": "text-indigo-600 dark:text-indigo-400",
};

const todayViewIconColors: Record<string, string> = {
  all: "text-blue-600 dark:text-blue-400",
  approvals: "text-emerald-600 dark:text-emerald-400",
  attendance: "text-amber-600 dark:text-amber-400",
  due: "text-sky-600 dark:text-sky-400",
  fyi: "text-violet-600 dark:text-violet-400",
  done: "text-teal-600 dark:text-teal-400",
};

const itemClass =
  "flex h-[30px] items-center gap-[9px] rounded-lg border border-transparent px-2 text-[13px] font-medium text-neutral transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30 [&_svg]:size-4 [&_svg]:shrink-0";
const activeClass = "border-border bg-sidebar-active font-semibold text-foreground shadow-e1";

function SubItem({
  to,
  icon: Icon,
  label,
  count,
  active,
  soon,
  iconClassName,
}: {
  to?: string;
  icon?: LucideIcon;
  label: string;
  count?: number | string;
  active?: boolean;
  soon?: boolean;
  iconClassName?: string;
}) {
  const { t } = useI18n();
  const content = (
    <>
      {Icon ? <Icon strokeWidth={1.75} className={iconClassName} /> : null}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {soon ? (
        <span className="inline-flex h-5 items-center rounded-full border border-border px-2 text-[11px] font-medium text-muted-foreground">
          {t("shell.soon")}
        </span>
      ) : count !== undefined && count !== "" ? (
        <span className={cn("text-xs font-medium tabular-nums", active ? "text-foreground" : "text-faint")}>{count}</span>
      ) : null}
    </>
  );
  if (!to || soon) {
    return (
      <span aria-disabled className={cn(itemClass, "cursor-default", soon && "text-muted-foreground")}>
        {content}
      </span>
    );
  }
  return (
    <Link to={to} aria-current={active ? "page" : undefined} className={cn(itemClass, active ? activeClass : "hover:bg-sidebar-accent hover:text-foreground")}>
      {content}
    </Link>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return <div className="px-2 pt-4 pb-1.5 text-[11px] font-semibold tracking-[0.02em] text-faint uppercase">{children}</div>;
}

const todayViews: { id: InboxViewId; icon: LucideIcon; key: "inbox.view.all" | "inbox.view.approvals" | "inbox.view.attendance" | "inbox.view.due" | "inbox.view.fyi" | "inbox.view.done" }[] = [
  { id: "all", icon: Inbox, key: "inbox.view.all" },
  { id: "approvals", icon: CheckSquare, key: "inbox.view.approvals" },
  { id: "attendance", icon: AlertTriangle, key: "inbox.view.attendance" },
  { id: "due", icon: Clock, key: "inbox.view.due" },
  { id: "fyi", icon: Eye, key: "inbox.view.fyi" },
  { id: "done", icon: FolderCheck, key: "inbox.view.done" },
];

export function parseInboxView(value: string | null): InboxViewId {
  return todayViews.some((v) => v.id === value) ? (value as InboxViewId) : "all";
}

function TodayNav() {
  const { t } = useI18n();
  const [params] = useSearchParams();
  const view = parseInboxView(params.get("view"));
  const inbox = useTodayInbox();
  const pulse = useMemo(() => {
    if (!inbox.source) return [];
    return linePulse(inbox.source, t("inbox.office"))
      .filter((line) => line.line)
      .sort((a, b) => a.present / a.total - b.present / b.total || a.label.localeCompare(b.label, "vi"));
  }, [inbox.source, t]);

  return (
    <>
      {todayViews.map((v) => (
        <SubItem
          key={v.id}
          to={v.id === "all" ? "/dashboard" : `/dashboard?view=${v.id}`}
          icon={v.icon}
          iconClassName={todayViewIconColors[v.id]}
          label={t(v.key)}
          count={v.id === "done" ? "" : inbox.counts[v.id] || ""}
          active={view === v.id}
        />
      ))}
      {pulse.length ? (
        <>
          <Section>{t("inbox.pulse")}</Section>
          <div className="flex flex-col gap-[9px] px-2 py-1">
            {pulse.map((line) => (
              <div key={line.label} className="grid grid-cols-[1fr_34px] items-center gap-x-2 gap-y-1 text-xs">
                <span className="truncate">{line.label}</span>
                <span className="text-right text-muted-foreground tabular-nums">
                  {line.present}/{line.total}
                </span>
                <div className="col-span-2 h-1 overflow-hidden rounded-[3px] bg-line-subtle">
                  <i
                    className={cn("block h-full rounded-[3px]", line.present < line.total ? "bg-warning" : "bg-success")}
                    style={{ width: `${Math.round((line.present / Math.max(1, line.total)) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </>
  );
}

const viewDots = {
  probation: "#B26A00",
  unit: "var(--cham)",
  recentHires: "var(--success)",
  lateThisWeek: "var(--destructive)",
  resigned: "var(--muted-foreground)",
};

/** Saved views — counts are derived from current data. TODO(phase 2): the employee list does not apply `?view=` yet. */
function SavedViews() {
  const { t } = useI18n();
  const { source } = useTodayInbox();
  const views = useMemo(() => {
    if (!source) return [];
    const { employees, workdays, asOf, orgUnits } = source;
    const office = t("inbox.office");
    const lines = [...new Set(employees.filter((e) => /chuyền/i.test(e.department) && e.status !== "resigned").map((e) => e.orgUnitId))]
      .map((id) => {
        const first = employees.find((e) => e.orgUnitId === id)!;
        return { id, label: unitLabel(first, orgUnits, office) };
      })
      .sort((a, b) => a.label.localeCompare(b.label, "vi"));
    const weekStart = addDays(asOf, -6);
    const yearAgo = addDays(asOf, -365);
    const list = [
      { id: "probation", label: t("views.probation"), color: viewDots.probation, count: employees.filter((e) => e.status === "probation").length },
      ...(lines[0]
        ? [{ id: `unit:${lines[0].id}`, label: lines[0].label, color: viewDots.unit, count: employees.filter((e) => e.orgUnitId === lines[0].id && e.status !== "resigned").length }]
        : []),
      { id: "recent", label: t("views.recentHires"), color: viewDots.recentHires, count: employees.filter((e) => Boolean(e.hireDate && e.hireDate >= yearAgo) && e.status !== "resigned").length },
      {
        id: "late-week",
        label: t("views.lateThisWeek"),
        color: viewDots.lateThisWeek,
        count: new Set(workdays.filter((w) => w.date >= weekStart && w.date <= asOf && w.lateMinutes > 0).map((w) => w.employeeId)).size,
      },
      { id: "resigned", label: t("views.resigned"), color: viewDots.resigned, count: employees.filter((e) => e.status === "resigned").length },
    ];
    return list;
  }, [source, t]);

  if (!views.length) return null;
  return (
    <>
      <Section>{t("shell.savedViews")}</Section>
      {views.map((v) => (
        <Link
          key={v.id}
          to={`/hr?view=${encodeURIComponent(v.id)}`}
          title={t("shell.savedViewsHint")}
          className={cn(itemClass, "hover:bg-sidebar-accent hover:text-foreground")}
        >
          <span aria-hidden className="size-2 shrink-0 rounded-[3px]" style={{ background: v.color }} />
          <span className="min-w-0 flex-1 truncate">{v.label}</span>
          <span className="text-xs font-medium text-faint tabular-nums">{v.count}</span>
        </Link>
      ))}
      <span aria-disabled title={t("shell.savedViewsHint")} className={cn(itemClass, "cursor-default text-faint")}>
        <Plus className="size-3.5!" />
        {t("shell.newView")}
      </span>
    </>
  );
}

function BlockNav({ block }: { block: NavBlockId }) {
  const { pathname } = useLocation();
  const user = useAuthStore((s) => s.user);
  const { t } = useI18n();
  const { source } = useTodayInbox();
  if (!user) return null;
  const items = blockItems(block, user.role);
  return (
    <>
      {items.map((item) => (
        <SubItem
          key={item.href}
          to={item.href}
          icon={navIcons[item.href]}
          iconClassName={navIconColors[item.href]}
          label={t(item.titleKey)}
          soon={item.soon}
          count={item.href === "/hr" && source ? source.employees.filter((e) => e.status !== "resigned").length : undefined}
          active={pathname === item.href || pathname.startsWith(`${item.href}/`)}
        />
      ))}
      {block === "people" ? <SavedViews /> : null}
    </>
  );
}

/** Contextual sub-navigation for the active rail block. */
export function AppSubnav({ block, onOpenSearch, className }: { block: NavBlockId; onOpenSearch: () => void; className?: string }) {
  const { t, locale } = useI18n();
  const { source } = useTodayInbox();
  const meta = navBlocks.find((b) => b.id === block);
  const subtitle =
    block === "today" && source ? `${weekday(source.asOf, locale, true)}, ${longDate(source.asOf)}` : null;

  return (
    <aside className={cn("w-[236px] shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-sidebar-border bg-sidebar px-3 py-4", className)}>
      <h2 className={cn("px-2 text-lg font-semibold tracking-tight text-foreground", subtitle ? "" : "pb-3")}>{meta ? t(meta.titleKey) : ""}</h2>
      {subtitle ? <div className="truncate px-2 pb-3 text-[11px] text-faint">{subtitle}</div> : null}
      <button
        type="button"
        onClick={onOpenSearch}
        className="mb-3 flex h-8 cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-2.5 text-faint transition-colors hover:text-muted-foreground"
      >
        <Search className="size-3.5" />
        <span className="flex-1 text-left text-[13px]">{t("shell.quickFind")}</span>
        <Kbd>/</Kbd>
      </button>
      {block === "today" ? <TodayNav /> : <BlockNav block={block} />}
    </aside>
  );
}
