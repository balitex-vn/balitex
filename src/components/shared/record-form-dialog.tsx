"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useI18n } from "@/lib/i18n/use-i18n";
import { buildFormFields, coerceFormValue, type FormFieldDef } from "@/lib/ui/record-form-fields";
import { labelForField } from "@/lib/ui/field-labels";

export function RecordFormDialog({
  open,
  mode,
  title,
  sample,
  initial,
  saving,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  mode: "create" | "edit";
  title: string;
  sample?: Record<string, unknown>;
  initial?: Record<string, unknown>;
  saving?: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: Record<string, unknown>) => void;
}) {
  const { t } = useI18n();
  const fields = useMemo(() => buildFormFields(sample, mode), [sample, mode]);
  const [values, setValues] = useState<Record<string, string | boolean>>({});

  useEffect(() => {
    if (!open) return;
    const next: Record<string, string | boolean> = {};
    for (const field of fields) {
      const raw = initial?.[field.key];
      if (mode === "create") {
        if (field.kind === "boolean") {
          next[field.key] = field.key === "paid" ? false : true;
        } else if (field.kind === "select" && field.options?.[0]) {
          next[field.key] = field.options[0].value;
        } else if (field.kind === "date" && field.key === "createdAt") {
          next[field.key] = new Date().toISOString().slice(0, 10);
        } else {
          next[field.key] = "";
        }
        continue;
      }
      if (field.kind === "boolean") {
        next[field.key] = Boolean(raw);
      } else if (raw === null || raw === undefined) {
        next[field.key] = "";
      } else {
        next[field.key] = String(raw);
      }
    }
    setValues(next);
  }, [open, fields, initial, mode]);

  function setField(field: FormFieldDef, value: string | boolean) {
    setValues((prev) => ({ ...prev, [field.key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload: Record<string, unknown> = {};
    for (const field of fields) {
      const raw = values[field.key];
      if (raw === "" && field.kind !== "boolean") continue;
      payload[field.key] = coerceFormValue(field.kind, raw ?? "");
    }
    if (mode === "edit" && initial?.id) payload.id = initial.id;
    onSubmit(payload);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            {mode === "create" ? t("crud.createHint") : t("crud.editHint")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <FieldInput key={field.key} field={field} value={values[field.key]} onChange={setField} />
            ))}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? t("common.saving") : mode === "create" ? t("common.create") : t("common.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: FormFieldDef;
  value: string | boolean | undefined;
  onChange: (field: FormFieldDef, value: string | boolean) => void;
}) {
  const { t } = useI18n();
  const id = `field-${field.key}`;
  const label = labelForField(field.key, t);

  if (field.kind === "boolean") {
    const checked = Boolean(value);
    return (
      <div className="flex items-center gap-2 sm:col-span-2">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(field, e.target.checked)}
          className="h-4 w-4 rounded border-input accent-primary"
        />
        <Label htmlFor={id}>{label}</Label>
      </div>
    );
  }

  if (field.kind === "select" && field.options) {
    return (
      <div className="space-y-2">
        <Label htmlFor={id}>{label}</Label>
        <Select value={String(value ?? "")} onValueChange={(v) => onChange(field, v)}>
          <SelectTrigger id={id}>
            <SelectValue placeholder={t("common.select")} />
          </SelectTrigger>
          <SelectContent>
            {field.options.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {t(opt.labelKey)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {field.required ? <span className="text-destructive"> *</span> : null}
      </Label>
      <Input
        id={id}
        type={field.kind === "number" ? "number" : field.kind === "date" ? "date" : "text"}
        value={String(value ?? "")}
        onChange={(e) => onChange(field, e.target.value)}
        placeholder={field.key === "code" ? t("crud.codePlaceholder") : undefined}
      />
    </div>
  );
}