"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight, Briefcase, Building2, Check, CircleHelp, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { AppDialog, DialogFieldGrid, DialogFormBody } from "@/components/shared/app-dialog";
import { ProfileBusinessBlock } from "@/components/hr/employee-form-dialog";
import { Input } from "@/components/ui/input";
import { getUnitPath } from "@/lib/org/tree";
import { ApiClientError } from "@/services/api";
import { deriveTransferFactory } from "@/lib/hr/transfer-factory";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import {
  FormFieldShell,
  FormSelectField,
  FormTextField,
  dialogFieldControlClass,
  formFieldErrorClass,
} from "@/components/shared/form-field";
import { OrgUnitCascadeSelect } from "@/components/org/org-unit-cascade-select";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { catalogRecordIsActive } from "@/lib/catalog/record-status";
import { useI18n } from "@/lib/i18n/use-i18n";
import type { OrgUnit } from "@/lib/org/types";
import type { JobGrade, JobTitle } from "@/types/org";
import { apiGet, apiListAll, apiPatch, apiPost } from "@/services/api";
import {
  todayInVietnam,
  transferErrorMessage,
  transfersPath,
  TRANSFER_EVALUATIONS,
  type EmployeeTransfer,
  type TransferDefaults,
  type TransferEvaluation,
  type TransferSideInput,
} from "@/lib/hr/transfers";
import { cn } from "@/lib/utils";

type Mode = "new" | "history";

type SideDraft = {
  orgUnitId: string;
  jobGradeId: string;
  jobTitleId: string;
  managementTitle: string;
  workLocation: string;
};

const EMPTY_SIDE: SideDraft = {
  orgUnitId: "",
  jobGradeId: "",
  jobTitleId: "",
  managementTitle: "",
  workLocation: "",
};

function sideFromPlacement(
  p: {
    orgUnitId: string | null;
    jobGradeId: string | null;
    jobTitleId: string | null;
    managementTitle: string | null;
    workLocation: string | null;
  },
): SideDraft {
  return {
    orgUnitId: p.orgUnitId ?? "",
    jobGradeId: p.jobGradeId ?? "",
    jobTitleId: p.jobTitleId ?? "",
    managementTitle: p.managementTitle ?? "",
    workLocation: p.workLocation ?? "",
  };
}

function InfoTip({ text, label }: { text: string; label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            role="img"
            aria-label={label}
            tabIndex={0}
            className="inline-flex size-[18px] shrink-0 cursor-help items-center justify-center rounded-full text-slate-500 hover:text-foreground dark:text-muted-foreground"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onPointerDown={(e) => e.stopPropagation()}
          />
        }
      >
        <CircleHelp className="size-3.5" strokeWidth={1.75} aria-hidden />
      </TooltipTrigger>
      <TooltipContent side="bottom" className="max-w-[320px] text-left leading-[18px]">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}

function SidePanel({
  side,
  draft,
  onChange,
  units,
  jobGrades,
  jobTitles,
  errors,
  idPrefix,
}: {
  side: "from" | "to";
  draft: SideDraft;
  onChange: (patch: Partial<SideDraft>) => void;
  units: OrgUnit[];
  jobGrades: JobGrade[];
  jobTitles: JobTitle[];
  errors: Partial<Record<string, string>>;
  idPrefix: string;
}) {
  const { t } = useI18n();

  // Same options as the employee form; the stored value stays visible even if now inactive.
  const gradeOptions = useMemo(
    () =>
      jobGrades
        .filter((g) => catalogRecordIsActive(g) || g.id === draft.jobGradeId)
        .slice()
        .sort((a, b) => a.rankOrder - b.rankOrder)
        .map((g) => ({ value: g.id, label: g.name })),
    [jobGrades, draft.jobGradeId],
  );

  const titleOptions = useMemo(() => {
    if (!draft.jobGradeId) return [];
    return jobTitles
      .filter(
        (title) =>
          title.jobGradeId === draft.jobGradeId &&
          (catalogRecordIsActive(title) || title.id === draft.jobTitleId),
      )
      .map((title) => ({ value: title.id, label: title.name }));
  }, [jobTitles, draft.jobGradeId, draft.jobTitleId]);

  return (
    <section className="flex min-w-0 flex-col gap-3.5">
      <h3 className="text-[13px] font-bold tracking-[0.04em] text-slate-700 uppercase dark:text-foreground">
        {side === "from" ? t("hr.transfer.from") : t("hr.transfer.to")}
      </h3>
      <ProfileBusinessBlock
        tone="identity"
        title={t("hr.wizard.block.org")}
        icon={<Building2 strokeWidth={1.75} />}
      >
        <DialogFieldGrid>
          <OrgUnitCascadeSelect
            units={units}
            value={draft.orgUnitId}
            invalid={Boolean(errors[side + ".orgUnitId"])}
            onValueChange={(orgUnitId) => onChange({ orgUnitId })}
            includeUnitIds={[draft.orgUnitId]}
            idPrefix={idPrefix + "-org"}
          />
          {errors[side + ".orgUnitId"] ? (
            <p className={cn(formFieldErrorClass, "sm:col-span-12")}>{errors[side + ".orgUnitId"]}</p>
          ) : null}
        </DialogFieldGrid>
      </ProfileBusinessBlock>

      <ProfileBusinessBlock
        tone="citizen"
        title={t("hr.wizard.block.role")}
        icon={<Briefcase strokeWidth={1.75} />}
      >
        <DialogFieldGrid>
          <FormSelectField
            id={idPrefix + "-grade"}
            label={t("field.jobGradeId")}
            value={draft.jobGradeId}
            invalid={Boolean(errors[side + ".jobGradeId"])}
            onValueChange={(v) =>
              onChange({
                jobGradeId: v,
                jobTitleId: "",
                managementTitle: "",
              })
            }
            options={gradeOptions}
            layout="half"
          />
          <FormSelectField
            id={idPrefix + "-title"}
            label={t("field.jobTitleId")}
            value={draft.jobTitleId}
            invalid={Boolean(errors[side + ".jobTitleId"])}
            onValueChange={(v) => {
              const title = v ? jobTitles.find((item) => item.id === v) : undefined;
              onChange({
                jobTitleId: v,
                managementTitle: title?.name ?? "",
              });
            }}
            options={titleOptions}
            error={errors[side + ".jobTitleId"]}
            layout="half"
          />
          <FormFieldShell id={idPrefix + "-mgmt"} label={t("field.managementTitle")} layout="half">
            <Input
              id={idPrefix + "-mgmt"}
              value={draft.managementTitle}
              onChange={(e) => onChange({ managementTitle: e.target.value })}
            />
          </FormFieldShell>
          <FormFieldShell
            id={idPrefix + "-location"}
            label={t("field.workLocation")}
            layout="half"
            error={errors[side + ".workLocation"]}
          >
            <Input
              id={idPrefix + "-location"}
              value={draft.workLocation}
              aria-invalid={errors[side + ".workLocation"] ? true : undefined}
              onChange={(e) => onChange({ workLocation: e.target.value })}
            />
          </FormFieldShell>
        </DialogFieldGrid>
      </ProfileBusinessBlock>
    </section>
  );
}

export function TransferFormDialog({
  open,
  onOpenChange,
  employeeId,
  employeeLabel,
  record,
  units,
  jobGrades,
  jobTitles,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employeeId: string;
  employeeLabel?: string;
  /** null = create */
  record: EmployeeTransfer | null;
  units: OrgUnit[];
  jobGrades: JobGrade[];
  jobTitles: JobTitle[];
  /** applied = employee profile was updated from the To side. */
  onSaved: (applied: boolean) => void;
}) {
  const { t } = useI18n();
  const editing = record !== null;
  const [mode, setMode] = useState<Mode>("new");
  const [effectiveDate, setEffectiveDate] = useState(() => (record ? record.effectiveDate : todayInVietnam()));
  const [decisionNo, setDecisionNo] = useState(() => record?.decisionNo ?? "");
  /** From side as edited by the user (edit mode starts from the stored snapshot). */
  const [fromDraft, setFromDraft] = useState<SideDraft>(() => (record ? sideFromPlacement(record.from) : EMPTY_SIDE));
  const [to, setTo] = useState<SideDraft>(() => (record ? sideFromPlacement(record.to) : EMPTY_SIDE));
  const [evaluation, setEvaluation] = useState<TransferEvaluation | "">(() => record?.evaluation ?? "");
  const [evaluationNote, setEvaluationNote] = useState(() => record?.evaluationNote ?? "");
  const [apply, setApply] = useState(() => record === null);
  const [defaults, setDefaults] = useState<TransferDefaults | null>(null);
  const [defaultsSettled, setDefaultsSettled] = useState(false);
  const [others, setOthers] = useState<{ id: string; effectiveDate: string; createdAt: string }[] | null>(null);
  const [fromEdited, setFromEdited] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<Partial<Record<string, string>>>({});
  const [saving, setSaving] = useState(false);
  // Stored snapshots at open; edit sends only fields that differ from these.
  const initialFrom = useMemo(() => (record ? sideFromPlacement(record.from) : EMPTY_SIDE), [record]);
  const initialTo = useMemo(() => (record ? sideFromPlacement(record.to) : EMPTY_SIDE), [record]);

  // Load defaults once per open; they do not depend on the chosen effective date.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    apiGet<TransferDefaults>(transfersPath(employeeId) + "/defaults")
      .then((d) => {
        if (!cancelled) setDefaults(d);
      })
      .catch(() => {
        if (!cancelled) setDefaults(null);
      })
      .finally(() => {
        if (!cancelled) setDefaultsSettled(true);
      });
    return () => {
      cancelled = true;
    };
  }, [open, employeeId]);

  // Existing transfers, to tell whether this record is (or becomes) the latest one.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    apiListAll<EmployeeTransfer>(transfersPath(employeeId))
      .then((rows) => {
        if (!cancelled) setOthers(rows.map((r) => ({ id: r.id, effectiveDate: r.effectiveDate, createdAt: r.createdAt })));
      })
      .catch(() => {
        if (!cancelled) setOthers(null);
      });
    return () => {
      cancelled = true;
    };
  }, [open, employeeId]);

  const loadingDefaults = !defaultsSettled;

  // Prefill only the From side on create, until the user edits it.
  const from: SideDraft = (() => {
    if (editing || fromEdited) return fromDraft;
    if (!defaults) return EMPTY_SIDE;
    if (mode === "new") return sideFromPlacement(defaults.current);
    return defaults.latest ? sideFromPlacement(defaults.latest.to) : EMPTY_SIDE;
  })();

  const today = todayInVietnam();
  const applyAllowed = useMemo(() => {
    if (!editing && mode === "history") return false;
    if (!effectiveDate || effectiveDate > today) return false;
    if (!others) return false;
    const rest = others.filter((o) => !record || o.id !== record.id);
    if (rest.length === 0) return true;
    // Latest = greatest effectiveDate, then newest createdAt.
    const top = rest.reduce((a, b) => {
      if (b.effectiveDate !== a.effectiveDate) return b.effectiveDate > a.effectiveDate ? b : a;
      return b.createdAt > a.createdAt ? b : a;
    });
    if (effectiveDate !== top.effectiveDate) return effectiveDate > top.effectiveDate;
    if (!editing || !record) return true;
    return record.createdAt > top.createdAt;
  }, [editing, mode, effectiveDate, today, others, record]);

  const applyChecked = applyAllowed && apply;

  function patchFrom(patch: Partial<SideDraft>) {
    setServerErrors({});
    setFromEdited(true);
    setFromDraft({ ...from, ...patch });
  }

  function switchMode(next: Mode) {
    if (next === mode) return;
    setMode(next);
    setFromEdited(false);
    setApply(next === "new");
    setSubmitted(false);
    setServerErrors({});
  }

  const factories = useMemo(() => units.filter((u) => u.type === "factory"), [units]);

  /** Same derivation as the server. An unchanged side of an edited record keeps its stored factory. */
  function resolveSide(side: "from" | "to", d: SideDraft): { id: string | null; field: "orgUnitId" | "workLocation" } {
    const stored = record ? record[side] : null;
    const initial = side === "from" ? initialFrom : initialTo;
    if (
      stored &&
      d.orgUnitId === initial.orgUnitId &&
      d.workLocation.trim() === initial.workLocation.trim()
    ) {
      const prev = deriveTransferFactory(getUnitPath(units, d.orgUnitId), d.workLocation, factories);
      return { id: stored.factoryId, field: prev && prev.source !== "work_location" ? "orgUnitId" : "workLocation" };
    }
    const derived = deriveTransferFactory(d.orgUnitId ? getUnitPath(units, d.orgUnitId) : [], d.workLocation, factories);
    return {
      id: derived?.factory.id ?? null,
      field: derived && derived.source !== "work_location" ? "orgUnitId" : "workLocation",
    };
  }

  function factoryErrors(): Partial<Record<string, string>> {
    const out: Partial<Record<string, string>> = {};
    const f = resolveSide("from", from);
    const tt = resolveSide("to", to);
    if (f.id && tt.id && f.id === tt.id) {
      out["to." + tt.field] = t("hr.transfer.error.sameFactory");
    }
    return out;
  }

  function validate(): boolean {
    setSubmitted(true);
    setServerErrors({});
    return Boolean(effectiveDate) && Boolean(to.orgUnitId) && Object.keys(factoryErrors()).length === 0;
  }

  const errors: Partial<Record<string, string>> = {
    ...(submitted && !effectiveDate ? { effectiveDate: t("api.validation.required") } : {}),
    ...(submitted && !to.orgUnitId ? { "to.orgUnitId": t("api.validation.required") } : {}),
    ...factoryErrors(),
    ...serverErrors,
  };

  function sideBody(d: SideDraft): TransferSideInput {
    return {
      orgUnitId: d.orgUnitId || null,
      jobGradeId: d.jobGradeId || null,
      jobTitleId: d.jobTitleId || null,
      managementTitle: d.managementTitle.trim() || null,
      workLocation: d.workLocation.trim() || null,
    };
  }

  /** Only changed fields, so unchanged ids keep their stored snapshots. */
  function sideDiff(d: SideDraft, initial: SideDraft): TransferSideInput | undefined {
    const out: TransferSideInput = {};
    const keys = ["orgUnitId", "jobGradeId", "jobTitleId"] as const;
    for (const k of keys) {
      if (d[k] !== initial[k]) out[k] = d[k] || null;
    }
    if (d.managementTitle.trim() !== initial.managementTitle.trim()) {
      out.managementTitle = d.managementTitle.trim() || null;
    }
    if (d.workLocation.trim() !== initial.workLocation.trim()) {
      out.workLocation = d.workLocation.trim() || null;
    }
    return Object.keys(out).length ? out : undefined;
  }

  async function submit() {
    if (!validate()) return;
    setSaving(true);
    try {
      let applied = false;
      if (editing && record) {
        const body: Record<string, unknown> = {};
        if (effectiveDate !== record.effectiveDate) body.effectiveDate = effectiveDate;
        if ((decisionNo.trim() || null) !== (record.decisionNo ?? null)) body.decisionNo = decisionNo.trim() || null;
        if ((evaluation || null) !== (record.evaluation ?? null)) body.evaluation = evaluation || null;
        if ((evaluationNote.trim() || null) !== (record.evaluationNote ?? null)) {
          body.evaluationNote = evaluationNote.trim() || null;
        }
        const fd = sideDiff(from, initialFrom);
        const td = sideDiff(to, initialTo);
        if (fd) body.from = fd;
        if (td) body.to = td;
        if (applyChecked) body.applyToEmployee = true;
        if (Object.keys(body).length > 0) {
          await apiPatch(transfersPath(employeeId) + "/" + encodeURIComponent(record.id), body);
        }
        applied = applyChecked;
      } else {
        await apiPost(transfersPath(employeeId), {
          effectiveDate,
          decisionNo: decisionNo.trim() || null,
          evaluation: evaluation || null,
          evaluationNote: evaluationNote.trim() || null,
          from: sideBody(from),
          to: sideBody(to),
          applyToEmployee: applyChecked,
        });
        applied = applyChecked;
      }
      toast.success(editing ? t("hr.transfer.toast.updated") : t("hr.transfer.toast.created"));
      onOpenChange(false);
      onSaved(applied);
    } catch (err) {
      if (err instanceof ApiClientError) {
        const next: Partial<Record<string, string>> = {};
        for (const detail of err.details) {
          if (detail.code === "same_factory") {
            next["to." + resolveSide("to", to).field] = t("hr.transfer.error.sameFactory");
          } else if (
            detail.code === "inactive" &&
            /^(from|to)\.(orgUnitId|workLocation)$/.test(detail.field)
          ) {
            next[detail.field] = t("hr.transfer.error.inactive");
          }
        }
        setServerErrors(next);
      }
      toast.error(transferErrorMessage(err, t));
    } finally {
      setSaving(false);
    }
  }

  const gradesWithSnapshot = useMemo(() => {
    const extra: JobGrade[] = [];
    for (const s of record ? [record.from, record.to] : []) {
      if (s.jobGradeId && !jobGrades.some((g) => g.id === s.jobGradeId)) {
        extra.push({
          id: s.jobGradeId,
          code: "",
          name: s.jobGradeName ?? "—",
          description: "",
          rankOrder: 999,
          active: false,
          createdAt: "",
          updatedAt: "",
        });
      }
    }
    return extra.length ? [...jobGrades, ...extra] : jobGrades;
  }, [jobGrades, record]);

  return (
    <AppDialog open={open} onOpenChange={onOpenChange} size="xl" className="sm:w-[min(1120px,calc(100%-2rem))] sm:min-h-0">
      <DialogFormShell
        title={editing ? t("hr.transfer.editTitle") : t("hr.transfer.addTitle")}
        description={employeeLabel}
        icon={<ArrowLeftRight aria-hidden />}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              {t("common.cancel")}
            </Button>
            <Button type="button" onClick={() => void submit()} disabled={saving || loadingDefaults}>
              {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {t("hr.transfer.save")}
            </Button>
          </>
        }
      >
        <DialogFormBody className="gap-3.5 space-y-3.5">
          {!editing ? (
            <div className="grid grid-cols-2 gap-1 rounded-[9px] border border-slate-200 bg-slate-100 p-1 dark:border-border dark:bg-muted" role="radiogroup">
              {(["new", "history"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={mode === m}
                  onClick={() => switchMode(m)}
                  className={cn(
                    "flex h-[34px] cursor-pointer items-center justify-center rounded-[6px] text-[13px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    mode === m
                      ? "bg-white font-semibold text-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.12)] dark:bg-background dark:text-foreground"
                      : "font-medium text-slate-600 dark:text-muted-foreground",
                  )}
                >
                  {m === "new" ? t("hr.transfer.mode.new") : t("hr.transfer.mode.history")}
                </button>
              ))}
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FormTextField
              id="transfer-effective-date"
              type="date"
              label={t("hr.transfer.effectiveDate")}
              required
              value={effectiveDate}
              onChange={(v) => setEffectiveDate(v)}
              error={errors.effectiveDate}
            />
            <FormTextField
              id="transfer-decision-no"
              label={t("hr.transfer.decisionNo")}
              value={decisionNo}
              onChange={setDecisionNo}
              placeholder={t("hr.transfer.enterDecisionNo")}
            />
          </div>

          <div className="grid grid-cols-1 items-start gap-3.5 md:grid-cols-2">
            <SidePanel
              side="from"
              draft={from}
              onChange={patchFrom}
              units={units}
              jobGrades={gradesWithSnapshot}
              jobTitles={jobTitles}
              errors={errors}
              idPrefix="transfer-from"
            />
            <SidePanel
              side="to"
              draft={to}
              onChange={(patch) => {
                setServerErrors({});
                setTo((prev) => ({ ...prev, ...patch }));
              }}
              units={units}
              jobGrades={gradesWithSnapshot}
              jobTitles={jobTitles}
              errors={errors}
              idPrefix="transfer-to"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-end">
            <div className="space-y-1.5">
              <p className="text-[0.8125rem] font-medium text-foreground/90">
                {t("hr.transfer.evaluation")}
              </p>
              <div className="inline-flex h-9 overflow-hidden rounded-md border border-input">
                {TRANSFER_EVALUATIONS.map((ev) => (
                  <button
                    key={ev}
                    type="button"
                    aria-pressed={evaluation === ev}
                    className={cn(
                      "min-w-[72px] border-r border-input px-3 text-[13px] last:border-r-0",
                      evaluation === ev
                        ? "bg-primary font-semibold text-primary-foreground"
                        : "bg-background text-foreground hover:bg-muted",
                    )}
                    onClick={() => setEvaluation((prev) => (prev === ev ? "" : ev))}
                  >
                    {t(("hr.transfer.eval." + ev) as "hr.transfer.eval.good")}
                  </button>
                ))}
              </div>
            </div>
            <FormTextField
              id="transfer-evaluation-note"
              label={t("hr.transfer.evaluationNote")}
              value={evaluationNote}
              onChange={setEvaluationNote}
              placeholder={t("hr.transfer.enterEvaluationNote")}
              className={dialogFieldControlClass}
            />
          </div>

          <div className="flex items-center gap-2 pt-1 pb-5">
            <label
              className={cn(
                "relative flex items-center gap-2 text-[13px]",
                applyAllowed ? "cursor-pointer" : "cursor-not-allowed text-slate-400 dark:text-muted-foreground",
              )}
            >
              <input
                type="checkbox"
                className="peer sr-only top-0 left-0"
                checked={applyChecked}
                disabled={!applyAllowed}
                onChange={(e) => setApply(e.target.checked)}
              />
              <span
                aria-hidden
                className={cn(
                  "flex size-4 shrink-0 items-center justify-center rounded-[4px] border peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-1",
                  !applyAllowed
                    ? "border-slate-300 bg-slate-200 dark:border-border dark:bg-muted"
                    : applyChecked
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-slate-300 bg-white dark:border-border dark:bg-background",
                )}
              >
                {applyChecked ? <Check className="size-3" strokeWidth={3} /> : null}
              </span>
              <span>{t("hr.transfer.apply")}</span>
            </label>
            <InfoTip text={t("hr.transfer.tip.update")} label={t("hr.transfer.tip.update")} />
          </div>
        </DialogFormBody>
      </DialogFormShell>
    </AppDialog>
  );
}
