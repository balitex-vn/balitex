"use client";

import { useRef, useState } from "react";
import { Eye, FileText, Paperclip, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { AppDialog, DialogFormBody } from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { FormFieldShell, FormSelectField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { MoneyInput } from "@/components/ui/money-input";
import { Textarea } from "@/components/ui/textarea";
import { validateUploadFile } from "@/lib/files/upload";
import {
  CONTRACT_STATUS_OPTIONS,
  emptyContractFields,
  type ContractFields,
  type ContractModalResult,
} from "@/lib/hr/contracts";
import { cn } from "@/lib/utils";

export type ContractModalInitial = {
  fields: ContractFields;
  /** Name of the file currently attached (saved or staged). */
  fileName: string | null;
  /** Local staged file, if any. */
  file?: File | null;
  downloadUrl?: string | null;
};

const FILE_ACCEPT = "image/jpeg,image/png,application/pdf,.pdf";

export function ContractFormDialog({
  open,
  onOpenChange,
  mode,
  initial,
  contractTypeOptions,
  employeeLabel,
  submitLabel,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  initial?: ContractModalInitial | null;
  contractTypeOptions: { value: string; label: string }[];
  employeeLabel?: string;
  submitLabel?: string;
  /** Return false to keep the modal open (e.g. request failed). */
  onSubmit: (result: ContractModalResult) => Promise<boolean | void> | boolean | void;
}) {
  const [fields, setFields] = useState<ContractFields>(() => initial?.fields ?? emptyContractFields());
  const [file, setFile] = useState<File | null>(null);
  const [removed, setRemoved] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof ContractFields, string>>>({});
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset only when the modal opens.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setFields(initial?.fields ?? emptyContractFields());
      setFile(null);
      setRemoved(false);
      setErrors({});
      setSaving(false);
    }
  }

  const patch = (next: Partial<ContractFields>) => setFields((prev) => ({ ...prev, ...next }));

  const currentFileName = file ? file.name : !removed ? (initial?.fileName ?? null) : null;
  const currentIsLocal = Boolean(file) || Boolean(!removed && initial?.file);

  const statusOptions = (() => {
    const list: { value: string; label: string }[] = CONTRACT_STATUS_OPTIONS.map((s) => ({ value: s, label: s }));
    const current = fields.contractStatus.trim();
    if (current && !list.some((o) => o.value === current)) list.unshift({ value: current, label: current });
    return list;
  })();

  function pickFile(picked: File | null | undefined) {
    if (!picked) return;
    const err = validateUploadFile(picked, "employee_document");
    if (err) {
      toast.error(err);
      return;
    }
    setFile(picked);
    setRemoved(false);
  }

  function viewFile() {
    const local = file ?? (!removed ? initial?.file ?? null : null);
    if (local) {
      const url = URL.createObjectURL(local);
      window.open(url, "_blank", "noopener");
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
      return;
    }
    const url = initial?.downloadUrl?.trim();
    if (url) window.open(url, "_blank", "noopener");
  }

  async function submit() {
    const next: Partial<Record<keyof ContractFields, string>> = {};
    if (!fields.contractNo.trim()) next.contractNo = "Nhập số hợp đồng";
    if (!fields.contractType) next.contractType = "Chọn loại hợp đồng";
    if (!fields.effectiveDate) next.effectiveDate = "Chọn ngày hiệu lực";
    if (
      fields.effectiveDate &&
      fields.expiryDate &&
      fields.expiryDate < fields.effectiveDate
    ) {
      next.expiryDate = "Ngày hết hạn trước ngày hiệu lực";
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      const ok = await onSubmit({
        ...fields,
        contractNo: fields.contractNo.trim(),
        notes: fields.notes.trim(),
        file,
        removeFile: removed && !file,
      });
      if (ok !== false) onOpenChange(false);
    } finally {
      setSaving(false);
    }
  }

  const isEdit = mode === "edit";
  const canView = currentIsLocal || Boolean(!removed && !file && initial?.downloadUrl);

  return (
    <AppDialog open={open} onOpenChange={onOpenChange} size="lg" className="sm:min-h-0">
      <DialogFormShell
        title={isEdit ? "Sửa hợp đồng" : "Thêm hợp đồng"}
        description={employeeLabel}
        icon={isEdit ? <Pencil aria-hidden /> : <FileText aria-hidden />}
        iconTone={isEdit ? "muted" : "primary"}
        footer={
          <>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              Hủy
            </Button>
            <Button type="button" className="min-w-[6.5rem]" onClick={() => void submit()} disabled={saving}>
              {submitLabel ?? (isEdit ? "Cập nhật" : "Thêm")}
            </Button>
          </>
        }
      >
        <DialogFormBody className="gap-3.5 py-4">
          <div className="grid grid-cols-1 gap-x-4 gap-y-3.5 sm:grid-cols-2">
            <FormFieldShell id="contract-no" label="Số hợp đồng" required error={errors.contractNo}>
              <Input
                id="contract-no"
                value={fields.contractNo}
                aria-invalid={errors.contractNo ? true : undefined}
                onChange={(e) => patch({ contractNo: e.target.value })}
                placeholder="VD: 04789/HĐLĐ"
                autoComplete="off"
              />
            </FormFieldShell>
            <FormSelectField
              id="contract-type"
              label="Loại hợp đồng"
              required
              value={fields.contractType}
              onValueChange={(contractType) => patch({ contractType })}
              options={contractTypeOptions}
              placeholder="Chọn loại hợp đồng"
              error={errors.contractType}
              invalid={Boolean(errors.contractType)}
            />
            <FormFieldShell id="contract-signed" label="Ngày ký">
              <DatePicker
                id="contract-signed"
                value={fields.signedDate}
                onChange={(signedDate) => patch({ signedDate })}
              />
            </FormFieldShell>
            <FormSelectField
              id="contract-status"
              label="Trạng thái"
              value={fields.contractStatus}
              onValueChange={(contractStatus) => patch({ contractStatus })}
              options={statusOptions}
              placeholder="Chọn trạng thái"
              searchable={false}
            />
            <FormFieldShell id="contract-effective" label="Ngày hiệu lực" required error={errors.effectiveDate}>
              <DatePicker
                id="contract-effective"
                value={fields.effectiveDate}
                onChange={(effectiveDate) => patch({ effectiveDate })}
                aria-invalid={Boolean(errors.effectiveDate)}
              />
            </FormFieldShell>
            <FormFieldShell id="contract-expiry" label="Ngày hết hạn" error={errors.expiryDate}>
              <DatePicker
                id="contract-expiry"
                value={fields.expiryDate}
                onChange={(expiryDate) => patch({ expiryDate })}
                aria-invalid={Boolean(errors.expiryDate)}
              />
            </FormFieldShell>
            <FormFieldShell id="contract-salary" label="Lương hợp đồng">
              <MoneyInput
                id="contract-salary"
                value={fields.contractSalary ? Number(fields.contractSalary) : 0}
                onValueChange={(n) => patch({ contractSalary: n > 0 ? String(Math.round(n)) : "" })}
                placeholder="Nhập số tiền"
              />
            </FormFieldShell>
            <FormFieldShell id="contract-notes" label="Ghi chú">
              <Textarea
                id="contract-notes"
                value={fields.notes}
                onChange={(e) => patch({ notes: e.target.value })}
                placeholder="Phụ lục, ghi chú..."
                rows={1}
                className="min-h-9 resize-none"
              />
            </FormFieldShell>

            <FormFieldShell id="contract-file" label="File đính kèm" className="sm:col-span-2">
              <input
                ref={inputRef}
                id="contract-file"
                type="file"
                accept={FILE_ACCEPT}
                className="sr-only"
                tabIndex={-1}
                onChange={(e) => {
                  pickFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {currentFileName ? (
                <div className="flex min-w-0 items-center gap-2.5 rounded-md border border-border bg-background py-1.5 pl-2 pr-1.5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-cham-soft text-cham">
                    <FileText className="size-4" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-foreground" title={currentFileName}>
                      {currentFileName}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{file ? "File mới" : "File đã lưu"}</p>
                  </div>
                  {canView ? (
                    <Button type="button" variant="ghost" size="sm" className="h-8 gap-1 px-2 text-xs" onClick={viewFile}>
                      <Eye className="size-3.5" aria-hidden />
                      Xem
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 gap-1 px-2 text-xs"
                    onClick={() => inputRef.current?.click()}
                  >
                    <Upload className="size-3.5" aria-hidden />
                    Thay file
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground hover:text-destructive"
                    aria-label="Bỏ file"
                    onClick={() => {
                      setFile(null);
                      setRemoved(true);
                    }}
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md border border-dashed border-border bg-sunk px-3 py-2 text-left transition-colors",
                    "hover:border-cham/40 hover:bg-card",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  )}
                  onClick={() => inputRef.current?.click()}
                >
                  <Paperclip className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-xs font-medium text-foreground">Chọn file</span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                      PDF hoặc ảnh, tối đa 10 MB (không bắt buộc)
                    </span>
                  </span>
                  <Plus className="ml-auto size-4 text-muted-foreground" aria-hidden />
                </button>
              )}
            </FormFieldShell>
          </div>
        </DialogFormBody>
      </DialogFormShell>
    </AppDialog>
  );
}
