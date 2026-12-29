"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeftRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { TransferFormDialog } from "@/components/hr/transfer-form-dialog";
import { notifyApiResourceChanged } from "@/hooks/api-resource-events";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import type { OrgUnit } from "@/lib/org/types";
import type { JobGrade, JobTitle } from "@/types/org";
import { apiDelete, apiList } from "@/services/api";
import {
  factoryBadge,
  formatTransferDate,
  sideUnitName,
  transferErrorMessage,
  transfersPath,
  type EmployeeTransfer,
  type TransferEvaluation,
  type TransferSide,
} from "@/lib/hr/transfers";
import { cn, getPageNumbers } from "@/lib/utils";

const PAGE_SIZES = [5, 10, 20, 50];

const EVAL_CLASS: Record<TransferEvaluation, { badge: string; dot: string }> = {
  good: {
    badge: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300",
    dot: "bg-emerald-500",
  },
  passed: {
    badge: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300",
    dot: "bg-blue-500",
  },
  failed: {
    badge: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
    dot: "bg-amber-500",
  },
};

function EvaluationBadge({ value }: { value: TransferEvaluation }) {
  const { t } = useI18n();
  const tone = EVAL_CLASS[value];
  return (
    <span
      className={cn(
        "inline-flex h-[22px] items-center gap-1.5 rounded-full border px-2 text-[11.5px] font-semibold whitespace-nowrap",
        tone.badge,
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", tone.dot)} aria-hidden />
      {t(("hr.transfer.eval." + value) as "hr.transfer.eval.good")}
    </span>
  );
}

function FactoryBadge({ text }: { text: string }) {
  return (
    <span className="inline-flex h-5 items-center rounded-[6px] border border-blue-100 bg-blue-50 px-[7px] text-[11.5px] font-semibold whitespace-nowrap text-blue-700 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300">
      {text}
    </span>
  );
}

function SideCell({ side, units }: { side: TransferSide; units: OrgUnit[] }) {
  const unit = sideUnitName(side);
  return (
    <div className="min-w-0">
      {side.factoryId || side.factoryName ? (
        <FactoryBadge text={factoryBadge(side.factoryId, side.factoryName, units)} />
      ) : null}
      {unit ? <span className="mt-[3px] block text-[11.5px] leading-[1.35] text-slate-500 dark:text-muted-foreground">{unit}</span> : null}
      {!side.factoryId && !side.factoryName && !unit ? (
        <span className="text-[11.5px] text-slate-400 dark:text-muted-foreground">—</span>
      ) : null}
    </div>
  );
}

type CmpRow = { key: string; label: string; from: string | null; to: string | null };

function pathValue(side: TransferSide, type: string): string | null {
  const node = side.orgPath.find((n) => n.type === type);
  return node?.name ?? null;
}

function Comparison({ row }: { row: EmployeeTransfer }) {
  const { t } = useI18n();
  const types = ["group", "company", "division", "factory", "department", "team"];
  const present = types.filter((type) => pathValue(row.from, type) || pathValue(row.to, type));
  const unitRows: CmpRow[] = present.map((type) => ({
    key: type,
    label: enumLabel(t, "org", type),
    from: pathValue(row.from, type),
    to: pathValue(row.to, type),
  }));
  const jobRows: CmpRow[] = [
    { key: "grade", label: t("field.jobGradeId"), from: row.from.jobGradeName, to: row.to.jobGradeName },
    { key: "title", label: t("field.jobTitleId"), from: row.from.jobTitleName, to: row.to.jobTitleName },
    {
      key: "mgmt",
      label: t("field.managementTitle"),
      from: row.from.managementTitle,
      to: row.to.managementTitle,
    },
    { key: "loc", label: t("field.workLocation"), from: row.from.workLocation, to: row.to.workLocation },
  ];

  const cell = (r: CmpRow, side: "from" | "to") => {
    const value = side === "from" ? r.from : r.to;
    const other = side === "from" ? r.to : r.from;
    const changed = side === "to" && (value ?? "") !== (other ?? "");
    const missing = !value;
    return (
      <div
        key={r.key + side}
        className={cn(
          "flex min-w-0 flex-col gap-0.5 rounded-[6px] px-2 py-1.5",
          changed && "bg-amber-50 dark:bg-amber-950/30",
        )}
      >
        <span className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-muted-foreground">
          {r.label}
          {changed ? (
            <span className="rounded-[4px] bg-amber-100 px-1 text-[10px] leading-[15px] font-semibold text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
              {t("hr.transfer.changed")}
            </span>
          ) : null}
        </span>
        <span
          className={cn(
            "text-[12.5px] leading-[1.35] break-words",
            missing ? "text-slate-400 dark:text-muted-foreground" : "font-medium text-foreground",
          )}
        >
          {value || (r.key === "grade" || r.key === "title" ? t("hr.transfer.notUpdated") : "—")}
        </span>
      </div>
    );
  };

  const header = (side: "from" | "to") => {
    const s = side === "from" ? row.from : row.to;
    return (
      <div className="flex min-w-0 items-center gap-2 border-b border-border px-2 pb-2.5">
        <span className="text-[12.5px] font-bold text-foreground">
          {side === "from" ? t("hr.transfer.from") : t("hr.transfer.to")}
        </span>
        {s.factoryId || s.factoryName ? (
          <>
            <FactoryBadge text={factoryBadge(s.factoryId, s.factoryName, [])} />
            <span className="truncate text-[12px] font-medium text-slate-600 dark:text-muted-foreground">{s.factoryName}</span>
          </>
        ) : sideUnitName(s) ? (
          <span className="truncate text-[12px] font-medium text-slate-600 dark:text-muted-foreground">{sideUnitName(s)}</span>
        ) : null}
      </div>
    );
  };

  return (
    <div className="rounded-[10px] border border-border bg-background px-3 py-3">
      <div className="grid grid-cols-2 gap-x-3 gap-y-1 sm:gap-x-5">
        {header("from")}
        {header("to")}
        {unitRows.length ? (
          <>
            <p className="px-2 pt-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-slate-500 uppercase dark:text-muted-foreground">
              {t("hr.transfer.section.unit")}
            </p>
            <p className="px-2 pt-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-slate-500 uppercase dark:text-muted-foreground">
              {t("hr.transfer.section.unit")}
            </p>
          </>
        ) : null}
        {unitRows.map((r) => (
          <Fragment key={r.key}>
            {cell(r, "from")}
            {cell(r, "to")}
          </Fragment>
        ))}
        <p className="px-2 pt-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-slate-500 uppercase dark:text-muted-foreground">
          {t("hr.transfer.section.job")}
        </p>
        <p className="px-2 pt-2.5 pb-1 text-[11px] font-semibold tracking-[0.05em] text-slate-500 uppercase dark:text-muted-foreground">
          {t("hr.transfer.section.job")}
        </p>
        {jobRows.map((r) => (
          <Fragment key={r.key}>
            {cell(r, "from")}
            {cell(r, "to")}
          </Fragment>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-2 pt-2 text-[11.5px] text-slate-500 dark:border-border dark:text-muted-foreground">
        <span>
          {t("hr.transfer.decisionNo")}: <span className="font-medium text-foreground">{row.decisionNo || "—"}</span>
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="size-2.5 rounded-[3px] border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/40" aria-hidden />
          {t("hr.transfer.changedLegend")}
        </span>
      </div>
    </div>
  );
}

export function TransferHistoryPanel({
  employeeId,
  employeeLabel,
  canManage,
  units,
  jobGrades,
  jobTitles,
  onCountChange,
  onApplied,
}: {
  employeeId: string;
  employeeLabel?: string;
  canManage: boolean;
  units: OrgUnit[];
  jobGrades: JobGrade[];
  jobTitles: JobTitle[];
  onCountChange?: (count: number) => void;
  /** Called after a save that updated the employee profile. */
  onApplied?: () => void;
}) {
  const { t } = useI18n();
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [rows, setRows] = useState<EmployeeTransfer[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [form, setForm] = useState<{ record: EmployeeTransfer | null } | null>(null);
  // Bumped on every open so the form starts from fresh state.
  const [formSeq, setFormSeq] = useState(0);
  const [deleting, setDeleting] = useState<EmployeeTransfer | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    apiList<EmployeeTransfer>(transfersPath(employeeId), { page, pageSize })
      .then((res) => {
        if (cancelled) return;
        const lastPage = Math.max(1, Math.ceil(res.page.total / pageSize));
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }
        setRows(res.data);
        setTotal(res.page.total);
        onCountChange?.(res.page.total);
      })
      .catch((err) => {
        if (!cancelled) setError(transferErrorMessage(err, t));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // t is stable per locale; reloadKey forces a refetch after writes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId, page, pageSize, reloadKey]);

  useEffect(() => {
    if (tableScrollRef.current) tableScrollRef.current.scrollTop = 0;
  }, [page, pageSize]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  async function confirmDelete() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await apiDelete(transfersPath(employeeId) + "/" + encodeURIComponent(deleting.id));
      toast.success(t("hr.transfer.toast.deleted"));
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(transferErrorMessage(err, t));
    } finally {
      setDeleteBusy(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageNumbers = getPageNumbers(page, totalPages);
  const colCount = canManage ? 6 : 5;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-3 pb-2.5 sm:px-6 sm:pt-5">
        <p className="text-[13px] font-semibold text-slate-700 dark:text-foreground">
          {t("hr.transfer.history")}
          {total ? <span className="font-medium text-muted-foreground"> · {total}</span> : null}
        </p>
        {canManage ? (
          <Button type="button" size="sm" className="h-8 gap-1 px-3 text-xs" onClick={() => {
              setFormSeq((n) => n + 1);
              setForm({ record: null });
            }}>
            <Plus className="size-3.5" aria-hidden />
            {t("hr.transfer.add")}
          </Button>
        ) : null}
      </div>

      <div
        ref={tableScrollRef}
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-3 sm:px-6 sm:pb-4"
      >
        {error ? (
          <div className="rounded-[10px] border border-dashed border-slate-300 px-4 py-6 text-center text-[13px] text-destructive dark:border-border">
            {error}
          </div>
        ) : loading && rows.length === 0 ? (
          <div className="flex items-center justify-center py-10">
            <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden />
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center gap-1 rounded-[10px] border border-dashed border-slate-300 bg-background px-4 py-6 text-center dark:border-border">
            <span className="mb-0.5 flex size-10 items-center justify-center rounded-full bg-sunk text-muted-foreground">
              <ArrowLeftRight className="size-[18px]" aria-hidden />
            </span>
            <p className="text-[13px] font-semibold text-foreground">{t("hr.transfer.empty")}</p>
            {canManage ? <p className="text-xs text-muted-foreground">{t("hr.transfer.emptyHint")}</p> : null}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[10px] border border-border">
            <table className="w-full border-collapse text-[12.5px]">
              <thead>
                <tr className="bg-sidebar text-left text-[11px] font-semibold tracking-[0.04em] text-muted-foreground uppercase">
                  <th className="border-b border-border px-2.5 py-2 whitespace-nowrap">{t("hr.transfer.effectiveDate")}</th>
                  <th className="border-b border-border px-2.5 py-2">{t("hr.transfer.from")}</th>
                  <th className="border-b border-border px-2.5 py-2">{t("hr.transfer.to")}</th>
                  <th className="border-b border-border px-2.5 py-2">{t("field.managementTitle")}</th>
                  <th className="border-b border-border px-2.5 py-2">{t("hr.transfer.evaluation")}</th>
                  {canManage ? <th className="w-10 border-b border-border px-1 py-2" /> : null}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const open = expanded === row.id;
                  const prev = row.from.managementTitle?.trim() || "";
                  const curr = row.to.managementTitle?.trim() || "";
                  const mgmtChanged = prev !== curr;
                  return (
                    <Fragment key={row.id}>
                      <tr
                        className={cn(
                          "cursor-pointer border-b border-slate-100 align-top hover:bg-slate-100 dark:border-border/60 dark:hover:bg-muted/50",
                          open && "bg-slate-50 dark:bg-muted/40",
                        )}
                        onClick={() => setExpanded(open ? null : row.id)}
                        aria-expanded={open}
                      >
                        <td className="px-2.5 py-2 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                            <ChevronDown
                              className={cn("size-3.5 text-slate-500 transition-transform", !open && "-rotate-90")}
                              aria-hidden
                            />
                            {formatTransferDate(row.effectiveDate)}
                          </span>
                        </td>
                        <td className="px-2.5 py-2">
                          <SideCell side={row.from} units={units} />
                        </td>
                        <td className="px-2.5 py-2">
                          <SideCell side={row.to} units={units} />
                        </td>
                        <td className="px-2.5 py-2">
                          {mgmtChanged && prev ? (
                            <span className="mb-0.5 block text-[11.5px] text-slate-500 dark:text-muted-foreground">
                              {t("hr.transfer.previous")}: {prev}
                            </span>
                          ) : null}
                          <span className="font-medium text-foreground">{curr || "—"}</span>
                        </td>
                        <td className="px-2.5 py-2">
                          {row.evaluation ? (
                            <div className="flex flex-col items-start gap-[3px]">
                              <EvaluationBadge value={row.evaluation} />
                              {row.evaluationNote ? (
                                <span className="text-[11.5px] leading-[1.35] text-slate-500 dark:text-muted-foreground">
                                  {row.evaluationNote}
                                </span>
                              ) : null}
                            </div>
                          ) : row.evaluationNote ? (
                            <span className="text-[11.5px] text-slate-500 dark:text-muted-foreground">{row.evaluationNote}</span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                        {canManage ? (
                          <td className="px-1 py-1.5 text-right" onClick={(e) => e.stopPropagation()}>
                            <DropdownMenu>
                              <DropdownMenuTrigger
                                render={
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-8"
                                    aria-label={t("hr.transfer.actions")}
                                  />
                                }
                              >
                                <MoreHorizontal className="size-4" aria-hidden />
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="min-w-[8rem]">
                                <DropdownMenuItem
                                  onClick={() => {
                                    setFormSeq((n) => n + 1);
                                    setForm({ record: row });
                                  }}
                                >
                                  <Pencil className="size-4 text-orange-600" aria-hidden />
                                  {t("common.edit")}
                                </DropdownMenuItem>
                                <DropdownMenuItem variant="destructive" onClick={() => setDeleting(row)}>
                                  <Trash2 className="size-4" aria-hidden />
                                  {t("common.delete")}
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        ) : null}
                      </tr>
                      {open ? (
                        <tr className="border-b border-slate-100 dark:border-border/60">
                          <td colSpan={colCount} className="bg-slate-50/60 px-2.5 py-2.5 dark:bg-muted/20">
                            <Comparison row={row} />
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </div>

      {total > 0 && !error ? (
        <div className="flex shrink-0 flex-col gap-1.5 border-t border-border bg-background px-4 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-2 sm:px-6 sm:py-3">
          <p className="text-xs text-muted-foreground tabular-nums">
            {t("hr.transfer.showing", {
              from: (page - 1) * pageSize + 1,
              to: Math.min(page * pageSize, total),
              total,
            })}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start sm:gap-4">
            <div className="flex items-center gap-2">
              <p className="text-xs text-muted-foreground">{t("table.rowsPerPage")}</p>
              <Select
                value={String(pageSize)}
                onValueChange={(value) => {
                  setPageSize(Number(value));
                  setPage(1);
                }}
              >
                <SelectTrigger size="sm" className="h-8 w-[4.75rem] shrink-0 gap-1 px-2 text-xs shadow-none">
                  <SelectValue className="tabular-nums" />
                </SelectTrigger>
                <SelectContent side="top" align="end" className="p-1">
                  {PAGE_SIZES.map((size) => (
                    <SelectItem key={size} value={String(size)} className="min-h-7 gap-1.5 px-2 py-1 text-xs tabular-nums">
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="hidden h-8 w-8 md:inline-flex"
                onClick={() => setPage(1)}
                disabled={page <= 1}
                aria-label={t("table.first")}
              >
                <ChevronsLeft className="size-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                aria-label={t("common.previous")}
              >
                <ChevronLeft className="size-4" />
              </Button>
              {pageNumbers.map((n, index) =>
                n === "..." ? (
                  <span key={"e" + index} className="px-1 text-sm text-muted-foreground">
                    ...
                  </span>
                ) : (
                  <Button
                    key={n}
                    type="button"
                    variant={page === n ? "default" : "outline"}
                    className="h-8 min-w-8 px-2"
                    onClick={() => setPage(n)}
                    aria-label={t("table.goToPage", { page: n })}
                  >
                    {n}
                  </Button>
                ),
              )}
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                aria-label={t("common.next")}
              >
                <ChevronRight className="size-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="hidden h-8 w-8 md:inline-flex"
                onClick={() => setPage(totalPages)}
                disabled={page >= totalPages}
                aria-label={t("table.last")}
              >
                <ChevronsRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {canManage ? (
        <>
          <TransferFormDialog
            key={formSeq}
            open={form !== null}
            onOpenChange={(next) => {
              if (!next) setForm(null);
            }}
            employeeId={employeeId}
            employeeLabel={employeeLabel}
            record={form?.record ?? null}
            units={units}
            jobGrades={jobGrades}
            jobTitles={jobTitles}
            onSaved={(applied) => {
              reload();
              if (applied) {
                notifyApiResourceChanged("employees");
                onApplied?.();
              }
            }}
          />
          <ConfirmDeleteDialog
            open={deleting !== null}
            label={deleting ? t("hr.transfer.deleteLabel", { date: formatTransferDate(deleting.effectiveDate) }) : ""}
            deleting={deleteBusy}
            onOpenChange={(next) => {
              if (!next) setDeleting(null);
            }}
            onConfirm={() => void confirmDelete()}
          />
        </>
      ) : null}
    </div>
  );
}
