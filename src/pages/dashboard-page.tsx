"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AlertTriangle, Check, ChevronRight, Clock, Inbox, RefreshCw, X } from "lucide-react";
import { InboxPreview } from "@/components/inbox/inbox-preview";
import { inboxItemText } from "@/components/inbox/inbox-text";
import { useTodayInbox } from "@/components/inbox/today-inbox";
import { parseInboxView } from "@/components/layout/app-subnav";
import { TopbarActions } from "@/components/layout/app-topbar";
import { InitialsAvatar } from "@/components/layout/user-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { Skeleton } from "@/components/ui/skeleton";
import { can } from "@/lib/auth/permissions";
import { enumLabel, type Translator } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import {
  givenName,
  itemsForView,

  shortDate,
  unitLabel,
  weekday,
  type InboxGroupId,
  type InboxItem,
  type TodaySource,
} from "@/lib/inbox/today";
import { relativeDay } from "@/components/inbox/inbox-text";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

const groupOrder: InboxGroupId[] = ["approvals", "attendance", "due", "fyi", "done"];
const groupKey = {
  approvals: "inbox.group.approvals",
  attendance: "inbox.group.attendance",
  due: "inbox.group.due",
  fyi: "inbox.group.fyi",
  done: "inbox.group.done",
} as const;

function useCompact() {
  const query = "(max-width: 1023px)";
  const [compact, setCompact] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setCompact(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return compact;
}

function greetingKey(hour: number) {
  if (hour < 11) return "inbox.greeting.morning" as const;
  if (hour < 18) return "inbox.greeting.afternoon" as const;
  return "inbox.greeting.evening" as const;
}

/* ---------- day header ---------- */

function Summary({ source, items, t }: { source: TodaySource; items: InboxItem[]; t: Translator }) {
  const snap = useMemo(() => {
    const today = source.workdays.filter((w) => w.date === source.asOf && w.status !== "off" && w.status !== "holiday");
    return { scheduled: today.length, present: today.filter((w) => w.status === "present").length, leave: today.filter((w) => w.status === "leave") };
  }, [source]);
  const office = t("inbox.office");
  const shortUnits = useMemo(() => {
    const map = new Map<string, { label: string; count: number }>();
    for (const w of snap.leave) {
      const e = map.get(w.orgUnitId) ?? { label: unitLabel(w, source.orgUnits, office), count: 0 };
      e.count += 1;
      map.set(w.orgUnitId, e);
    }
    return [...map.values()];
  }, [snap.leave, source.orgUnits, office]);
  const absent = items.filter((i): i is Extract<InboxItem, { kind: "absent" }> => i.kind === "absent");
  const pending = items.filter((i): i is Extract<InboxItem, { kind: "leave" }> => i.kind === "leave" && i.group === "approvals");
  const earliest = pending[0]?.request.fromDate;

  const clauses: React.ReactNode[] = [
    ...shortUnits.map((u) => <span key={u.label}>{t("inbox.summary.short", { unit: u.label, count: u.count })}</span>),
    ...absent.map((a) => (
      <span key={a.id}>
        <b>{a.workday.employeeName}</b> {t("inbox.summary.absent", { unit: unitLabel(a.workday, source.orgUnits, office) })}
      </span>
    )),
  ];

  return (
    <p className="mt-2 max-w-[640px] text-sm leading-[1.55] text-ink-soft [&_b]:font-semibold [&_b]:text-foreground">
      <b>{t("inbox.summary.present", { present: snap.present, total: snap.scheduled })}</b>
      {t("inbox.summary.presentTail")}{" "}
      {clauses.length ? (
        <>
          {clauses.map((c, i) => (
            <span key={i}>
              {i > 0 ? ", " : ""}
              {c}
            </span>
          ))}
          .{" "}
        </>
      ) : null}
      {pending.length ? (
        <>
          {t("inbox.summary.pendingLead")}
          <b>{t("inbox.summary.pending", { count: pending.length })}</b>
          {t("inbox.summary.pendingTail", { when: earliest ? relativeDay(t, source.asOf, earliest) : "" })}
        </>
      ) : (
        t("inbox.summary.clear")
      )}
    </p>
  );
}

function Stats({ source, compact }: { source: TodaySource; compact?: boolean }) {
  const { t } = useI18n();
  const today = source.workdays.filter((w) => w.date === source.asOf && w.status !== "off" && w.status !== "holiday");
  const present = today.filter((w) => w.status === "present");
  const stats = [
    { label: t("inbox.stat.present"), value: present.length, total: today.length },
    { label: t("inbox.stat.onLeave"), value: today.filter((w) => w.status === "leave").length },
    { label: t("inbox.stat.absent"), value: today.filter((w) => w.status === "absent").length, tone: "text-destructive" },
    { label: t("inbox.stat.late"), value: present.filter((w) => w.lateMinutes > 0).length, tone: "text-warning" },
    { label: t("inbox.stat.ot"), value: t("inbox.hours", { n: Math.round(today.reduce((s, w) => s + (w.otMinutes ?? 0), 0) / 6) / 10 }) },
  ];
  if (compact) {
    return (
      <div className="flex gap-2 overflow-x-auto px-[18px] pb-3.5 [scrollbar-width:none]">
        {stats.slice(0, 4).map((s) => (
          <div key={s.label} className="flex-none rounded-xl border border-border bg-card px-3 py-2">
            <b className={cn("block text-xl leading-tight font-semibold tracking-tight tabular-nums", s.tone && s.value ? s.tone : "")}>
              {s.value}
              {s.total !== undefined ? `/${s.total}` : ""}
            </b>
            <span className="text-[11px] text-muted-foreground">{s.label}</span>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="ml-auto flex shrink-0 overflow-hidden rounded-lg border border-border">
      {stats.map((s) => (
        <div key={s.label} className="min-w-[84px] border-r border-line-subtle px-3.5 py-2 whitespace-nowrap last:border-0">
          <b className={cn("block text-[22px] leading-[1.1] font-semibold tracking-tight tabular-nums", s.tone && s.value ? s.tone : "")}>
            {s.value}
            {s.total !== undefined ? <span className="text-sm text-muted-foreground">/{s.total}</span> : null}
          </b>
          <span className="text-[11.5px] text-muted-foreground">{s.label}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- inbox list ---------- */

function ItemIcon({ item, lead, size = 32 }: { item: InboxItem; lead: string; size?: number }) {
  if (item.kind === "absent")
    return (
      <span className="grid shrink-0 place-items-center rounded-lg bg-destructive-soft text-destructive" style={{ width: size, height: size }}>
        <AlertTriangle className="size-4" />
      </span>
    );
  if (item.kind === "late")
    return (
      <span className="grid shrink-0 place-items-center rounded-lg bg-warning-soft text-warning" style={{ width: size, height: size }}>
        <Clock className="size-4" />
      </span>
    );
  return <InitialsAvatar name={lead} size={size} />;
}

function ItemRight({ item, t }: { item: InboxItem; t: Translator }) {
  switch (item.kind) {
    case "leave":
      return item.group === "done" ? (
        <Badge variant={item.request.status === "approved" ? "success" : "danger"} dot>
          {enumLabel(t, "document", item.request.status)}
        </Badge>
      ) : (
        <>
          <span className="tabular-nums">{shortDate(item.request.createdAt)}</span>
          <span className="size-[7px] rounded-full bg-cham" aria-hidden />
        </>
      );
    case "absent":
      return <Badge variant="danger" dot>{t("inbox.pill.absent")}</Badge>;
    case "late":
      return <Badge variant="warning" dot>{t("inbox.pill.late")}</Badge>;
    case "probation":
      return <Badge variant="warning" dot>{t("inbox.pill.probation")}</Badge>;
    case "activity":
      return <span className="tabular-nums">{item.log.at.slice(11, 16)}</span>;
  }
}

function InboxRow({
  item,
  source,
  selected,
  onSelect,
}: {
  item: InboxItem;
  source: TodaySource;
  selected: boolean;
  onSelect: () => void;
}) {
  const { t, locale } = useI18n();
  const text = inboxItemText(item, source, t, locale);
  const read = item.group === "fyi" || item.group === "done";
  const note = item.kind === "leave" && item.group === "approvals" ? item.request.note : "";
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      data-item-id={item.id}
      onClick={onSelect}
      className={cn(
        "grid w-full cursor-pointer grid-cols-[32px_1fr_auto] gap-3 border-l-2 border-transparent py-[11px] pr-5 pl-[18px] text-left transition-colors outline-none [&+&]:shadow-[inset_0_1px_var(--line-subtle)]",
        selected ? "border-l-cham bg-cham-soft" : "hover:bg-sunk/60 focus-visible:bg-sunk",
        read && !selected && "opacity-60",
      )}
    >
      <ItemIcon item={item} lead={text.lead} />
      <div className="min-w-0">
        <div className="text-[13.5px] leading-[1.35] font-semibold">
          {text.lead} <span className="font-normal text-ink-soft">{text.rest}</span>
        </div>
        <div className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{text.meta}</div>
        {note ? <div className="mt-1 truncate text-[12.5px] text-ink-soft italic">“{note}”</div> : null}
      </div>
      <div className="flex flex-col items-end gap-1.5 text-right text-[11.5px] text-faint">
        <ItemRight item={item} t={t} />
      </div>
    </button>
  );
}

function GroupHeader({ id, count, t }: { id: InboxGroupId; count: number; t: Translator }) {
  return (
    <div className="flex items-center gap-2 px-5 pt-3.5 pb-1.5 text-[11.5px] font-semibold tracking-[0.02em] text-faint uppercase">
      {t(groupKey[id])}
      {id !== "fyi" ? ` · ${count}` : ""}
    </div>
  );
}

function EmptyState() {
  const { t } = useI18n();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 py-16 text-center">
      <Inbox className="size-6 text-faint" strokeWidth={1.5} />
      <div className="text-xl font-semibold tracking-tight">{t("inbox.empty.title")}</div>
      <p className="max-w-xs text-muted-foreground">{t("inbox.empty.body")}</p>
    </div>
  );
}

/* ---------- mobile / compact ---------- */

function CompactCard({
  item,
  source,
  canDecide,
  busy,
  onDecide,
  onOpen,
}: {
  item: InboxItem;
  source: TodaySource;
  canDecide: boolean;
  busy: boolean;
  onDecide: (item: InboxItem, status: "approved" | "rejected") => void;
  onOpen: () => void;
}) {
  const { t, locale } = useI18n();
  const text = inboxItemText(item, source, t, locale);
  const pendingLeave = item.kind === "leave" && item.group === "approvals";
  return (
    <div className="mx-3.5 mb-2.5 rounded-xl border border-border bg-card p-3.5 shadow-e1">
      <button type="button" onClick={onOpen} className="flex w-full cursor-pointer items-start gap-2.5 text-left">
        <ItemIcon item={item} lead={text.lead} size={36} />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">
            {text.lead} <span className="font-normal text-ink-soft">{text.rest}</span>
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">{text.meta}</div>
          {pendingLeave && item.request.note ? <div className="mt-1.5 text-[13px] text-ink-soft italic">“{item.request.note}”</div> : null}
        </div>
        {pendingLeave ? null : <ChevronRight className="mt-2 size-3.5 shrink-0 text-faint" />}
      </button>
      {pendingLeave && canDecide ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button type="button" variant="outline" className="h-[38px]" disabled={busy} onClick={() => onDecide(item, "rejected")}>
            <X className="size-3.5" strokeWidth={2.25} />
            {t("leave.reject")}
          </Button>
          <Button type="button" className="h-[38px]" disabled={busy} onClick={() => onDecide(item, "approved")}>
            <Check className="size-3.5" strokeWidth={2.25} />
            {t("leave.approve")}
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- page ---------- */

export default function DashboardPage() {
  const { t, locale } = useI18n();
  const user = useAuthStore((s) => s.user);
  const inbox = useTodayInbox();
  const [params, setParams] = useSearchParams();
  const view = parseInboxView(params.get("view"));
  const compact = useCompact();
  const canDecide = Boolean(user && can(user.role, "leave.manage"));
  const [greetingHour] = useState(() => new Date().getHours());

  const list = useMemo(() => itemsForView(inbox.items, view), [inbox.items, view]);
  const [selectedId, setSelectedId] = useState<string | null>(() => params.get("item"));

  // Deep link from the notifications menu (?item=…).
  const itemParam = params.get("item");
  const [lastItemParam, setLastItemParam] = useState(itemParam);
  if (itemParam !== lastItemParam) {
    setLastItemParam(itemParam);
    if (itemParam) setSelectedId(itemParam);
  }

  const selectedIndex = Math.max(0, list.findIndex((i) => i.id === selectedId));
  const selected = list.length ? list[selectedIndex] : null;

  const select = useCallback(
    (id: string | null) => {
      setSelectedId(id);
      if (params.get("item")) {
        const next = new URLSearchParams(params);
        next.delete("item");
        setParams(next, { replace: true });
      }
    },
    [params, setParams],
  );

  const decide = useCallback(
    async (item: InboxItem, status: "approved" | "rejected") => {
      if (item.kind !== "leave" || item.group !== "approvals" || !canDecide || inbox.mutating) return;
      const idx = list.findIndex((i) => i.id === item.id);
      const nextId = list[idx + 1]?.id ?? list[idx - 1]?.id ?? null;
      const ok = await inbox.decide(item.request.id, status);
      if (ok) select(nextId);
    },
    [canDecide, inbox, list, select],
  );

  // Keyboard: J/K (or ↓/↑) move, A approve, R reject.
  useEffect(() => {
    if (compact) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const el = event.target as HTMLElement | null;
      if (el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName))) return;
      if (document.querySelector("[role=dialog], [role=menu]")) return;
      const key = event.key.toLowerCase();
      if (key === "j" || key === "arrowdown" || key === "k" || key === "arrowup") {
        if (!list.length) return;
        event.preventDefault();
        const delta = key === "j" || key === "arrowdown" ? 1 : -1;
        const next = list[Math.min(list.length - 1, Math.max(0, selectedIndex + delta))];
        select(next.id);
        document.querySelector(`[data-item-id="${CSS.escape(next.id)}"]`)?.scrollIntoView({ block: "nearest" });
      } else if ((key === "a" || key === "r") && selected) {
        event.preventDefault();
        void decide(selected, key === "a" ? "approved" : "rejected");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compact, list, selectedIndex, selected, select, decide]);

  const source = inbox.source;
  const refreshAction = (
    <TopbarActions>
      <Button type="button" variant="ghost" size="sm" onClick={inbox.refresh} disabled={inbox.loading}>
        <RefreshCw className={cn("size-3.5", inbox.loading && "animate-spin")} />
        {t("inbox.refresh")}
      </Button>
    </TopbarActions>
  );

  if (!source) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-4 p-6">
        {refreshAction}
        {inbox.error ? (
          <p className="text-destructive">{t("inbox.loadError")}</p>
        ) : (
          <>
            <Skeleton className="h-9 w-80" />
            <Skeleton className="h-5 w-[520px] max-w-full" />
            <div className="grid flex-1 gap-4 lg:grid-cols-[432px_1fr]">
              <Skeleton className="h-full min-h-60" />
              <Skeleton className="hidden h-full lg:block" />
            </div>
          </>
        )}
      </div>
    );
  }

  const name = user ? givenName(user.name) : "";
  const grouped = groupOrder
    .map((g) => ({ id: g, items: list.filter((i) => i.group === g) }))
    .filter((g) => g.items.length > 0);
  const actionableCount = inbox.counts.all;

  if (compact) {
    return (
      <div className="min-h-0 flex-1 overflow-y-auto pb-4">
        {refreshAction}
        <div className="px-[18px] pt-1.5 pb-3">
          <div className="text-[12.5px] text-muted-foreground">
            {weekday(source.asOf, locale, true)}, {shortDate(source.asOf)}
          </div>
          <h1 className="text-[28px] leading-[1.15] font-semibold tracking-tight">
            {view === "all" ? t("inbox.view.all") : t(`inbox.view.${view}` as const)} · {view === "all" ? actionableCount : list.length}
          </h1>
          <Summary source={source} items={inbox.items} t={t} />
        </div>
        <Stats source={source} compact />
        {grouped.length === 0 ? <EmptyState /> : null}
        {grouped.map((g) => (
          <div key={g.id}>
            <div className="flex px-[18px] pt-3.5 pb-2 text-[11.5px] font-semibold tracking-[0.02em] text-faint uppercase">
              {t(groupKey[g.id])}
              {g.id !== "fyi" ? ` · ${g.items.length}` : ""}
            </div>
            {g.items.map((item) => (
              <CompactCard
                key={item.id}
                item={item}
                source={source}
                canDecide={canDecide}
                busy={inbox.mutating}
                onDecide={(it, status) => void decide(it, status)}
                onOpen={() => select(item.id)}
              />
            ))}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      {refreshAction}
      <div className="flex shrink-0 items-end gap-6 border-b border-line-subtle px-7 pt-[22px] pb-[18px]">
        <div className="min-w-0">
          <h1 className="text-[26px] leading-[1.15] font-semibold tracking-tight">{t(greetingKey(greetingHour), { name })}</h1>
          <Summary source={source} items={inbox.items} t={t} />
        </div>
        <Stats source={source} />
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[minmax(340px,432px)_1fr]">
        <div role="listbox" aria-label={t("nav.inbox")} className="min-h-0 overflow-y-auto border-r border-line-subtle pt-1.5 pb-5">
          {grouped.length === 0 ? <EmptyState /> : null}
          {grouped.map((g) => (
            <div key={g.id} role="group">
              <GroupHeader id={g.id} count={g.items.length} t={t} />
              {g.items.map((item) => (
                <InboxRow key={item.id} item={item} source={source} selected={selected?.id === item.id} onSelect={() => select(item.id)} />
              ))}
            </div>
          ))}
        </div>
        <div className="@container flex min-h-0 flex-col gap-[22px] overflow-y-auto px-8 pt-6 pb-7">
          {selected ? (
            <InboxPreview
              key={selected.id}
              item={selected}
              source={source}
              canDecide={canDecide}
              busy={inbox.mutating}
              onDecide={(status) => void decide(selected, status)}
            />
          ) : (
            <EmptyState />
          )}
          <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-dashed border-border pt-3.5 text-xs text-faint">
            <span className="inline-flex items-center gap-1">
              <Kbd>J</Kbd> <Kbd>K</Kbd> {t("inbox.keys.move")}
            </span>
            {canDecide ? (
              <>
                <span className="inline-flex items-center gap-1">
                  <Kbd>A</Kbd> {t("inbox.keys.approve")}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Kbd>R</Kbd> {t("inbox.keys.reject")}
                </span>
              </>
            ) : null}
            <span className="flex-1" />
            <span className="tabular-nums">
              {list.length ? selectedIndex + 1 : 0} / {list.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}


