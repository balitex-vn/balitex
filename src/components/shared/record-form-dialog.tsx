"use client";

import { useEffect, useMemo, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  appDialogContentClass,
  type AppDialogSize,
  type DialogGridColumns,
  DialogFieldGrid,
  DialogFormBody,
  DialogFormSection,
  fieldLayoutClass,
} from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useI18n } from "@/lib/i18n/use-i18n";
import {
  buildFormFields,
  coerceFormValue,
  groupFieldsBySection,
  type FormFieldDef,
} from "@/lib/ui/record-form-fields";
import { labelForField } from "@/lib/ui/field-labels";
import { cn } from "@/lib/utils";
import { Loader2, Pencil, Plus } from "lucide-react";

function defaultDialogSize(sample?: Record<string, unknown>): AppDialogSize {
  if (!sample) return "md";
  if ("hometown" in sample || "address" in sample) return "lg";
  if (Object.keys(sample).length > 8) return "lg";
  return "md";
}

function gridColumnsForFields(count: number, size: AppDialogSize): DialogGridColumns {
  if (size === "xl" || (size === "lg" && count >= 9)) return 3;
  return 2;
}

export type FieldSelectOption = { label: string; value: string };

export function RecordFormDialog({
  open,
  mode,
  title,
  sample,
  initial,
  saving,
  size,
  fieldOverrides,
  onOpenChange,
  onSubmit,
}: {
  open: boolean;
  mode: "create" | "edit";
  title: string;
  sample?: Record<string, unknown>;
  initial?: Record<string, unknown>;
  saving?: boolean;
  size?: AppDialogSize;
  /** Dynamic select options that override auto-inferred field types. */
  fieldOverrides?: Record<string, FieldSelectOption[]>;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: Record<string, unknown>) => void;
}) {
  const { t } = useI18n();
  const fields = useMemo(() => buildFormFields(sample, mode), [sample, mode]);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const hint = mode === "create" ? t("crud.createHint") : t("crud.editHint");
  const dialogSize = size ?? defaultDialogSize(sample);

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
  const gridColumns = gridColumnsForFields(regularFields.length, dialogSize);
  const fieldSections = groupFieldsBySection(regularFields);
  const useSections = fieldSections.length > 1 && regularFields.length >= 6;

  function sectionGridColumns(sectionFields: FormFieldDef[]) {
    if (gridColumns === 3 && sectionFields.length === 4) return 2;
    return gridColumns;
  }

  function renderField(field: FormFieldDef, cols: DialogGridColumns, forceWide = false) {
    const overrideOptions = fieldOverrides?.[field.key];
    // Single-field sections: upgrade "half" to "wide" so the field fills the full row
    const resolvedField =
      forceWide && field.layout === "half" ? { ...field, layout: "wide" as const } : field;
    if (overrideOptions) {
      return (
        <FieldInput
          key={resolvedField.key}
          field={resolvedField}
          value={values[resolvedField.key]}
          gridColumns={cols}
          overrideOptions={overrideOptions}
          onChange={setField}
        />
      );
    }
    return (
      <FieldInput
        key={resolvedField.key}
        field={resolvedField}
        value={values[resolvedField.key]}
        gridColumns={cols}
        onChange={setField}
      />
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent layout="app" className={appDialogContentClass(dialogSize)}>
        <form className="flex flex-col max-sm:min-h-0 max-sm:flex-1" onSubmit={handleSubmit}>
          <DialogFormShell
            title={title}
            description={hint}
            icon={
              mode === "create" ? (
                <Plus className="text-primary" aria-hidden />
              ) : (
                <Pencil className="text-amber-600 dark:text-amber-400" aria-hidden />
              )
            }
            footer={
              <>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => onOpenChange(false)}
                  disabled={saving}
                >
                  {t("common.cancel")}
                </Button>
                <Button type="submit" size="sm" disabled={saving} className="min-w-[6.5rem]">
                  {saving && <Loader2 className="mr-1.5 size-3.5 animate-spin" />}
                  {saving ? t("common.saving") : mode === "create" ? t("common.create") : t("common.save")}
                </Button>
              </>
            }
          >
            <DialogFormBody className={useSections ? "space-y-6" : undefined}>
              {useSections
                ? fieldSections.map(({ section, fields: sectionFields }) => {
                    const cols = sectionGridColumns(sectionFields);
                    const isSingleField = sectionFields.length === 1;
                    return (
                      <DialogFormSection key={section} title={t(`form.section.${section}`)}>
                        <DialogFieldGrid columns={cols}>
                          {sectionFields.map((field) => renderField(field, cols, isSingleField))}
                        </DialogFieldGrid>
                      </DialogFormSection>
                    );
                  })
                : (
                    <DialogFieldGrid columns={gridColumns}>
                      {regularFields.map((field) => renderField(field, gridColumns))}
                    </DialogFieldGrid>
                  )}

              {booleanFields.length > 0 ? (
                <>
                  {regularFields.length > 0 ? <Separator className="bg-border/60" /> : null}
                  <div className="flex flex-wrap gap-2">
                    {booleanFields.map((field) => (
                      <FieldInput key={field.key} field={field} value={values[field.key]} onChange={setField} />
                    ))}
                  </div>
                </>
              ) : null}
            </DialogFormBody>
          </DialogFormShell>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function FieldInput({
  field,
  value,
  gridColumns = 2,
  overrideOptions,
  onChange,
}: {
  field: FormFieldDef;
  value: string | boolean | undefined;
  gridColumns?: DialogGridColumns;
  overrideOptions?: FieldSelectOption[];
  onChange: (field: FormFieldDef, value: string | boolean) => void;
}) {
  const { t } = useI18n();
  const id = `field-${field.key}`;
  const label = labelForField(field.key, t);
  const spanClass = fieldLayoutClass(field.layout, gridColumns);

  if (overrideOptions) {
    return (
      <div className={cn("space-y-1.5", spanClass)}>
        <Label htmlFor={id} className="text-[0.8125rem] font-medium text-foreground/90">
          {label}
        </Label>
        <Select value={String(value ?? "")} onValueChange={(v) => onChange(field, v ?? "")}>
          <SelectTrigger id={id} className="h-9">
            <SelectValue placeholder={t("common.select")} />
          </SelectTrigger>
          <SelectContent>
            {overrideOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  }

  if (field.kind === "boolean") {
    const checked = Boolean(value);
    return (
      <label
        htmlFor={id}
        className="flex cursor-pointer select-none items-center gap-2.5 rounded-lg border border-border/60 bg-muted/20 px-3.5 py-2.5 transition-colors hover:bg-muted/40"
      >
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
              "h-[1.125rem] w-8 rounded-full transition-colors duration-200",
              checked ? "bg-primary" : "bg-input",
            )}
          />
          <div
            className={cn(
              "pointer-events-none absolute top-px size-4 rounded-full bg-white shadow-sm transition-transform duration-200",
              checked ? "translate-x-[0.875rem]" : "translate-x-0.5",
            )}
          />
        </div>
        <span className="text-sm font-medium leading-none">{label}</span>
      </label>
    );
  }

  if (field.kind === "select" && field.options) {
    return (
      <div className={cn("space-y-1.5", spanClass)}>
        <Label htmlFor={id} className="text-[0.8125rem] font-medium text-foreground/90">
          {label}
        </Label>
        <Select value={String(value ?? "")} onValueChange={(v) => onChange(field, v ?? "")}>
          <SelectTrigger id={id} className="h-9">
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

  if (field.layout === "multiline" || field.layout === "multilineWide") {
    return (
      <div className={cn("space-y-1.5", spanClass)}>
        <Label htmlFor={id} className="text-[0.8125rem] font-medium text-foreground/90">
          {label}
        </Label>
        <Textarea
          id={id}
          value={String(value ?? "")}
          onChange={(e) => onChange(field, e.target.value)}
          className={cn(
            "resize-y text-sm leading-snug",
            field.layout === "multilineWide" ? "min-h-[3.5rem] max-h-32 py-2" : "min-h-[4.5rem]",
          )}
          placeholder="…"
          rows={field.layout === "multilineWide" ? 2 : 3}
        />
      </div>
    );
  }

  return (
    <div className={cn("space-y-1.5", spanClass)}>
      <Label htmlFor={id} className="text-[0.8125rem] font-medium text-foreground/90">
        {label}
        {field.required ? <span className="ml-0.5 text-destructive">*</span> : null}
      </Label>
      <Input
        id={id}
        type={field.kind === "number" ? "number" : field.kind === "date" ? "date" : "text"}
        value={String(value ?? "")}
        onChange={(e) => onChange(field, e.target.value)}
        placeholder={field.key === "code" ? t("crud.codePlaceholder") : undefined}
        className="h-9"
      />
    </div>
  );
}