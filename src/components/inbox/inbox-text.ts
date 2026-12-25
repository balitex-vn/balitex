import { enumLabel, personOrMessageLabel, type Translator } from "@/lib/i18n";
import { relativeDayKind, shortDate, unitLabel, weekday, type InboxItem, type TodaySource } from "@/lib/inbox/today";
import type { LeaveRequest } from "@/lib/mock/seed";

export function leaveVerb(t: Translator, type: LeaveRequest["type"]) {
  return t(`inbox.verb.${type}` as const);
}

export function relativeDay(t: Translator, asOf: string, date: string) {
  const rel = relativeDayKind(asOf, date);
  if (rel.kind === "today") return t("inbox.when.today");
  if (rel.kind === "tomorrow") return t("inbox.when.tomorrow");
  return t("inbox.when.date", { date: rel.date });
}

export function dateRange(request: Pick<LeaveRequest, "fromDate" | "toDate">) {
  return request.fromDate === request.toDate
    ? shortDate(request.fromDate)
    : `${shortDate(request.fromDate)}–${shortDate(request.toDate)}`;
}

/** Plain-text parts of an inbox row: bold lead (usually a name), the rest of the sentence, and a meta line. */
export function inboxItemText(item: InboxItem, source: TodaySource, t: Translator, locale: string) {
  const office = t("inbox.office");
  switch (item.kind) {
    case "leave": {
      const r = item.request;
      return {
        lead: r.employeeName,
        rest: `${leaveVerb(t, r.type)} ${t("inbox.days", { days: r.days })}`,
        meta: `${weekday(r.fromDate, locale)} ${dateRange(r)} · ${unitLabel(r, source.orgUnits, office)}`,
      };
    }
    case "absent": {
      const w = item.workday;
      return {
        lead: w.employeeName,
        rest: t("inbox.absent.tail"),
        meta: `${weekday(w.date, locale)} ${shortDate(w.date)} · ${w.shiftName} · ${unitLabel(w, source.orgUnits, office)}`,
      };
    }
    case "late": {
      const mins = new Set(item.workdays.map((w) => w.lateMinutes));
      const names = item.workdays.map((w) => w.employeeName);
      const units = [...new Set(item.workdays.map((w) => unitLabel(w, source.orgUnits, office)))];
      const shown = names.slice(0, 3).join(", ") + (names.length > 3 ? ` +${names.length - 3}` : "");
      return {
        lead: t("inbox.late.people", { count: item.workdays.length }),
        rest: mins.size === 1 ? t("inbox.late.tail", { min: [...mins][0] }) : t("inbox.late.tailMixed"),
        meta: `${shown} · ${units.length === 1 ? units[0] : units.length}`,
      };
    }
    case "probation": {
      const e = item.employee;
      return {
        lead: e.name,
        rest: t("inbox.probation.tail", { days: item.daysLeft }),
        meta: t("inbox.probation.meta", {
          date: e.hireDate ? `${shortDate(e.hireDate)}/${e.hireDate.slice(0, 4)}` : "—",
          unit: unitLabel(e, source.orgUnits, office),
          end: shortDate(item.endDate),
        }),
      };
    }
    case "activity": {
      const log = item.log;
      const time = log.at.length > 10 ? log.at.slice(11, 16) : "";
      return {
        lead: personOrMessageLabel(t, log.user),
        rest: `${enumLabel(t, "action", log.action).toLocaleLowerCase(locale === "en" ? "en-US" : "vi-VN")}`,
        meta: [log.entity, time].filter(Boolean).join(" · "),
      };
    }
  }
}
