"use client";

import { Link } from "react-router-dom";
import { Check, FileText, X } from "lucide-react";
import { dateRange, leaveVerb, relativeDay } from "@/components/inbox/inbox-text";
import { InitialsAvatar } from "@/components/layout/user-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { enumLabel, personOrMessageLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import {
  lineImpact,
  longDate,
  PROBATION_DAYS,
  shortDate,
  sickCountThisYear,
  tenure,
  unitLabel,
  weekDots,
  weekday,
  type InboxItem,
  type TodaySource,
  type WeekDot,
} from "@/lib/inbox/today";
import type { Employee, LeaveRequest } from "@/lib/mock/seed";
import { cn } from "@/lib/utils";

/* ---------- small pieces ---------- */

export function PreviewCard({ title, aside, children, className }: { title?: React.ReactNode; aside?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-border px-[18px] py-4", className)}>
      {title ? (
        <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-[0.01em] text-muted-foreground uppercase">
          <span className="min-w-0 truncate">{title}</span>
          {aside ? <span className="ml-auto shrink-0 normal-case">{aside}</span> : null}
        </h3>
      ) : null}
      {children}
    </section>
  );
}

function Kv({ rows, labelWidth = 100 }: { rows: [React.ReactNode, React.ReactNode][]; labelWidth?: number }) {
  return (
    <dl className="grid gap-x-2.5 gap-y-2.5 text-[13px]" style={{ gridTemplateColumns: `${labelWidth}px 1fr` }}>
      {rows.map(([k, v], i) => (
        <div key={i} className="contents">
          <dt className="text-muted-foreground">{k}</dt>
          <dd className="min-w-0 font-medium">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const dotClass: Record<WeekDot["status"], string> = {
  present: "bg-success",
  late: "bg-[linear-gradient(135deg,var(--success)_50%,var(--warning)_50%)]",
  leave: "bg-cham",
  request: "bg-cham",
  absent: "bg-destructive",
  off: "bg-line-subtle outline outline-1 -outline-offset-1 outline-dashed outline-border",
};

export function WeekStrip({ dots }: { dots: WeekDot[] }) {
  const { locale } = useI18n();
  return (
    <span className="inline-flex gap-[3px] align-middle">
      {dots.map((d) => (
        <i key={d.date} title={`${weekday(d.date, locale)} ${shortDate(d.date)}`} className={cn("block size-[9px] rounded-[3px]", dotClass[d.status])} />
      ))}
    </span>
  );
}

function EmployeeCard({ employee, source, request }: { employee: Employee; source: TodaySource; request?: LeaveRequest }) {
  const { t } = useI18n();
  const office = t("inbox.office");
  const tn = tenure(employee.hireDate, source.asOf);
  const balance = source.leaveBalances.find((b) => b.employeeId === employee.id);
  const sick = request ? sickCountThisYear(source, request) : null;
  const tenureText = [tn.years ? t("inbox.tenure.y", { n: tn.years }) : "", tn.months || !tn.years ? t("inbox.tenure.m", { n: tn.months }) : ""]
    .filter(Boolean)
    .join(" ");
  const rows: [React.ReactNode, React.ReactNode][] = [
    [
      t("inbox.p.tenure"),
      <>
        {tenureText} <span className="font-normal text-muted-foreground">· {employee.hireDate ? t("inbox.p.since", { date: longDate(employee.hireDate) }) : "—"}</span>
      </>,
    ],
  ];
  if (balance) rows.push([t("inbox.p.balance", { year: balance.year }), t("inbox.p.balanceValue", { remaining: balance.remaining, entitled: balance.entitled })]);
  rows.push([t("inbox.p.week"), <WeekStrip key="w" dots={weekDots(source, employee.id, source.asOf)} />]);
  if (request && sick !== null) rows.push([t("inbox.p.sickCount"), sick === 0 ? t("inbox.p.firstTime") : t("inbox.p.times", { n: sick })]);

  return (
    <PreviewCard>
      <div className="flex items-center gap-3">
        <InitialsAvatar name={employee.name} size={40} />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{employee.name}</div>
          <div className="text-xs text-muted-foreground">
            {employee.code} · {employee.position} · {unitLabel(employee, source.orgUnits, office)}
          </div>
        </div>
      </div>
      <div className="mt-3.5">
        <Kv rows={rows} labelWidth={110} />
      </div>
    </PreviewCard>
  );
}

function ImpactCard({ request, source }: { request: LeaveRequest; source: TodaySource }) {
  const { t } = useI18n();
  const impact = lineImpact(source, request);
  const unit = unitLabel(request, source.orgUnits, t("inbox.office"));
  const short = impact.present < impact.total - 1;
  return (
    <PreviewCard
      title={t("inbox.p.impact", { unit, date: shortDate(impact.date) })}
      aside={
        <span className={cn("font-semibold", short ? "text-warning" : "text-success")}>
          {t("inbox.p.impactCount", { n: impact.present, total: impact.total })}
        </span>
      }
    >
      <div className="flex flex-col">
        {impact.rows.map((row) => (
          <div key={row.employee.id} className="flex items-center gap-2.5 border-t border-line-subtle py-[7px] first:border-0">
            <InitialsAvatar name={row.employee.name} size={24} />
            <span className="min-w-0 flex-1 truncate">{row.employee.name}</span>
            {row.kind === "requesting" ? (
              <Badge variant="info">{t("inbox.p.requesting", { date: shortDate(impact.date) })}</Badge>
            ) : row.kind === "leave" ? (
              <Badge variant="secondary" dot>{t("inbox.p.alsoLeave")}</Badge>
            ) : row.kind === "pending" ? (
              <Badge variant="warning" dot>{t("inbox.p.alsoPending")}</Badge>
            ) : (
              <span className="text-xs text-muted-foreground">{t("inbox.p.expected", { shift: row.shiftName || "—" })}</span>
            )}
          </div>
        ))}
      </div>
    </PreviewCard>
  );
}

function Head({ tags, title, sub }: { tags: React.ReactNode; title: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">{tags}</div>
      <h2 className="mt-1.5 text-2xl leading-[1.2] font-semibold tracking-tight text-balance">{title}</h2>
      {sub ? <div className="mt-1 text-muted-foreground">{sub}</div> : null}
    </div>
  );
}

/* ---------- preview by kind ---------- */

function LeavePreview({
  request,
  source,
  canDecide,
  busy,
  onDecide,
}: {
  request: LeaveRequest;
  source: TodaySource;
  canDecide: boolean;
  busy: boolean;
  onDecide: (status: "approved" | "rejected") => void;
}) {
  const { t, locale } = useI18n();
  const employee = source.employees.find((e) => e.id === request.employeeId);
  const pending = request.status === "submitted";
  const when = request.fromDate === request.toDate ? relativeDay(t, source.asOf, request.fromDate) : t("inbox.when.date", { date: dateRange(request) });
  const period =
    request.fromDate === request.toDate
      ? `${weekday(request.fromDate, locale)} ${longDate(request.fromDate)} · ${t("inbox.p.fullDay")}`
      : `${shortDate(request.fromDate)} – ${longDate(request.toDate)}`;

  return (
    <>
      <Head
        tags={
          <>
            <Badge variant="info">
              <FileText className="size-3" />
              {t("inbox.p.leaveTag", { code: request.code })}
            </Badge>
            {pending ? (
              <Badge variant="warning" dot>
                {t("inbox.p.waiting")}
              </Badge>
            ) : (
              <Badge variant={request.status === "approved" ? "success" : "danger"} dot>
                {enumLabel(t, "document", request.status)}
              </Badge>
            )}
            <span className="flex-1" />
            <span className="text-xs text-muted-foreground">{t("inbox.p.sent", { date: longDate(request.createdAt) })}</span>
          </>
        }
        title={
          <>
            {request.employeeName} {leaveVerb(t, request.type)} {when}
          </>
        }
        sub={`${weekday(request.fromDate, locale, true)} ${longDate(request.fromDate)} · ${t("inbox.days", { days: request.days })} · ${
          request.type === "annual" ? t("inbox.p.deducts") : t("inbox.p.noDeduct")
        }`}
      />
      {pending && canDecide ? (
        <div className="flex items-center gap-2">
          <Button type="button" disabled={busy} onClick={() => onDecide("approved")}>
            <Check className="size-3.5" strokeWidth={2.25} />
            {t("leave.approve")}
            <Kbd tone="inverse">A</Kbd>
          </Button>
          <Button type="button" variant="outline" disabled={busy} onClick={() => onDecide("rejected")}>
            <X className="size-3.5" strokeWidth={2.25} />
            {t("leave.reject")}
            <Kbd>R</Kbd>
          </Button>
        </div>
      ) : null}
      <div className="grid gap-5 @xl:grid-cols-2">
        <PreviewCard title={t("inbox.p.details")}>
          <Kv
            rows={[
              [t("inbox.p.type"), t(`inbox.type.${request.type}` as const)],
              [t("inbox.p.period"), period],
              [t("inbox.p.reason"), request.note ? `“${request.note}”` : "—"],
              [t("inbox.p.code"), <span key="c" className="font-mono text-xs">{request.code}</span>],
            ]}
          />
        </PreviewCard>
        {employee ? <EmployeeCard employee={employee} source={source} request={request} /> : null}
      </div>
      {pending ? <ImpactCard request={request} source={source} /> : null}
    </>
  );
}

export function InboxPreview({
  item,
  source,
  canDecide,
  busy,
  onDecide,
}: {
  item: InboxItem;
  source: TodaySource;
  canDecide: boolean;
  busy: boolean;
  onDecide: (status: "approved" | "rejected") => void;
}) {
  const { t, locale } = useI18n();
  const office = t("inbox.office");

  switch (item.kind) {
    case "leave":
      return <LeavePreview request={item.request} source={source} canDecide={canDecide} busy={busy} onDecide={onDecide} />;
    case "absent": {
      const w = item.workday;
      const employee = source.employees.find((e) => e.id === w.employeeId);
      return (
        <>
          <Head
            tags={<Badge variant="danger" dot>{t("inbox.pill.absent")}</Badge>}
            title={t("inbox.p.absentTitle", { name: w.employeeName })}
            sub={t("inbox.p.absentBody", { shift: w.shiftName, date: `${weekday(w.date, locale)} ${longDate(w.date)}` })}
          />
          <div className="flex items-center gap-2">
            <Button variant="outline" render={<Link to="/hr" />} nativeButton={false}>
              {t("inbox.p.openRecords")}
            </Button>
          </div>
          {employee ? <EmployeeCard employee={employee} source={source} /> : null}
        </>
      );
    }
    case "late":
      return (
        <>
          <Head
            tags={<Badge variant="warning" dot>{t("inbox.pill.late")}</Badge>}
            title={t("inbox.p.lateTitle", { count: item.workdays.length })}
            sub={`${weekday(source.asOf, locale, true)} ${longDate(source.asOf)}`}
          />
          <PreviewCard>
            <div className="flex flex-col">
              {item.workdays.map((w) => (
                <div key={w.id} className="flex items-center gap-2.5 border-t border-line-subtle py-2 first:border-0">
                  <InitialsAvatar name={w.employeeName} size={28} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{w.employeeName}</div>
                    <div className="truncate text-xs text-muted-foreground">{unitLabel(w, source.orgUnits, office)}</div>
                  </div>
                  <span className="text-xs text-muted-foreground tabular-nums">{t("inbox.p.lateRow", { min: w.lateMinutes, shift: w.shiftName })}</span>
                </div>
              ))}
            </div>
          </PreviewCard>
        </>
      );
    case "probation": {
      const e = item.employee;
      return (
        <>
          <Head
            tags={<Badge variant="warning" dot>{t("inbox.pill.probation")}</Badge>}
            title={t("inbox.p.probationTitle", { name: e.name, date: shortDate(item.endDate) })}
            sub={t("inbox.probation.tail", { days: item.daysLeft })}
          />
          <div className="grid gap-5 @xl:grid-cols-2">
            <PreviewCard title={t("inbox.view.due")}>
              <Kv
                rows={[
                  [t("inbox.p.hired"), e.hireDate ? longDate(e.hireDate) : "—"],
                  [t("inbox.p.probationEnd"), `${longDate(item.endDate)} · ${PROBATION_DAYS}d`],
                  [t("inbox.p.unit"), unitLabel(e, source.orgUnits, office)],
                ]}
              />
              <p className="mt-3 border-t border-line-subtle pt-3 text-xs text-muted-foreground">{t("inbox.p.probationNote")}</p>
            </PreviewCard>
            <EmployeeCard employee={e} source={source} />
          </div>
        </>
      );
    }
    case "activity": {
      const log = item.log;
      return (
        <>
          <Head
            tags={<Badge variant="secondary">{t("inbox.p.activity")}</Badge>}
            title={
              <>
                {personOrMessageLabel(t, log.user)}{" "}
                {enumLabel(t, "action", log.action).toLocaleLowerCase(locale === "en" ? "en-US" : "vi-VN")}
              </>
            }
          />
          <PreviewCard>
            <Kv
              rows={[
                [t("inbox.p.by"), personOrMessageLabel(t, log.user)],
                [t("inbox.p.entity"), <span key="e" className="font-mono text-xs">{log.entity}</span>],
                [t("inbox.p.at"), `${longDate(log.at)} · ${log.at.slice(11, 16)}`],
              ]}
            />
          </PreviewCard>
        </>
      );
    }
  }
}
