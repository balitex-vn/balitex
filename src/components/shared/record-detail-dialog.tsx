"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { DialogFormShell, DialogSectionHint } from "@/components/shared/dialog-form-shell";
import { useI18n } from "@/lib/i18n/use-i18n";
import { formatCellValue } from "@/lib/ui/format-cell";
import { labelForField } from "@/lib/ui/field-labels";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText } from "lucide-react";

function NestedTable({ items }: { items: Record<string, unknown>[] }) {
  const { t } = useI18n();
  if (!items.length) return null;
  const keys = Object.keys(items[0]);
  return (
    <div className="overflow-hidden rounded-lg border border-border/70">
      <Table>
        <TableHeader>
          <TableRow>
            {keys.map((k) => (
              <TableHead key={k} className="h-9 text-xs">
                {labelForField(k, t)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, i) => (
            <TableRow key={i}>
              {keys.map((k) => (
                <TableCell key={k} className="py-2 text-sm">
                  {formatCellValue(k, item[k], t)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function RecordDetailDialog({
  record,
  onOpenChange,
}: {
  record: Record<string, unknown> | null;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const code = record?.code ? String(record.code) : t("crud.detailFallback");
  const hint = t("crud.detailHint");

  return (
    <Dialog open={!!record} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(92dvh,40rem)] flex-col gap-0 overflow-hidden p-0 sm:max-w-xl">
        <DialogFormShell
          title={code}
          description={hint}
          icon={<FileText aria-hidden />}
        >
          <div className="space-y-3 px-4 py-3">
            <DialogSectionHint>{hint}</DialogSectionHint>
            {record ? (
              <dl className="grid gap-2.5 sm:grid-cols-2">
                {Object.entries(record)
                  .filter(([, v]) => v == null || typeof v !== "object")
                  .map(([key, value]) => (
                    <div key={key} className="rounded-lg border border-border/70 bg-muted/20 px-3 py-2">
                      <dt className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                        {labelForField(key, t)}
                      </dt>
                      <dd className="mt-0.5 text-sm leading-snug">{formatCellValue(key, value, t)}</dd>
                    </div>
                  ))}
              </dl>
            ) : null}
            {record && Array.isArray(record.lines) ? (
              <NestedTable items={record.lines as Record<string, unknown>[]} />
            ) : null}
          </div>
        </DialogFormShell>
      </DialogContent>
    </Dialog>
  );
}