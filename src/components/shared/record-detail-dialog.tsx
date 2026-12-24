"use client";

import {
  AppDialog,
  type AppDialogSize,
  DialogDetailField,
  DialogDetailGrid,
  DialogFormBody,
  DialogFormSection,
} from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import {
  detailUsesSections,
  groupDetailKeysBySection,
  layoutForFieldKey,
  sortFieldKeys,
} from "@/lib/ui/record-form-fields";
import { useRef } from "react";
import { useDialogExitPhase } from "@/hooks/use-dialog-exit-phase";
import { useI18n } from "@/lib/i18n/use-i18n";
import type { MessageKey } from "@/lib/i18n";
import { formatCellValue, type CellValueLabels } from "@/lib/ui/format-cell";
import { columnLabelForField, hiddenTableFields } from "@/lib/ui/field-labels";
import { pickTableColumns } from "@/lib/ui/pick-table-columns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ClipboardList } from "lucide-react";

const highlightStatusKeys = ["status", "accountStatus"] as const;

function detailDialogSize(record: Record<string, unknown>): AppDialogSize {
  const scalarKeys = Object.keys(record).filter(
    (key) => !hiddenTableFields.has(key) && key !== "lines" && typeof record[key] !== "object",
  );
  if ("address" in record || "birthPlace" in record) return "xl";
  if (Array.isArray(record.lines)) return scalarKeys.length > 8 ? "xl" : "lg";
  if (scalarKeys.length > 10) return "xl";
  if (scalarKeys.length > 6 || ("username" in record && "email" in record)) return "lg";
  return "md";
}

function detailHeadline(record: Record<string, unknown>, t: (key: MessageKey) => string): string {
  const name = record.name ?? record.employeeName ?? record.username;
  if (name) return String(name);
  if (record.code) return String(record.code);
  return t("crud.detailFallback");
}

function recordShowCodeChip(record: Record<string, unknown>): string | null {
  const hasTitleName = Boolean(record.name ?? record.employeeName ?? record.username);
  if (!hasTitleName || !record.code) return null;
  return String(record.code);
}

function labelForDetailKey(
  key: string,
  record: Record<string, unknown>,
  t: ReturnType<typeof useI18n>["t"],
  locale: ReturnType<typeof useI18n>["locale"],
): string {
  return columnLabelForField(key, record, t, locale);
}

function fieldLayoutForDetail(key: string, recordKeys: Set<string>) {
  const layout = layoutForFieldKey(key, undefined, recordKeys);
  if (layout === "multiline" || layout === "multilineWide" || key === "address" || key === "note") return layout;
  if (layout === "full" || layout === "wide") return "half";
  return layout;
}

function DetailHighlightBar({
  record,
  codeChip,
  statusKeys,
  valueLabels,
}: {
  record: Record<string, unknown>;
  codeChip: string | null;
  statusKeys: readonly string[];
  valueLabels?: CellValueLabels;
}) {
  const { t, locale } = useI18n();
  if (!codeChip && statusKeys.length === 0) return null;

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-2 rounded-xl border border-border bg-sidebar px-3.5 py-2.5",
        "ring-1 ring-border/25",
      )}
    >
      {codeChip ? (
        <span className="inline-flex items-center rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-semibold tracking-tight text-foreground shadow-sm">
          {codeChip}
        </span>
      ) : null}
      {statusKeys.map((key) => (
        <div key={key} className="flex items-center gap-1.5">
          {statusKeys.length > 1 || codeChip ? (
            <span className="text-[11px] font-medium text-muted-foreground">
              {labelForDetailKey(key, record, t, locale)}:
            </span>
          ) : null}
          <span className="inline-flex">{formatCellValue(key, record[key], t, locale, valueLabels)}</span>
        </div>
      ))}
    </div>
  );
}

function DetailFieldPanel({
  record,
  keys,
  recordKeys,
  valueLabels,
}: {
  record: Record<string, unknown>;
  keys: string[];
  recordKeys: Set<string>;
  valueLabels?: CellValueLabels;
}) {
  const { t, locale } = useI18n();
  if (!keys.length) return null;

  return (
    <DialogDetailGrid variant="rows">
      {keys.map((key) => {
        const value = record[key];
        const layout = fieldLayoutForDetail(key, recordKeys);
        return (
          <DialogDetailField
            key={key}
            label={labelForDetailKey(key, record, t, locale)}
            value={formatCellValue(key, value, t, locale, valueLabels)}
            layout={layout}
            variant="rows"
          />
        );
      })}
    </DialogDetailGrid>
  );
}

function NestedTable({ items }: { items: Record<string, unknown>[] }) {
  const { t, locale } = useI18n();
  if (!items.length) return null;
  const keys = pickTableColumns(items, new Set());
  return (
    <DialogFormSection title={t("crud.detailLines")} className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-border bg-card shadow-e1">
        <Table>
          <TableHeader>
            <TableRow className="border-border bg-muted/60 hover:bg-muted/60">
              {keys.map((k) => (
                <TableHead key={k} className="h-9 text-[11px] font-semibold tracking-wide text-muted-foreground">
                  {columnLabelForField(k, items[0], t, locale)}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((item, i) => (
              <TableRow key={i} className="border-border">
                {keys.map((k) => (
                  <TableCell key={k} className="py-2.5 text-sm">
                    {formatCellValue(k, item[k], t, locale)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </DialogFormSection>
  );
}

function excludeHighlightKeys(keys: string[], record: Record<string, unknown>, codeChip: string | null): string[] {
  const omit = new Set<string>(highlightStatusKeys.filter((k) => keys.includes(k) && record[k] != null && record[k] !== ""));
  if (codeChip) omit.add("code");
  return keys.filter((k) => !omit.has(k));
}

export function RecordDetailDialog({
  record,
  onOpenChange,
  valueLabels,
}: {
  record: Record<string, unknown> | null;
  onOpenChange: (open: boolean) => void;
  valueLabels?: CellValueLabels;
}) {
  const { t } = useI18n();
  const isOpen = Boolean(record);
  const showContent = useDialogExitPhase(isOpen);
  const recordRef = useRef(record);
  if (record) recordRef.current = record;
  const displayRecord = showContent ? recordRef.current : null;

  const title = displayRecord ? detailHeadline(displayRecord, t) : t("crud.detailFallback");
  const size = displayRecord ? detailDialogSize(displayRecord) : "md";

  const scalarKeys = displayRecord
    ? sortFieldKeys(
        Object.keys(displayRecord).filter(
          (key) =>
            !hiddenTableFields.has(key) && key !== "lines" && typeof displayRecord[key] !== "object",
        ),
      )
    : [];
  const recordKeys = new Set(scalarKeys);
  const codeChip = displayRecord ? recordShowCodeChip(displayRecord) : null;
  const statusKeys = highlightStatusKeys.filter(
    (k) => scalarKeys.includes(k) && displayRecord?.[k] != null && displayRecord[k] !== "",
  );
  const fieldKeys = displayRecord ? excludeHighlightKeys(scalarKeys, displayRecord, codeChip) : [];
  const useSections = detailUsesSections(fieldKeys);
  const sections = useSections ? groupDetailKeysBySection(fieldKeys) : null;

  return (
    <AppDialog open={isOpen} onOpenChange={onOpenChange} size={size}>
      <DialogFormShell
        title={title}
        icon={<ClipboardList aria-hidden />}
        iconTone="muted"
        footer={
          <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
        }
      >
        <DialogFormBody className="space-y-4 bg-muted/10 sm:space-y-5">
          {displayRecord ? (
            <>
              <DetailHighlightBar
                record={displayRecord}
                codeChip={codeChip}
                statusKeys={statusKeys}
                valueLabels={valueLabels}
              />
              {useSections && sections ? (
                sections.map(({ section, keys }) => (
                  <DialogFormSection key={section} title={t(`form.section.${section}`)} className="space-y-2.5">
                    <DetailFieldPanel
                      record={displayRecord}
                      keys={keys}
                      recordKeys={recordKeys}
                      valueLabels={valueLabels}
                    />
                  </DialogFormSection>
                ))
              ) : (
                <DetailFieldPanel
                  record={displayRecord}
                  keys={fieldKeys}
                  recordKeys={recordKeys}
                  valueLabels={valueLabels}
                />
              )}
            </>
          ) : null}
          {displayRecord && Array.isArray(displayRecord.lines) ? (
            <NestedTable items={displayRecord.lines as Record<string, unknown>[]} />
          ) : null}
        </DialogFormBody>
      </DialogFormShell>
    </AppDialog>
  );
}