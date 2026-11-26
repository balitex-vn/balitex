"use client";

import { useMemo, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  appDialogContentClass,
  type AppDialogSize,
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
import { useI18n } from "@/lib/i18n/use-i18n";
import {
  buildFormFields,
  coerceFormValue,
  formUsesSections,
  groupFieldsBySection,
  sortFieldKeys,
  type FormFieldDef,
} from "@/lib/ui/record-form-fields";
import { labelForField } from "@/lib/ui/field-labels";
import { cn } from "@/lib/utils";
import { Loader2, Pencil, Plus } from "lucide-react";

function defaultDialogSize(sample?: Record<string, unknown>): AppDialogSize {
  if (!sample) return "md";
  if ("hometown" in sample || "address" in sample) return "lg";
  if (Object.keys(sample).length > 8) return "lg";
  if ("parentName" in sample && "type" in sample) return "lg";
  if ("startTime" in sample && "endTime" in sample && !("punchedAt" in sample)) return "lg";
  if ("department" in sample && "grade" in sample && !("hireDate" in sample)) return "lg";
  return "md";
}

export type FieldSelectOption = { label: string; value: string };
function initialFormValues(
  fields: FormFieldDef[],
  mode: "create" | "edit",
  initial?: Record<string, unknown>,
): Record<string, string | boolean> {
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
  return next;
}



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
  const fields = useMemo(() => buildFormFields(sample, mode), [sample, mode]);
  const dialogSize = size ?? defaultDialogSize(sample);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent layout="app" className={appDialogContentClass(dialogSize)}>
        {open ? (
          <RecordFormInner
            key={`${mode}:${String(initial?.id ?? "new")}`}
            mode={mode}
            title={title}
            fields={fields}
            initial={initial}
            saving={saving}
            fieldOverrides={fieldOverrides}
            onOpenChange={onOpenChange}
            onSubmit={onSubmit}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function RecordFormInner({
  mode,
  title,
  fields,
  initial,
  saving,
  fieldOverrides,
  onOpenChange,
  onSubmit,
}: {
  mode: "create" | "edit";
  title: string;
  fields: FormFieldDef[];
  initial?: Record<string, unknown>;
  saving?: boolean;
  fieldOverrides?: Record<string, FieldSelectOption[]>;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: Record<string, unknown>) => void;
}) {
  const { t } = useI18n();
  const [values, setValues] = useState(() => initialFormValues(fields, mode, initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  function setField(field: FormFieldDef, value: string | boolean) {
    setValues((prev) => ({ ...prev, [field.key]: value }));
    setErrors((prev) => {
      if (!prev[field.key]) return prev;
      const next = { ...prev };
      delete next[field.key];
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    for (const field of fields) {
      if (field.required && field.kind !== "boolean") {
        const raw = values[field.key];
        if (raw === "" || raw === undefined || raw === null) {
          nextErrors[field.key] = t("form.required");
        }
      }
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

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
  const fieldSections = groupFieldsBySection(regularFields);
  const useSections = formUsesSections(fields);
  const flatFields = useMemo(() => {
    const order = sortFieldKeys(fields.map((f) => f.key));
    return order
      .map((key) => fields.find((f) => f.key === key))
      .filter((f): f is FormFieldDef => f !== undefined);
  }, [fields]);

  function renderField(field: FormFieldDef) {
    const overrideOptions = fieldOverrides?.[field.key];
    if (overrideOptions) {
      return (
        <FieldInput
          key={field.key}
          field={field}
          value={values[field.key]}
          overrideOptions={overrideOptions}
          error={errors[field.key]}
          onChange={setField}
        />
      );
    }
    return (
      <FieldInput
        key={field.key}
        field={field}
        value={values[field.key]}
        error={errors[field.key]}
        onChange={setField}
      />
    );
  }

  return (
        <form className="flex flex-col max-sm:min-h-0 max-sm:flex-1" onSubmit={handleSubmit}>
          <DialogFormShell
            title={title}
            icon={
              mode === "create" ? (
                <Plus className="text-primary" aria-hidden />
              ) : (
                <Pencil className="text-amber-600 dark:text-amber-400" aria-hidden />
              )
            }
            footer={
              <>
                <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>
                  {t("common.cancel")}
                </Button>
                <Button type="submit" disabled={saving} className="min-w-[7.5rem]">
                  {saving && <Loader2 className="mr-1.5 size-3.5 animate-spin" />}
                  {saving ? t("common.saving") : mode === "create" ? t("common.create") : t("common.save")}
                </Button>
              </>
            }
          >
            <DialogFormBody className={useSections ? "space-y-6" : undefined}>
              {useSections
                ? fieldSections.map(({ section, fields: sectionFields }) => (
                    <DialogFormSection key={section} title={t(`form.section.${section}`)}>
                      <DialogFieldGrid>
                        {sectionFields.map((field) => renderField(field))}
                      </DialogFieldGrid>
                    </DialogFormSection>
                  ))
                : (
                    <DialogFieldGrid>{flatFields.map((field) => renderField(field))}</DialogFieldGrid>
                  )}

              {useSections && booleanFields.length > 0 ? (
                <DialogFieldGrid>
                  {booleanFields.map((field) => renderField(field))}
                </DialogFieldGrid>
              ) : null}
            </DialogFormBody>
          </DialogFormShell>
        </form>
  );
}

function FieldInput({
  field,
  value,
  overrideOptions,
  error,
  onChange,
}: {
  field: FormFieldDef;
  value: string | boolean | undefined;
  overrideOptions?: FieldSelectOption[];
  error?: string;
  onChange: (field: FormFieldDef, value: string | boolean) => void;
}) {
  const { t, locale } = useI18n();
  const id = `field-${field.key}`;
  const label = labelForField(field.key, t, locale);
  const spanClass = fieldLayoutClass(field.layout);

  if (overrideOptions) {
    const selectItems = overrideOptions.map((opt) => ({ value: opt.value, label: opt.label }));
    return (
      <div className={cn("min-w-0 space-y-1.5", spanClass)}>
        <Label htmlFor={id} className="text-[0.8125rem] font-medium text-foreground/90">
          {label}
        </Label>
        <Select
          value={String(value ?? "")}
          items={selectItems}
          onValueChange={(v) => onChange(field, v ?? "")}
        >
          <SelectTrigger id={id} className="w-full max-w-full">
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
        {error ? <p className="text-[12px] text-destructive">{error}</p> : null}
      </div>
    );
  }

  if (field.kind === "boolean") {
    const checked = Boolean(value);
    return (
      <div className={cn("min-w-0 space-y-1.5", spanClass)}>
        <Label htmlFor={id} className="text-[0.8125rem] font-medium text-foreground/90">
          {label}
        </Label>
        <label
          htmlFor={id}
          className="flex h-10 cursor-pointer select-none items-center gap-2.5 rounded-lg border border-border/60 bg-muted/20 px-3.5 transition-[color,background-color,border-color,box-shadow] duration-150 hover:border-ring/25 hover:bg-muted/45 hover:shadow-soft"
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
          <span className="text-sm text-muted-foreground">{checked ? t("common.inUse") : t("common.stopped")}</span>
        </label>
      </div>
    );
  }

  if (field.kind === "select" && field.options) {
    const selectItems = field.options.map((opt) => ({
      value: opt.value,
      label: t(opt.labelKey),
    }));
    return (
      <div className={cn("min-w-0 space-y-1.5", spanClass)}>
        <Label htmlFor={id} className="text-[0.8125rem] font-medium text-foreground/90">
          {label}
        </Label>
        <Select
          value={String(value ?? "")}
          items={selectItems}
          onValueChange={(v) => onChange(field, v ?? "")}
        >
          <SelectTrigger id={id} className="w-full max-w-full">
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
        {error ? <p className="text-[12px] text-destructive">{error}</p> : null}
      </div>
    );
  }

  if (field.layout === "multiline" || field.layout === "multilineWide") {
    return (
      <div className={cn("min-w-0 space-y-1.5", spanClass)}>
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
          aria-invalid={error ? true : undefined}
        />
        {error ? <p className="text-[12px] text-destructive">{error}</p> : null}
      </div>
    );
  }

  return (
    <div className={cn("min-w-0 space-y-1.5", spanClass)}>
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
        aria-invalid={error ? true : undefined}
      />
        {error ? <p className="text-[12px] text-destructive">{error}</p> : null}
    </div>
  );
}