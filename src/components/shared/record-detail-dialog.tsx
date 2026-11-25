"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useI18n } from "@/lib/i18n/use-i18n";
import { formatCellValue } from "@/lib/ui/format-cell";
import { labelForField } from "@/lib/ui/field-labels";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

function NestedTable({ items }: { items: Record<string, unknown>[] }) {
  const { t } = useI18n();
  if (!items.length) return null;
  const keys = Object.keys(items[0]);
  return (
    <div className="overflow-hidden rounded-xl border">
      <Table>
        <TableHeader>
          <TableRow>
            {keys.map((k) => (
              <TableHead key={k}>{labelForField(k, t)}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, i) => (
            <TableRow key={i}>
              {keys.map((k) => (
                <TableCell key={k}>{formatCellValue(k, item[k], t)}</TableCell>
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

  return (
    <Dialog open={!!record} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{code}</DialogTitle>
          <DialogDescription>{t("crud.detailHint")}</DialogDescription>
        </DialogHeader>

        {record ? (
          <dl className="grid gap-3 sm:grid-cols-2 px-5 sm:px-0">
            {Object.entries(record)
              .filter(([, v]) => v == null || typeof v !== "object")
              .map(([key, value]) => (
                <div key={key} className="rounded-xl border border-border/80 bg-muted/30 px-3 py-2.5">
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    {labelForField(key, t)}
                  </dt>
                  <dd className="mt-1 text-sm">{formatCellValue(key, value, t)}</dd>
                </div>
              ))}
          </dl>
        ) : null}
        {record && Array.isArray(record.lines) ? (
          <div className="px-5 pb-2 sm:px-0 sm:pb-0">
            <NestedTable items={record.lines as Record<string, unknown>[]} />
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
