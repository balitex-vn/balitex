"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { formatCellValue } from "@/lib/ui/format-cell";
import { hiddenTableFields, labelForField } from "@/lib/ui/field-labels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RecordDetailDialog } from "@/components/shared/record-detail-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type DataTableCrudProps = {
  entityLabel?: string;
  mutating?: boolean;
  onAdd: () => void;
  onEdit: (row: Record<string, unknown>) => void;
  onDelete: (row: Record<string, unknown>) => void;
};

const preferredOrder = [
  "code",
  "name",
  "status",
  "type",
  "createdAt",
  "dueDate",
  "deliveryDate",
  "progress",
  "amount",
  "paid",
  "customerId",
  "supplierId",
  "moId",
  "soId",
];

function pickColumns(rows: Record<string, unknown>[]) {
  if (!rows.length) return [];
  const keys = Object.keys(rows[0]).filter((k) => !hiddenTableFields.has(k) && typeof rows[0][k] !== "object");
  return [...keys].sort((a, b) => {
    const ai = preferredOrder.indexOf(a);
    const bi = preferredOrder.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });
}

export function DataTable({
  rows,
  loading,
  searchable = true,
  pageSize = 8,
  className,
  emptyMessage = "Không có dữ liệu phù hợp.",
  crud,
}: {
  rows: Record<string, unknown>[];
  loading?: boolean;
  searchable?: boolean;
  pageSize?: number;
  className?: string;
  emptyMessage?: string;
  crud?: DataTableCrudProps;
}) {
  const [globalFilter, setGlobalFilter] = useState("");
  const [pageIndex, setPageIndex] = useState(0);
  const [selected, setSelected] = useState<Record<string, unknown> | null>(null);

  const columnKeys = useMemo(() => pickColumns(rows), [rows]);

  const filtered = useMemo(() => {
    const q = globalFilter.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      Object.values(row).some((val) =>
        val != null && typeof val !== "object" ? String(val).toLowerCase().includes(q) : false,
      ),
    );
  }, [rows, globalFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(pageIndex, pageCount - 1);
  const pageRows = filtered.slice(safePage * pageSize, safePage * pageSize + pageSize);

  if (loading) {
    return (
      <div className={cn("space-y-3", className)}>
        <Skeleton className="h-10 w-full max-w-sm" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!rows.length && !crud) {
    return <p className="text-sm text-muted-foreground">{emptyMessage}</p>;
  }

  if (!rows.length && crud && !loading) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="flex justify-end">
          <Button type="button" size="sm" className="gap-1.5" onClick={crud.onAdd} disabled={crud.mutating}>
            <Plus className="h-4 w-4" />
            Thêm {crud.entityLabel ?? "mới"}
          </Button>
        </div>
        <div className="flex min-h-[12rem] flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border/80 bg-muted/20 px-6 text-center">
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
          <p className="text-xs text-muted-foreground">Bấm &quot;Thêm&quot; để tạo bản ghi đầu tiên trong phiên demo.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {searchable ? (
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={globalFilter}
              onChange={(e) => {
                setGlobalFilter(e.target.value);
                setPageIndex(0);
              }}
              placeholder="Tìm theo mã, tên, trạng thái…"
              className="h-10 pl-9"
            />
          </div>
        ) : (
          <div className="flex-1" />
        )}
        {crud ? (
          <Button type="button" size="sm" className="shrink-0 gap-1.5" onClick={crud.onAdd} disabled={crud.mutating}>
            <Plus className="h-4 w-4" />
            Thêm {crud.entityLabel ?? "mới"}
          </Button>
        ) : null}
      </div>

      <div className="overflow-hidden rounded-xl border border-border/80 bg-card shadow-soft">
        <Table>
          <TableHeader>
            <TableRow className="border-border/60 bg-muted/50 hover:bg-muted/50">
              {columnKeys.map((key) => (
                <TableHead key={key}>{labelForField(key)}</TableHead>
              ))}
              {crud ? <TableHead className="w-[72px] text-right">Thao tác</TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columnKeys.length + (crud ? 1 : 0)} className="h-24 text-center text-muted-foreground">
                  {emptyMessage}
                </TableCell>
              </TableRow>
            ) : null}
            {pageRows.map((row, i) => (
              <TableRow
                key={String(row.id ?? i)}
                className="cursor-pointer odd:bg-muted/20"
                onClick={() => setSelected(row)}
              >
                {columnKeys.map((key) => (
                  <TableCell key={key}>{formatCellValue(key, row[key])}</TableCell>
                ))}
                {crud ? (
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => e.stopPropagation()}
                          disabled={crud.mutating}
                        >
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Menu thao tác</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                        <DropdownMenuItem
                          className="gap-2"
                          onClick={() => {
                            setSelected(row);
                          }}
                        >
                          Xem chi tiết
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2" onClick={() => crud.onEdit(row)}>
                          <Pencil className="h-3.5 w-3.5" />
                          Sửa
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="gap-2 text-destructive focus:text-destructive"
                          onClick={() => crud.onDelete(row)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Xóa
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                ) : null}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {filtered.length} bản ghi
          {globalFilter ? " (đã lọc)" : ""}
        </span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
            disabled={safePage === 0}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="tabular-nums">
            {safePage + 1} / {pageCount}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPageIndex((p) => Math.min(pageCount - 1, p + 1))}
            disabled={safePage >= pageCount - 1}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <RecordDetailDialog record={selected} onOpenChange={(open) => !open && setSelected(null)} />
    </div>
  );
}