"use client";

import {
  AppDialog,
  detailLayoutForField,
  DialogDetailField,
  DialogDetailGrid,
  DialogFormBody,
} from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { layoutForFieldKey, sortFieldKeys } from "@/lib/ui/record-form-fields";
import { useI18n } from "@/lib/i18n/use-i18n";
import { formatCellValue } from "@/lib/ui/format-cell";
import { labelForField } from "@/lib/ui/field-labels";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText } from "lucide-react";

function NestedTable({ items }: { items: Record<string, unknown>[] }) {
  const { t, locale } = useI18n();
  if (!items.length) return null;
  const keys = Object.keys(items[0]);
  return (
    <div className="overflow-hidden rounded-lg border border-border/70">
      <Table>
        <TableHeader>
          <TableRow>
            {keys.map((k) => (
              <TableHead key={k} className="h-9 text-xs">
                {labelForField(k, t, locale)}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, i) => (
            <TableRow key={i}>
              {keys.map((k) => (
                <TableCell key={k} className="py-2 text-sm">
                  {formatCellValue(k, item[k], t, locale)}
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
  const { t, locale } = useI18n();
  const code = record?.code ? String(record.code) : t("crud.detailFallback");

  return (
    <AppDialog open={!!record} onOpenChange={onOpenChange} size="lg">
        <DialogFormShell title={code} icon={<FileText aria-hidden />}>
          <DialogFormBody>
            {record ? (
              <DialogDetailGrid variant="compact">
                {sortFieldKeys(
                  Object.entries(record)
                    .filter(([, v]) => v == null || typeof v !== "object")
                    .map(([key]) => key),
                ).map((key) => {
                  const value = record[key];
                  const layout = detailLayoutForField(layoutForFieldKey(key));
                  return (
                    <DialogDetailField
                      key={key}
                      label={labelForField(key, t, locale)}
                      value={formatCellValue(key, value, t, locale)}
                      layout={layout}
                    />
                  );
                })}
              </DialogDetailGrid>
            ) : null}
            {record && Array.isArray(record.lines) ? (
              <NestedTable items={record.lines as Record<string, unknown>[]} />
            ) : null}
          </DialogFormBody>
        </DialogFormShell>
    </AppDialog>
  );
}