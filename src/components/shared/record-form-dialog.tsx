"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useI18n } from "@/lib/i18n/use-i18n";
import { buildFormFields, coerceFormValue, type FormFieldDef } from "@/lib/ui/record-form-fields";
import { labelForField } from "@/lib/ui/field-labels";
import { cn } from "@/lib/utils";
import { Loader2, Pencil, Plus } from "lucide-react";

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

  const booleanFields = fields.filter((f) => f.kind === "boolean");
  const regularFields = fields.filter((f) => f.kind !== "boolean");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl p-0 gap-0">
        {/* ── Header ── */}
        <DialogHeader className="flex-row items-start gap-3.5 p-6 pb-5 space-y-0">
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
              mode === "create"
                ? "bg-primary/10 text-primary"
                : "bg-amber-500/10 text-amber-600 dark:text-amber-400",
            )}
          >
            {mode === "create" ? <Plus className="h-4 w-4" /> : <Pencil className="h-3.5 w-3.5" />}
          </div>
          <div className="min-w-0">
            <DialogTitle className="text-base font-semibold leading-snug">{title}</DialogTitle>
            <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">
              {mode === "create" ? t("crud.createHint") : t("crud.editHint")}
            </p>
          </div>
        </DialogHeader>

        <Separator />

        <form onSubmit={handleSubmit}>
          {/* ── Fields ── */}
          <div className="p-6 pt-5 space-y-5">
            <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">
              {regularFields.map((field) => (
                <FieldInput
                  key={field.key}
                  field={field}
                  value={values[field.key]}
                  onChange={setField}
                />
              ))}
            </div>

            {/* Boolean toggles */}
            {booleanFields.length > 0 && (
              <>
                {regularFields.length > 0 && <Separator className="mt-1" />}
                <div className="flex flex-wrap gap-2.5">
                  {booleanFields.map((field) => (
                    <FieldInput
                      key={field.key}
                      field={field}
                      value={values[field.key]}
                      onChange={setField}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

          <Separator />

          {/* ── Footer ── */}
          <DialogFooter className="flex-row items-center justify-end gap-2 p-4 px-6">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              disabled={saving}
              className="min-w-[80px]"
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" size="sm" disabled={saving} className="min-w-[110px]">
              {saving && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              {saving
                ? t("common.saving")
                : mode === "create"
                  ? t("common.create")
                  : t("common.save")}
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

  /* ── Boolean toggle ── */
  if (field.kind === "boolean") {
    const checked = Boolean(value);
    return (
      <label
        htmlFor={id}
        className="flex cursor-pointer select-none items-center gap-3 rounded-lg border border-border/60 bg-muted/30 px-3.5 py-2.5 hover:bg-muted/50 transition-colors"
      >
        {/* pill toggle */}
        <div className="relative shrink-0">
          <input
            id={id}
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(field, e.target.checked)}
            className="sr-only"
          />
          <div
            className={cn(
              "h-5 w-9 rounded-full transition-colors duration-200",
              checked ? "bg-primary" : "bg-input",
            )}
          />
          <div
            className={cn(
              "pointer-events-none absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200",
              checked ? "translate-x-4" : "translate-x-0.5",
            )}
          />
        </div>
        <span className="text-sm font-medium leading-none">{label}</span>
      </label>
    );
  }

  /* ── Select ── */
  if (field.kind === "select" && field.options) {
    return (
      <div className="space-y-1.5">
        <Label htmlFor={id} className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </Label>
        <Select value={String(value ?? "")} onValueChange={(v) => onChange(field, v)}>
          <SelectTrigger id={id} className="h-10">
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

  /* ── Textarea for note ── */
  if (field.key === "note") {
    return (
      <div className="space-y-1.5 sm:col-span-2">
        <Label htmlFor={id} className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </Label>
        <Textarea
          id={id}
          value={String(value ?? "")}
          onChange={(e) => onChange(field, e.target.value)}
          className="min-h-[80px] resize-none text-sm"
          placeholder="…"
        />
      </div>
    );
  }

  /* ── Text / number / date ── */
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        {label}
        {field.required ? <span className="ml-0.5 text-destructive">*</span> : null}
      </Label>
      <Input
        id={id}
        type={field.kind === "number" ? "number" : field.kind === "date" ? "date" : "text"}
        value={String(value ?? "")}
        onChange={(e) => onChange(field, e.target.value)}
        placeholder={field.key === "code" ? t("crud.codePlaceholder") : undefined}
        className="h-10"
      />
    </div>
  );
}
