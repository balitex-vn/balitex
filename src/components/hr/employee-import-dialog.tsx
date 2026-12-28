"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  CircleAlert,
  Download,
  FileSpreadsheet,
  FileWarning,
  Loader2,
  Lock,
  Search,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { notifyApiResourceChanged } from "@/hooks/api-resource-events";
import { cn, getPageNumbers } from "@/lib/utils";
import {
  commitEmployeeImport,
  downloadEmployeeImportTemplate,
  downloadImportReportCsv,
  formatFileSize,
  matchesImportSearch,
  previewEmployeeImport,
  type ImportPreviewResult,
  type ImportRowError,
  type ImportRowWarning,
} from "@/lib/hr/employee-import";

type EmployeeImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  file: File | null;
  /** Bumped by the parent each time a file is picked (even the same file again). */
  pickSeq: number;
  onPickOther: () => void;
  /** True while previewing upload or committing import. */
  onBusyChange?: (busy: boolean) => void;
};

type IssueTab = "errors" | "warnings";

const ALL_SHEETS = "__all__";

/** Rows with the same line + employee identity render merged Dòng / Mã NV / Họ tên cells. */
function importIssueGroupKey(r: ImportRowError | ImportRowWarning): string {
  return `${r.row}|${r.employeeCode ?? ""}|${r.fullName ?? ""}`;
}

function annotateImportIssueGroups<T extends ImportRowError | ImportRowWarning>(
  rows: T[],
): Array<{ issue: T; showIdentity: boolean; identityRowSpan: number }> {
  const keys = rows.map(importIssueGroupKey);
  return rows.map((issue, i) => {
    const isFirst = i === 0 || keys[i] !== keys[i - 1];
    let identityRowSpan = 1;
    if (isFirst) {
      while (i + identityRowSpan < rows.length && keys[i + identityRowSpan] === keys[i]) {
        identityRowSpan += 1;
      }
    }
    return { issue, showIdentity: isFirst, identityRowSpan };
  });
}

export function EmployeeImportDialog({
  open,
  onOpenChange,
  file,
  pickSeq,
  onPickOther,
  onBusyChange,
}: EmployeeImportDialogProps) {
  const [preview, setPreview] = useState<ImportPreviewResult | null>(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isCommitting, setIsCommitting] = useState(false);
  const [tab, setTab] = useState<IssueTab>("errors");
  const [sheetFilter, setSheetFilter] = useState<string>(ALL_SHEETS);
  const [search, setSearch] = useState("");
  const [downloadingTemplate, setDownloadingTemplate] = useState(false);
  const requestSeq = useRef(0);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  // Reset preview state when a new file is picked (render-time adjustment, no effect setState).
  const previewKey = open && file ? String(pickSeq) : null;
  if (previewKey !== null && previewKey !== loadedKey) {
    setLoadedKey(previewKey);
    setPreview(null);
    setIsPreviewing(true);
    setSheetFilter(ALL_SHEETS);
    setSearch("");
  }

  useEffect(() => {
    if (!open || !file) return;
    const seq = ++requestSeq.current;
    previewEmployeeImport(file)
      .then((result) => {
        if (seq !== requestSeq.current) return;
        setPreview(result);
        setTab(result.summary.errorCount > 0 || result.errors.length > 0 ? "errors" : "warnings");
      })
      .catch((err: unknown) => {
        if (seq !== requestSeq.current) return;
        toast.error(err instanceof Error && err.message ? err.message : "Không kiểm tra được file");
      })
      .finally(() => {
        if (seq === requestSeq.current) setIsPreviewing(false);
      });
  }, [open, file, pickSeq]);

  const importBusy = isPreviewing || isCommitting;
  useEffect(() => {
    if (!open) {
      onBusyChange?.(false);
      return;
    }
    onBusyChange?.(importBusy);
  }, [open, importBusy, onBusyChange]);

  const status = preview?.fileStatus;
  const showCounters = Boolean(preview) && status !== "invalid_file";
  const showSheets = Boolean(preview) && status !== "invalid_file" && (preview?.sheets.length ?? 0) > 0;
  const showTemplateLink =
    status === "invalid_structure" || status === "empty_file" || status === "invalid_file";

  const reportCount = preview
    ? preview.errors.length + preview.warnings.length + preview.structureErrors.length
    : 0;

  const canConfirm = Boolean(preview?.canCommit) && !isPreviewing && !isCommitting && Boolean(file);

  const fileName = file?.name ?? preview?.fileName ?? "";
  const fileSize = file?.size ?? preview?.fileSize ?? 0;

  const handleDownloadTemplate = async () => {
    if (downloadingTemplate) return;
    setDownloadingTemplate(true);
    try {
      await downloadEmployeeImportTemplate();
    } catch (err) {
      toast.error(err instanceof Error && err.message ? err.message : "Không tải được file mẫu");
    } finally {
      setDownloadingTemplate(false);
    }
  };

  const handleConfirm = async () => {
    if (!file || !canConfirm) return;
    setIsCommitting(true);
    try {
      const outcome = await commitEmployeeImport(file);
      if (outcome.ok) {
        const { importedEmployees, importedContracts } = outcome.result;
        toast.success(
          importedContracts > 0
            ? `Đã import ${importedEmployees} nhân viên, ${importedContracts} hợp đồng`
            : `Đã import ${importedEmployees} nhân viên`,
        );
        notifyApiResourceChanged("employees");
        notifyApiResourceChanged("employee-documents");
        onOpenChange(false);
        return;
      }
      if (outcome.preview) {
        setPreview(outcome.preview);
        setTab(outcome.preview.summary.errorCount > 0 || outcome.preview.errors.length > 0 ? "errors" : "warnings");
        setSheetFilter(ALL_SHEETS);
      }
      toast.error(outcome.message || "Không import được");
    } finally {
      setIsCommitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (isCommitting) return;
        onOpenChange(next);
      }}
    >
      <DialogContent
        layout="app"
        className="sm:h-[min(44rem,88dvh)] sm:w-[min(68rem,calc(100%-2rem))]"
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-border px-5 py-3 pr-12 max-sm:px-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/40 text-foreground">
            <FileSpreadsheet className="size-4" aria-hidden />
          </span>
          <div className="min-w-0">
            <DialogTitle>Import Excel nhân viên</DialogTitle>
            <DialogDescription>Chỉ thêm mới · đọc sheet HoSo_NhanSu và HopDong_LaoDong</DialogDescription>
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col overflow-y-auto sm:flex-row sm:overflow-hidden">
          {/* Left sidebar */}
          <aside className="flex shrink-0 flex-col gap-3.5 border-b border-border bg-slate-50 p-4 sm:w-[272px] sm:border-r sm:border-b-0">
            <div>
              <SidebarLabel>File đã chọn</SidebarLabel>
              <div
                className={cn(
                  "rounded-lg border bg-white px-3 py-2.5",
                  status === "invalid_file" ? "border-rose-200" : "border-border",
                )}
              >
                <div className="flex items-start gap-2.5">
                  <FileSpreadsheet
                    className={cn(
                      "mt-0.5 size-4 shrink-0",
                      status === "invalid_file" ? "text-rose-600" : "text-emerald-600",
                    )}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <Tooltip>
                      <TooltipTrigger
                        render={<div className="truncate text-[12.5px] font-semibold text-foreground" />}
                      >
                        {fileName || "—"}
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-xs break-all">
                        {fileName}
                      </TooltipContent>
                    </Tooltip>
                    <div className="mt-0.5 text-[11.5px] text-muted-foreground">
                      {formatFileSize(fileSize)}
                      {preview && status !== "invalid_file" && preview.sheets.length > 0
                        ? ` · ${preview.sheets.length} sheet`
                        : ""}
                    </div>
                    {isPreviewing ? (
                      <span className="mt-1.5 inline-flex h-5 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2 text-[11px] font-medium text-slate-600">
                        <Loader2 className="size-3 animate-spin" aria-hidden />
                        Đang tải lên & kiểm tra
                      </span>
                    ) : status === "invalid_file" ? (
                      <span className="mt-1.5 inline-flex h-5 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 text-[11px] font-medium text-rose-700">
                        <span className="size-1.5 rounded-full bg-rose-500" aria-hidden />
                        Không hỗ trợ
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {isPreviewing && file ? (
                <div className="mt-2 overflow-hidden rounded-lg border border-border bg-white px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="ml-auto h-3.5 w-10" />
                  </div>
                  <div className="mt-2 flex items-center gap-2 border-t border-slate-100 pt-2">
                    <Skeleton className="h-3.5 w-28" />
                    <Skeleton className="ml-auto h-3.5 w-10" />
                  </div>
                </div>
              ) : showSheets && preview ? (
                <div className="mt-2 overflow-hidden rounded-lg border border-border bg-white">
                  {preview.sheets.map((sheet, index) => (
                    <div
                      key={`${sheet.name}-${index}`}
                      className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2 text-[12.5px] last:border-b-0"
                    >
                      <span className="flex min-w-0 items-center gap-1.5 truncate text-foreground">
                        <FileSpreadsheet className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                        <span className="truncate">{sheet.name}</span>
                      </span>
                      <SheetStatus sheet={sheet} structureMode={status === "invalid_structure"} />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>

            {isPreviewing && file ? (
              <div>
                <SidebarLabel>Kết quả kiểm tra</SidebarLabel>
                <ImportSidebarCountersSkeleton />
              </div>
            ) : showCounters && preview ? (
              <div>
                <SidebarLabel>Kết quả kiểm tra</SidebarLabel>
                <div className="flex flex-col gap-2">
                  <CounterCard
                    tone="emerald"
                    icon={<Check className="size-3.5" aria-hidden />}
                    label="Hợp lệ"
                    value={preview.summary.validEmployeeRows}
                  />
                  <CounterCard
                    tone="amber"
                    icon={<AlertTriangle className="size-3.5" aria-hidden />}
                    label="Cảnh báo"
                    value={preview.summary.warningCount}
                  />
                  <CounterCard
                    tone="rose"
                    icon={<CircleAlert className="size-3.5" aria-hidden />}
                    label={status === "invalid_structure" ? "Lỗi cấu trúc" : "Lỗi"}
                    value={
                      status === "invalid_structure"
                        ? preview.summary.structureErrorCount
                        : preview.summary.errorCount
                    }
                  />
                </div>
              </div>
            ) : null}

            <div className="mt-auto flex flex-col gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                disabled={isPreviewing || isCommitting}
                onClick={onPickOther}
              >
                <Upload aria-hidden />
                Chọn file khác
              </Button>
              {showTemplateLink ? (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  className="w-full text-muted-foreground"
                  disabled={downloadingTemplate}
                  onClick={() => void handleDownloadTemplate()}
                >
                  <Download aria-hidden />
                  Tải file mẫu
                </Button>
              ) : null}
            </div>
          </aside>

          {/* Right panel */}
          <section className="flex min-h-[22rem] min-w-0 flex-1 flex-col sm:min-h-0">
            {isPreviewing ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-muted-foreground">
                <Loader2 className="size-6 animate-spin" aria-hidden />
                <span className="text-sm">Đang kiểm tra file...</span>
              </div>
            ) : preview && (status === "ready" || status === "has_errors") ? (
              <IssuesPanel
                preview={preview}
                tab={tab}
                onTabChange={setTab}
                sheetFilter={sheetFilter}
                onSheetFilterChange={setSheetFilter}
                search={search}
                onSearchChange={setSearch}
              />
            ) : preview && status === "invalid_structure" ? (
              <StructurePanel preview={preview} />
            ) : preview && status === "empty_file" ? (
              <CenteredState
                tone="slate"
                icon={<FileSpreadsheet className="size-6" aria-hidden />}
                title="File không có dữ liệu nhân viên"
                description="Không tìm thấy dòng dữ liệu nào từ dòng 5 của sheet HoSo_NhanSu."
                actions={
                  <>
                    <Button type="button" variant="outline" size="sm" onClick={onPickOther}>
                      <Upload aria-hidden />
                      Chọn file khác
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={downloadingTemplate}
                      onClick={() => void handleDownloadTemplate()}
                    >
                      <Download aria-hidden />
                      Tải file mẫu
                    </Button>
                  </>
                }
              />
            ) : preview ? (
              <CenteredState
                tone="rose"
                icon={<FileWarning className="size-6" aria-hidden />}
                title="Không thể đọc file tải lên"
                description={preview.fileError || "Chỉ hỗ trợ file Excel (.xlsx) tối đa 10 MB, hoặc file đang bị hỏng."}
                chips={["Định dạng .xlsx", "Tối đa 10 MB", "Có sheet HoSo_NhanSu"]}
                actions={
                  <>
                    <Button type="button" variant="outline" size="sm" onClick={onPickOther}>
                      <Upload aria-hidden />
                      Chọn file khác
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={downloadingTemplate}
                      onClick={() => void handleDownloadTemplate()}
                    >
                      <Download aria-hidden />
                      Tải file mẫu
                    </Button>
                  </>
                }
              />
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
                <p className="text-sm text-muted-foreground">Không kiểm tra được file.</p>
                <Button type="button" variant="outline" size="sm" onClick={onPickOther}>
                  <Upload aria-hidden />
                  Chọn file khác
                </Button>
              </div>
            )}
          </section>

          {isCommitting ? (
            <div
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-background/85 p-6 backdrop-blur-[2px]"
              role="status"
              aria-live="polite"
            >
              <Loader2 className="size-8 animate-spin text-foreground" aria-hidden />
              <span className="text-sm font-semibold text-foreground">Đang import dữ liệu...</span>
              <span className="text-xs text-muted-foreground">Vui lòng không đóng cửa sổ</span>
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-5 py-3 max-sm:px-4">
          {reportCount > 0 && preview ? (
            <Button type="button" variant="outline" size="sm" onClick={() => downloadImportReportCsv(preview)}>
              <Download aria-hidden />
              Tải báo cáo CSV
            </Button>
          ) : null}
          <div className="ml-auto flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isCommitting}
              onClick={() => onOpenChange(false)}
            >
              Đóng
            </Button>
            <Button type="button" size="sm" disabled={!canConfirm} onClick={() => void handleConfirm()}>
              {isCommitting || isPreviewing ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : !canConfirm ? (
                <Lock aria-hidden />
              ) : null}
              {isCommitting ? "Đang import..." : isPreviewing ? "Đang kiểm tra..." : "Xác nhận import"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function SidebarLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-1.5 text-[10.5px] font-bold tracking-[0.06em] text-slate-400 uppercase">{children}</div>
  );
}

function ImportSidebarCountersSkeleton() {
  return (
    <div className="flex flex-col gap-2" aria-hidden>
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className="flex h-[46px] items-center gap-2.5 rounded-lg border border-border bg-white px-3"
        >
          <Skeleton className="size-7 shrink-0 rounded-md" />
          <Skeleton className="h-3.5 min-w-0 flex-1" />
          <Skeleton className="h-6 w-9 shrink-0" />
        </div>
      ))}
    </div>
  );
}

function SheetStatus({
  sheet,
  structureMode,
}: {
  sheet: ImportPreviewResult["sheets"][number];
  structureMode: boolean;
}) {
  if (sheet.status === "missing") {
    return (
      <span className="inline-flex h-5 shrink-0 items-center rounded-full border border-slate-200 bg-slate-50 px-2 text-[11px] font-medium text-slate-500">
        Thiếu
      </span>
    );
  }
  if (sheet.status === "invalid") {
    return (
      <span className="inline-flex h-5 shrink-0 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 text-[11px] font-medium text-rose-700">
        <span className="size-1.5 rounded-full bg-rose-500" aria-hidden />
        Sai cột
      </span>
    );
  }
  if (structureMode) {
    return (
      <span className="inline-flex h-5 shrink-0 items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 text-[11px] font-medium text-emerald-700">
        <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
        Hợp lệ
      </span>
    );
  }
  return <b className="shrink-0 text-[12.5px] font-semibold tabular-nums text-foreground">{sheet.rowCount}</b>;
}

const counterTone = {
  emerald: {
    card: "border-emerald-200 bg-emerald-50",
    icon: "border-emerald-200 text-emerald-700",
    value: "text-emerald-700",
  },
  amber: {
    card: "border-amber-200 bg-amber-50",
    icon: "border-amber-200 text-amber-700",
    value: "text-amber-700",
  },
  rose: {
    card: "border-rose-200 bg-rose-50",
    icon: "border-rose-200 text-rose-700",
    value: "text-rose-700",
  },
} as const;

function CounterCard({
  tone,
  icon,
  label,
  value,
}: {
  tone: keyof typeof counterTone;
  icon: ReactNode;
  label: string;
  value: number;
}) {
  const t = counterTone[tone];
  return (
    <div className={cn("flex h-[46px] items-center gap-2.5 rounded-lg border px-3", t.card)}>
      <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md border bg-white", t.icon)}>
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-foreground">{label}</span>
      <span className={cn("text-xl font-bold tabular-nums", t.value)}>{value}</span>
    </div>
  );
}

function StatusCallout({
  tone,
  children,
}: {
  tone: "rose" | "emerald";
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg border px-3 py-2 text-[13px]",
        tone === "rose" ? "border-rose-200 bg-rose-50 text-rose-800" : "border-emerald-200 bg-emerald-50 text-emerald-800",
      )}
    >
      {tone === "rose" ? (
        <CircleAlert className="size-4 shrink-0" aria-hidden />
      ) : (
        <CheckCircle2 className="size-4 shrink-0" aria-hidden />
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

function IssuesPanel({
  preview,
  tab,
  onTabChange,
  sheetFilter,
  onSheetFilterChange,
  search,
  onSearchChange,
}: {
  preview: ImportPreviewResult;
  tab: IssueTab;
  onTabChange: (tab: IssueTab) => void;
  sheetFilter: string;
  onSheetFilterChange: (sheet: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
}) {
  const { summary } = preview;
  const isErrors = preview.fileStatus === "has_errors";
  const noIssues = preview.fileStatus === "ready" && summary.errorCount === 0 && summary.warningCount === 0;

  const sheetNames = useMemo(() => {
    const names: string[] = [];
    const push = (n: string) => {
      if (n && !names.includes(n)) names.push(n);
    };
    preview.sheets.forEach((s) => {
      if (s.status !== "missing") push(s.name);
    });
    preview.errors.forEach((e) => push(e.sheet));
    preview.warnings.forEach((w) => push(w.sheet));
    return names;
  }, [preview]);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_ISSUE_PAGE_SIZE);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Reset to page 1 whenever the viewed list changes (render-time adjustment, no effect setState).
  const listKey = [tab, sheetFilter, search, String(pageSize)].join("|");
  const [seenPreview, setSeenPreview] = useState(preview);
  const [seenListKey, setSeenListKey] = useState(listKey);
  if (seenListKey !== listKey || seenPreview !== preview) {
    setSeenListKey(listKey);
    setSeenPreview(preview);
    if (page !== 1) setPage(1);
  }

  const rows: (ImportRowError | ImportRowWarning)[] = tab === "errors" ? preview.errors : preview.warnings;
  const filtered = rows
    .filter((r) => {
      if (sheetFilter !== ALL_SHEETS && r.sheet !== sheetFilter) return false;
      return matchesImportSearch(search, [
        r.row,
        r.employeeCode,
        r.fullName,
        r.fieldLabel,
        r.rawValue,
        r.reason,
        "savedAs" in r ? r.savedAs : null,
      ]);
    })
    .sort((a, b) => {
      const byGroup = importIssueGroupKey(a).localeCompare(importIssueGroupKey(b), undefined, { numeric: true });
      if (byGroup !== 0) return byGroup;
      const bySheet = a.sheet.localeCompare(b.sheet);
      if (bySheet !== 0) return bySheet;
      return a.fieldLabel.localeCompare(b.fieldLabel);
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * pageSize;
  const pageRows = filtered.slice(pageStart, pageStart + pageSize);
  const showPagination = filtered.length > 20 || totalPages > 1;

  const goToPage = (next: number) => {
    setPage(Math.min(Math.max(1, next), totalPages));
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  };

  const readyText = `Sẵn sàng import ${summary.employeeRows} nhân viên${
    summary.contractRows > 0 ? `, ${summary.contractRows} hợp đồng` : ""
  }`;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-4 sm:p-5">
      {isErrors ? (
        <StatusCallout tone="rose">
          <b className="font-semibold">Có {summary.errorCount} lỗi cần sửa trước khi import</b>
        </StatusCallout>
      ) : (
        <StatusCallout tone="emerald">
          <b className="font-semibold">{readyText}</b>
          {summary.warningCount > 0 ? (
            <span className="ml-1.5 text-emerald-700/80">
              · {summary.warningCount} cảnh báo sẽ lưu trống/mặc định
            </span>
          ) : null}
        </StatusCallout>
      )}

      {noIssues ? (
        <div className="flex flex-1 items-center justify-center">
          <div className="flex w-full max-w-md flex-col items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 px-6 py-10 text-center">
            <CheckCircle2 className="size-7 text-emerald-600" aria-hidden />
            <p className="text-sm font-medium text-emerald-800">Không có lỗi hay cảnh báo nào — sẵn sàng import.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2 border-b border-border">
            <div className="flex items-center gap-1" role="tablist">
              <TabButton active={tab === "errors"} onClick={() => onTabChange("errors")} tone="rose" count={summary.errorCount}>
                Lỗi
              </TabButton>
              <TabButton
                active={tab === "warnings"}
                onClick={() => onTabChange("warnings")}
                tone="amber"
                count={summary.warningCount}
              >
                Cảnh báo
              </TabButton>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-1.5 pb-1.5">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
                <Input
                  value={search}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Tìm mã, tên"
                  aria-label="Tìm trong danh sách"
                  className="h-7 w-[150px] rounded-lg pr-2 pl-8 text-xs"
                />
              </div>
              {sheetNames.length > 1 ? (
                <>
                  <FilterPill active={sheetFilter === ALL_SHEETS} onClick={() => onSheetFilterChange(ALL_SHEETS)}>
                    Tất cả
                  </FilterPill>
                  {sheetNames.map((name) => (
                    <FilterPill key={name} active={sheetFilter === name} onClick={() => onSheetFilterChange(name)}>
                      {name}
                    </FilterPill>
                  ))}
                </>
              ) : null}
            </div>
          </div>

          <div ref={scrollRef} className="min-h-0 flex-1 overflow-auto rounded-lg border border-border">
            <table className="w-full border-collapse text-[12.5px]">
              <thead className="sticky top-0 z-[1] bg-slate-50 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase">
                <tr>
                  <th className="w-14 px-3 py-2 text-left font-semibold">Dòng</th>
                  <th className="w-20 px-3 py-2 text-left font-semibold">Mã NV</th>
                  <th className="px-3 py-2 text-left font-semibold">Họ tên</th>
                  <th className="px-3 py-2 text-left font-semibold">Trường</th>
                  <th className="px-3 py-2 text-left font-semibold">Giá trị gốc</th>
                  {tab === "warnings" ? <th className="px-3 py-2 text-left font-semibold">Lưu thành</th> : null}
                  <th className="px-3 py-2 text-left font-semibold">Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={tab === "warnings" ? 7 : 6} className="px-3 py-8 text-center text-muted-foreground">
                      {rows.length === 0
                        ? tab === "errors"
                          ? "Không có lỗi"
                          : "Không có cảnh báo"
                        : "Không có kết quả phù hợp"}
                    </td>
                  </tr>
                ) : (
                  annotateImportIssueGroups(pageRows).map(({ issue: r, showIdentity, identityRowSpan }, index) => (
                    <tr
                      key={`${r.sheet}-${r.row}-${r.fieldLabel}-${pageStart + index}`}
                      className="border-t border-slate-100 align-top"
                    >
                      {showIdentity ? (
                        <>
                          <td
                            rowSpan={identityRowSpan}
                            className="border-r border-slate-100/80 px-3 py-2 align-top text-muted-foreground tabular-nums"
                          >
                            {r.row || "—"}
                          </td>
                          <td
                            rowSpan={identityRowSpan}
                            className="border-r border-slate-100/80 px-3 py-2 align-top font-mono text-[12px]"
                          >
                            {r.employeeCode || "—"}
                          </td>
                          <td rowSpan={identityRowSpan} className="border-r border-slate-100/80 px-3 py-2 align-top font-medium">
                            {r.fullName || "—"}
                          </td>
                        </>
                      ) : null}
                      <td className="px-3 py-2">{r.fieldLabel}</td>
                      <td className="px-3 py-2 font-mono text-[12px] break-all">
                        {r.rawValue ? r.rawValue : <span className="font-sans text-muted-foreground italic">(trống)</span>}
                      </td>
                      {tab === "warnings" ? (
                        <td className="px-3 py-2 text-slate-600">{"savedAs" in r ? r.savedAs : ""}</td>
                      ) : null}
                      <td className="px-3 py-2">
                        <span
                          className={cn(
                            "inline-flex items-start gap-1.5",
                            tab === "errors" ? "text-rose-700" : "text-amber-700",
                          )}
                        >
                          {tab === "errors" ? (
                            <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                          ) : (
                            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                          )}
                          <span>{r.reason}</span>
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {showPagination ? (
            <IssuesPagination
              page={safePage}
              totalPages={totalPages}
              pageSize={pageSize}
              total={filtered.length}
              from={filtered.length === 0 ? 0 : pageStart + 1}
              to={Math.min(pageStart + pageSize, filtered.length)}
              onPageChange={goToPage}
              onPageSizeChange={(size) => {
                setPageSize(size);
                if (scrollRef.current) scrollRef.current.scrollTop = 0;
              }}
            />
          ) : null}
        </>
      )}
    </div>
  );
}


const DEFAULT_ISSUE_PAGE_SIZE = 50;
const ISSUE_PAGE_SIZE_OPTIONS = [20, 50, 100];
const PAGE_SIZE_SELECT_WIDTH = "4.75rem";

/** Client-side pagination bar styled like the shared data-table pagination. */
function IssuesPagination({
  page,
  totalPages,
  pageSize,
  total,
  from,
  to,
  onPageChange,
  onPageSizeChange,
}: {
  page: number;
  totalPages: number;
  pageSize: number;
  total: number;
  from: number;
  to: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}) {
  const pageNumbers = getPageNumbers(page, totalPages);
  const canPrev = page > 1;
  const canNext = page < totalPages;
  return (
    <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs text-muted-foreground tabular-nums">
        Hiển thị {from}–{to} / {total}
      </p>
      <div className="flex flex-wrap items-center gap-3 sm:gap-6">
        <div className="flex items-center gap-2">
          <p className="text-xs text-muted-foreground">Số dòng mỗi trang</p>
          <Select value={String(pageSize)} onValueChange={(value) => onPageSizeChange(Number(value))}>
            <SelectTrigger
              size="sm"
              className="h-8 shrink-0 gap-1 px-2 text-xs shadow-none *:data-[slot=select-value]:flex-none *:data-[slot=select-value]:truncate-none"
              style={{ width: PAGE_SIZE_SELECT_WIDTH, minWidth: PAGE_SIZE_SELECT_WIDTH }}
            >
              <SelectValue className="tabular-nums" placeholder={pageSize} />
            </SelectTrigger>
            <SelectContent
              side="top"
              align="end"
              className="p-1"
              style={{ width: PAGE_SIZE_SELECT_WIDTH, minWidth: PAGE_SIZE_SELECT_WIDTH }}
            >
              {ISSUE_PAGE_SIZE_OPTIONS.map((size) => (
                <SelectItem key={size} value={String(size)} className="min-h-7 gap-1.5 px-2 py-1 text-xs tabular-nums">
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="hidden text-xs font-medium tabular-nums md:inline">
            Trang {page} / {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="hidden h-8 w-8 md:inline-flex"
              onClick={() => onPageChange(1)}
              disabled={!canPrev}
              aria-label="Trang đầu"
            >
              <ChevronsLeft className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => onPageChange(page - 1)}
              disabled={!canPrev}
              aria-label="Trang trước"
            >
              <ChevronLeft className="size-4" />
            </Button>
            {pageNumbers.map((pageNumber, index) =>
              pageNumber === "..." ? (
                <span key={"ellipsis-" + index} className="px-1 text-sm text-muted-foreground">
                  ...
                </span>
              ) : (
                <Button
                  key={pageNumber}
                  type="button"
                  variant={page === pageNumber ? "default" : "outline"}
                  className="h-8 min-w-8 px-2 tabular-nums"
                  onClick={() => onPageChange(pageNumber)}
                  aria-label={"Đến trang " + pageNumber}
                >
                  {pageNumber}
                </Button>
              ),
            )}
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => onPageChange(page + 1)}
              disabled={!canNext}
              aria-label="Trang sau"
            >
              <ChevronRight className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="hidden h-8 w-8 md:inline-flex"
              onClick={() => onPageChange(totalPages)}
              disabled={!canNext}
              aria-label="Trang cuối"
            >
              <ChevronsRight className="size-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  tone,
  count,
  children,
}: {
  active: boolean;
  onClick: () => void;
  tone: "rose" | "amber";
  count: number;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "-mb-px inline-flex h-8 cursor-pointer items-center gap-1.5 border-b-2 px-2.5 text-[13px] font-medium transition-colors",
        active ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
      <span
        className={cn(
          "inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold tabular-nums",
          tone === "rose" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700",
        )}
      >
        {count}
      </span>
    </button>
  );
}

function FilterPill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-7 cursor-pointer items-center rounded-lg border px-2.5 text-xs font-medium transition-colors",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-border bg-white text-slate-600 hover:bg-slate-50",
      )}
    >
      {children}
    </button>
  );
}

function StructurePanel({ preview }: { preview: ImportPreviewResult }) {
  const count = preview.summary.structureErrorCount || preview.structureErrors.length;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-4 sm:p-5">
      <StatusCallout tone="rose">
        <b className="font-semibold">Cấu trúc file không đúng mẫu — không thể kiểm tra dữ liệu</b>
      </StatusCallout>
      <div className="flex items-center gap-2 text-[13px]">
        <span className="font-semibold text-foreground">Cột không khớp mẫu</span>
        <span className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-100 px-1.5 text-[11px] font-semibold text-rose-700 tabular-nums">
          {count}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-border">
        <table className="w-full border-collapse text-[12.5px]">
          <thead className="sticky top-0 z-[1] bg-slate-50 text-[11px] font-semibold tracking-[0.04em] text-slate-500 uppercase">
            <tr>
              <th className="px-3 py-2 text-left font-semibold">Sheet</th>
              <th className="w-20 px-3 py-2 text-left font-semibold">Cột</th>
              <th className="px-3 py-2 text-left font-semibold">Kỳ vọng</th>
              <th className="px-3 py-2 text-left font-semibold">Thực tế</th>
              <th className="px-3 py-2 text-left font-semibold">Chi tiết</th>
            </tr>
          </thead>
          <tbody>
            {preview.structureErrors.map((e, index) => (
              <tr key={`${e.sheet}-${e.columnLetter ?? "x"}-${index}`} className="border-t border-slate-100 align-top">
                <td className="px-3 py-2 text-slate-600">{e.sheet}</td>
                <td className="px-3 py-2 font-semibold">{e.columnLetter ? `Cột ${e.columnLetter}` : "—"}</td>
                <td className="px-3 py-2 whitespace-pre-line">{e.expectedLabel || "—"}</td>
                <td className="px-3 py-2">
                  {e.actualLabel ? (
                    <span className="font-mono text-[12px] text-rose-700">{e.actualLabel}</span>
                  ) : (
                    <span className="text-muted-foreground italic">(trống)</span>
                  )}
                </td>
                <td className="px-3 py-2">
                  <span className="inline-flex items-start gap-1.5 text-rose-700">
                    <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                    <span>{e.reason}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CenteredState({
  tone,
  icon,
  title,
  description,
  chips,
  actions,
}: {
  tone: "slate" | "rose";
  icon: ReactNode;
  title: string;
  description: string;
  chips?: string[];
  actions: ReactNode;
}) {
  return (
    <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
      <div
        className={cn(
          "w-full max-w-[500px] overflow-hidden rounded-xl border bg-white",
          tone === "rose" ? "border-rose-200" : "border-border",
        )}
      >
        <div
          className={cn(
            "flex flex-col items-center gap-2.5 px-7 pt-8 pb-6 text-center",
            tone === "slate" ? "bg-slate-50/60" : "",
          )}
        >
          <span
            className={cn(
              "mb-1 flex size-13 items-center justify-center rounded-2xl border",
              tone === "rose"
                ? "border-rose-200 bg-rose-50 text-rose-600"
                : "border-border bg-white text-slate-500",
            )}
          >
            {icon}
          </span>
          <div className="text-[15px] font-semibold text-foreground">{title}</div>
          <div className="text-[12.5px] leading-relaxed text-muted-foreground">{description}</div>
          {!chips ? <div className="mt-2 flex flex-wrap justify-center gap-2">{actions}</div> : null}
        </div>
        {chips ? (
          <div className="flex flex-col items-center gap-3 border-t border-slate-100 bg-slate-50 px-4 py-3">
            <div className="text-[10.5px] font-bold tracking-[0.06em] text-slate-400 uppercase">File hợp lệ cần</div>
            <div className="flex flex-wrap justify-center gap-1.5">
              {chips.map((chip) => (
                <span
                  key={chip}
                  className="inline-flex h-[26px] items-center gap-1.5 rounded-full border border-border bg-white px-2.5 text-xs font-medium text-slate-600"
                >
                  <Check className="size-3 text-slate-400" aria-hidden />
                  {chip}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-2">{actions}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
