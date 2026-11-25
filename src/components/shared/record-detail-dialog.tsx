"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatCellValue } from "@/lib/ui/format-cell";
import { labelForField } from "@/lib/ui/field-labels";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

function NestedTable({ items }: { items: Record<string, unknown>[] }) {
  if (!items.length) return null;
  const keys = Object.keys(items[0]);
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            {keys.map((k) => (
              <TableHead key={k}>{labelForField(k)}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, i) => (
            <TableRow key={i}>
              {keys.map((k) => (
                <TableCell key={k}>{formatCellValue(k, item[k])}</TableCell>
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
  const code = record?.code ? String(record.code) : "Chi tiết bản ghi";

  return (
    <Dialog open={!!record} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{code}</DialogTitle>
          <DialogDescription>Thông tin đầy đủ — dữ liệu mô phỏng, thao tác như hệ thống thật.</DialogDescription>
        </DialogHeader>

        {record ? (
          <div className="space-y-5">
            <dl className="grid gap-3 sm:grid-cols-2">
              {Object.entries(record)
                .filter(([, v]) => v == null || typeof v !== "object")
                .map(([key, value]) => (
                  <div key={key} className="rounded-lg border bg-muted/20 px-3 py-2">
                    <dt className="text-xs font-medium text-muted-foreground">{labelForField(key)}</dt>
                    <dd className="mt-1 text-sm">{formatCellValue(key, value)}</dd>
                  </div>
                ))}
            </dl>

            {Array.isArray(record.lines) ? (
              <h4 className="text-sm font-semibold">Chi tiết dòng</h4>
            ) : null}
            {Array.isArray(record.lines) ? (
              <NestedTable items={record.lines as Record<string, unknown>[]} />
            ) : null}

            {Array.isArray(record.items) ? (
              <h4 className="text-sm font-semibold">Hàng hóa / nguyên liệu</h4>
            ) : null}
            {Array.isArray(record.items) ? (
              <NestedTable items={record.items as Record<string, unknown>[]} />
            ) : null}

            {Array.isArray(record.defects) ? (
              <h4 className="text-sm font-semibold">Lỗi ghi nhận</h4>
            ) : null}
            {Array.isArray(record.defects) ? (
              <NestedTable items={record.defects as Record<string, unknown>[]} />
            ) : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}