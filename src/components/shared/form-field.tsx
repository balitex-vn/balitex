"use client";

import type { ReactNode } from "react";
import { fieldLayoutClass } from "@/components/shared/app-dialog";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useI18n } from "@/lib/i18n/use-i18n";
import { labelForField, placeholderForField } from "@/lib/ui/field-labels";
import type { FormFieldDef, FormFieldLayout } from "@/lib/ui/record-form-fields";
import { cn } from "@/lib/utils";

export const formFieldLabelClass = "text-[0.8125rem] font-medium text-foreground/90";
export const formFieldErrorClass = "text-[12px] text-destructive";

/** Dialog inputs keep layout; placeholder sizing is scoped in `globals.css` under `[data-slot="dialog-content"]`. */
export const dialogFieldControlClass =
  "min-w-0 text-sm leading-snug placeholder:leading-snug placeholder:text-muted-foreground";

function placeholderHint(placeholder: string | undefined, value: string | boolean | undefined) {
  if (!placeholder) return undefined;
  if (typeof value === "boolean") return undefined;
  if (String(value ?? "").trim().length > 0) return undefined;
  return placeholder;
}

export type FieldSelectOption = { label: string; value: string };

export function FormFieldShell({
  id,
  label,
  required,
  error,
  layout,
  className,
  children,
}: {
  id: string;
  label: ReactNode;
  required?: boolean;
  error?: string;
  layout?: FormFieldLayout;
  className?: string;
  children: ReactNode;
}) {
  const spanClass = layout ? fieldLayoutClass(layout) : undefined;
  return (
    <div className={cn("min-w-0 space-y-1.5", spanClass, className)}>
      <Label htmlFor={id} className={formFieldLabelClass}>
        {label}
        {required ? <span className="ml-0.5 text-destructive">*</span> : null}
      </Label>
      <div className="relative min-w-0">{children}</div>
      {error ? <p className={formFieldErrorClass}>{error}</p> : null}
    </div>
  );
}

export function FormBooleanSwitch({
  id,
  checked,
  onCheckedChange,
}: {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <label htmlFor={id} className="flex h-10 cursor-pointer select-none items-center gap-2.5">
      <div className="relative shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked)}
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
  );
}

export function FormTextField({
  id,
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
  error,
  layout,
  className,
  min,
  ...inputProps
}: Omit<React.ComponentProps<typeof Input>, "id" | "value" | "onChange"> & {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  error?: string;
  layout?: FormFieldLayout;
  className?: string;
}) {
  if (type === "date") {
    return (
      <FormFieldShell id={id} label={label} required={required} error={error} layout={layout} className={className}>
        <DatePicker
          id={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={dialogFieldControlClass}
          aria-invalid={error ? true : undefined}
        />
      </FormFieldShell>
    );
  }

  return (
    <FormFieldShell id={id} label={label} required={required} error={error} layout={layout} className={className}>
      <Input
        id={id}
        type={type}
        value={value}
        min={min}
        placeholder={placeholder}
        title={placeholderHint(placeholder, value)}
        className={dialogFieldControlClass}
        aria-invalid={error ? true : undefined}
        onChange={(e) => onChange(e.target.value)}
        {...inputProps}
      />
    </FormFieldShell>
  );
}

export function FormTextareaField({
  id,
  label,
  value,
  onChange,
  placeholder,
  required,
  error,
  layout,
  className,
  rows = 3,
}: {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  error?: string;
  layout?: FormFieldLayout;
  className?: string;
  rows?: number;
}) {
  return (
    <FormFieldShell id={id} label={label} required={required} error={error} layout={layout} className={className}>
      <Textarea
        id={id}
        value={value}
        rows={rows}
        placeholder={placeholder}
        title={placeholderHint(placeholder, value)}
        aria-invalid={error ? true : undefined}
        className={cn("min-h-[4.5rem] resize-y", dialogFieldControlClass)}
        onChange={(e) => onChange(e.target.value)}
      />
    </FormFieldShell>
  );
}

export function FormSelectField({
  id,
  label,
  value,
  onValueChange,
  options,
  placeholder,
  required,
  error,
  invalid,
  disabled,
  layout,
  className,
}: {
  id: string;
  label: ReactNode;
  value: string;
  onValueChange: (value: string) => void;
  options: FieldSelectOption[];
  placeholder?: string;
  required?: boolean;
  error?: string;
  invalid?: boolean;
  disabled?: boolean;
  layout?: FormFieldLayout;
  className?: string;
}) {
  const { t } = useI18n();
  const selectItems = options.map((opt) => ({ value: opt.value, label: opt.label }));
  return (
    <FormFieldShell id={id} label={label} required={required} error={error} layout={layout} className={className}>
      <Select
        value={value}
        items={selectItems}
        disabled={disabled}
        onValueChange={(v) => onValueChange(v ?? "")}
      >
        <SelectTrigger
          id={id}
          className="w-full max-w-full"
          title={placeholderHint(placeholder ?? t("common.select"), value)}
          aria-invalid={error || invalid ? true : undefined}
          disabled={disabled}
        >
          <SelectValue placeholder={placeholder ?? t("common.select")} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FormFieldShell>
  );
}

/** Schema-driven field used by `RecordFormDialog` and other CRUD forms. */
export function RecordFormField({
  field,
  value,
  overrideOptions,
  error,
  readOnly,
  onChange,
}: {
  field: FormFieldDef;
  value: string | boolean | undefined;
  overrideOptions?: FieldSelectOption[];
  error?: string;
  readOnly?: boolean;
  onChange: (field: FormFieldDef, value: string | boolean) => void;
}) {
  const { t, locale } = useI18n();
  const id = `field-${field.key}`;
  const label = field.labelKey ? t(field.labelKey) : labelForField(field.key, t, locale);
  const placeholder = field.placeholderKey
    ? t(field.placeholderKey)
    : placeholderForField(field.key, t, field.kind);

  if (overrideOptions) {
    const selectItems = overrideOptions.map((opt) => ({ value: opt.value, label: opt.label }));
    return (
      <FormFieldShell id={id} label={label} required={field.required} error={error} layout={field.layout}>
        <Select
          value={String(value ?? "")}
          items={selectItems}
          disabled={readOnly}
          onValueChange={(v) => onChange(field, v ?? "")}
        >
          <SelectTrigger
            id={id}
            className="w-full max-w-full"
            title={placeholderHint(t("common.select"), value)}
            disabled={readOnly}
          >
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
      </FormFieldShell>
    );
  }

  if (field.kind === "boolean") {
    return (
      <FormFieldShell id={id} label={label} layout={field.layout}>
        <FormBooleanSwitch
          id={id}
          checked={Boolean(value)}
          onCheckedChange={(checked) => {
            if (readOnly) return;
            onChange(field, checked);
          }}
        />
      </FormFieldShell>
    );
  }

  if (field.kind === "select" && field.options) {
    const selectItems = field.options.map((opt) => ({
      value: opt.value,
      label: t(opt.labelKey),
    }));
    return (
      <FormFieldShell id={id} label={label} required={field.required} error={error} layout={field.layout}>
        <Select
          value={String(value ?? "")}
          items={selectItems}
          disabled={readOnly}
          onValueChange={(v) => onChange(field, v ?? "")}
        >
          <SelectTrigger
            id={id}
            className="w-full max-w-full"
            title={placeholderHint(t("common.select"), value)}
            disabled={readOnly}
          >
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
      </FormFieldShell>
    );
  }

  const readOnlyInputClass = readOnly ? "cursor-not-allowed bg-muted/60 text-muted-foreground" : undefined;

  if (field.layout === "multiline" || field.layout === "multilineWide") {
    const isDescription = field.key === "description";
    const isWide = field.layout === "multilineWide";
    const textareaClass = isWide
      ? "min-h-[3.5rem] max-h-32 py-2"
      : isDescription
        ? "min-h-[5rem] max-h-28 py-2.5"
        : "min-h-[4.5rem]";
    const textareaRows = isWide ? 2 : isDescription ? 3 : 3;
    return (
      <FormFieldShell id={id} label={label} error={error} layout={field.layout}>
        <Textarea
          id={id}
          value={String(value ?? "")}
          readOnly={readOnly}
          disabled={readOnly}
          onChange={(e) => onChange(field, e.target.value)}
          className={cn("resize-y", dialogFieldControlClass, readOnlyInputClass, textareaClass)}
          placeholder={placeholder ?? t("placeholder.note")}
          title={placeholderHint(placeholder ?? t("placeholder.note"), value)}
          rows={textareaRows}
          aria-invalid={error ? true : undefined}
        />
      </FormFieldShell>
    );
  }

  if (field.kind === "date") {
    return (
      <FormFieldShell id={id} label={label} required={field.required} error={error} layout={field.layout}>
        <DatePicker
          id={id}
          value={String(value ?? "")}
          onChange={(next) => onChange(field, next)}
          placeholder={placeholder}
          className={cn(dialogFieldControlClass, readOnlyInputClass)}
          disabled={readOnly}
          aria-invalid={error ? true : undefined}
        />
      </FormFieldShell>
    );
  }

  return (
    <FormFieldShell id={id} label={label} required={field.required} error={error} layout={field.layout}>
      <Input
        id={id}
        type={field.kind === "number" ? "number" : "text"}
        value={String(value ?? "")}
        readOnly={readOnly}
        disabled={readOnly}
        onChange={(e) => onChange(field, e.target.value)}
        placeholder={placeholder}
        title={placeholderHint(placeholder, value)}
        className={cn(dialogFieldControlClass, readOnlyInputClass)}
        aria-invalid={error ? true : undefined}
        min={field.key === "sortOrder" && field.kind === "number" ? 1 : undefined}
      />
    </FormFieldShell>
  );
}