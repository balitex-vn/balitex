"use client";

import { FileText, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  contractStatusTone,
  formatContractRange,
  type ContractFields,
} from "@/lib/hr/contracts";
import { cn } from "@/lib/utils";

export type ContractTableRow = ContractFields & {
  key: string;
  typeLabel: string;
  fileName: string | null;
  hasFile: boolean;
  canViewFile: boolean;
  isNew?: boolean;
};

const TONE_CLASS: Record<ReturnType<typeof contractStatusTone>, string> = {
  green: "border-emerald-200 bg-emerald-50 text-emerald-700",
  amber: "border-amber-200 bg-amber-50 text-amber-700",
  slate: "border-border bg-sunk text-slate-600",
  red: "border-red-200 bg-red-50 text-red-700",
};
const DOT_CLASS: Record<ReturnType<typeof contractStatusTone>, string> = {
  green: "bg-emerald-500",
  amber: "bg-amber-500",
  slate: "bg-slate-400",
  red: "bg-red-500",
};

export function ContractStatusBadge({ status }: { status: string | null | undefined }) {
  const text = status?.trim();
  if (!text) return <span className="text-muted-foreground">—</span>;
  const tone = contractStatusTone(text);
  return (
    <span
      className={cn(
        "inline-flex h-[22px] max-w-full items-center gap-1.5 rounded-full border px-2 text-[11.5px] font-semibold",
        TONE_CLASS[tone],
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", DOT_CLASS[tone])} aria-hidden />
      <span className="truncate">{text}</span>
    </span>
  );
}

export function ContractTable({
  rows,
  canManage,
  busyKey,
  hint,
  emptyText = "Chưa có hợp đồng",
  onAdd,
  onEdit,
  onDelete,
  onViewFile,
}: {
  rows: ContractTableRow[];
  canManage: boolean;
  busyKey?: string | null;
  hint?: string;
  emptyText?: string;
  onAdd?: () => void;
  onEdit?: (key: string) => void;
  onDelete?: (key: string) => void;
  onViewFile?: (key: string) => void;
}) {
  return (
    <div className="min-w-0">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-slate-700">
          Danh sách hợp đồng{" "}
          {rows.length ? <span className="font-medium text-muted-foreground">· {rows.length}</span> : null}
        </p>
        {canManage && onAdd ? (
          <Button type="button" size="sm" className="h-8 gap-1 px-3 text-xs" onClick={onAdd}>
            <Plus className="size-3.5" aria-hidden />
            Thêm hợp đồng
          </Button>
        ) : null}
      </div>

      {rows.length ? (
        <div className="overflow-x-auto rounded-[10px] border border-border">
          <table className="w-full border-collapse text-[12.5px]">
            <thead>
              <tr className="bg-sidebar text-left text-[11px] font-semibold uppercase tracking-[0.04em] text-muted-foreground">
                <th className="whitespace-nowrap border-b border-border px-2.5 py-2">Số HĐ</th>
                <th className="whitespace-nowrap border-b border-border px-2.5 py-2">Loại HĐ</th>
                <th className="whitespace-nowrap border-b border-border px-2.5 py-2">Hiệu lực – Hết hạn</th>
                <th className="whitespace-nowrap border-b border-border px-2.5 py-2">Trạng thái</th>
                <th className="whitespace-nowrap border-b border-border px-2.5 py-2">File</th>
                {canManage ? <th className="w-10 border-b border-border px-1 py-2" /> : null}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-100">
                  <td className="whitespace-nowrap px-2.5 py-2 font-semibold text-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      {row.contractNo.trim() || "—"}
                      {row.isNew ? (
                        <span className="inline-flex h-[18px] items-center rounded bg-cham-soft px-1.5 text-[10.5px] font-semibold text-blue-700">
                          Mới
                        </span>
                      ) : null}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-2">{row.typeLabel || "—"}</td>
                  <td className="whitespace-nowrap px-2.5 py-2">
                    {formatContractRange(row.effectiveDate, row.expiryDate)}
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-2">
                    <ContractStatusBadge status={row.contractStatus} />
                  </td>
                  <td className="whitespace-nowrap px-2.5 py-2">
                    {row.hasFile ? (
                      row.canViewFile ? (
                        <button
                          type="button"
                          className="inline-flex h-6 max-w-[9rem] items-center gap-1 rounded-md bg-cham-soft px-2 text-[11.5px] font-medium text-blue-700 hover:underline"
                          title={row.fileName ?? undefined}
                          onClick={() => onViewFile?.(row.key)}
                        >
                          <FileText className="size-3.5 shrink-0" aria-hidden />
                          Xem
                        </button>
                      ) : (
                        <span
                          className="inline-flex h-6 max-w-[9rem] items-center gap-1 rounded-md bg-cham-soft px-2 text-[11.5px] font-medium text-blue-700"
                          title={row.fileName ?? undefined}
                        >
                          <FileText className="size-3.5 shrink-0" aria-hidden />
                          <span className="truncate">{row.fileName ?? "File"}</span>
                        </span>
                      )
                    ) : (
                      <span className="text-xs text-slate-400">Chưa có file</span>
                    )}
                  </td>
                  {canManage ? (
                    <td className="px-1 py-1 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              aria-label="Thao tác hợp đồng"
                              disabled={busyKey === row.key}
                            />
                          }
                        >
                          <MoreHorizontal className="size-4" aria-hidden />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-[8rem]">
                          <DropdownMenuItem onClick={() => onEdit?.(row.key)}>
                            <Pencil className="size-4 text-orange-600" aria-hidden />
                            Sửa
                          </DropdownMenuItem>
                          <DropdownMenuItem variant="destructive" onClick={() => onDelete?.(row.key)}>
                            <Trash2 className="size-4" aria-hidden />
                            Xóa
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-1 rounded-[10px] border border-dashed border-slate-300 bg-background px-4 py-6 text-center">
          <span className="mb-0.5 flex size-10 items-center justify-center rounded-full bg-sunk text-muted-foreground">
            <FileText className="size-[18px]" aria-hidden />
          </span>
          <p className="text-[13px] font-semibold text-foreground">{emptyText}</p>
          {canManage ? (
            <p className="text-xs text-muted-foreground">Bấm “Thêm hợp đồng” để nhập hợp đồng</p>
          ) : null}
        </div>
      )}
      {hint ? <p className="mt-2 text-[11.5px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
