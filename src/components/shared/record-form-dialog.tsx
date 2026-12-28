"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useDialogExitPhase } from "@/hooks/use-dialog-exit-phase";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  appDialogContentClass,
  type AppDialogSize,
  DialogFieldGrid,
  DialogFormBody,
  DialogFormSection,
} from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { RecordFormField, type FieldSelectOption } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n/use-i18n";
import {
  buildFormFields,
  coerceFormValue,
  formUsesSections,
  groupFieldsBySection,
  sortFieldKeys,
  type FormFieldDef,
} from "@/lib/ui/record-form-fields";
import { Loader2, NotebookPen, Pencil } from "lucide-react";

export type { FieldSelectOption } from "@/components/shared/form-field";

function isContractTypeSample(sample: Record<string, unknown>) {
  return (
    "type" in sample &&
    "code" in sample &&
    "name" in sample &&
    "status" in sample &&
    !("parentId" in sample) &&
    !("parentName" in sample) &&
    !("segment" in sample) &&
    !("hireDate" in sample) &&
    !("startTime" in sample)
  );
}

function defaultDialogSize(sample?: Record<string, unknown>): AppDialogSize {
  if (!sample) return "md";
  if ("address" in sample || "birthPlace" in sample) return "xl";
  if (isContractTypeSample(sample)) return "sm";
  const fieldCount = Object.keys(sample).length;
  if (fieldCount > 10) return "xl";
  if (fieldCount > 6 || ("username" in sample && "email" in sample)) return "lg";
  return "md";
}

function initialFormValues(
  fields: FormFieldDef[],
  mode: "create" | "edit",
  initial?: Record<string, unknown>,
  fieldOverrides?: Record<string, FieldSelectOption[]>,
): Record<string, string | boolean> {
  const next: Record<string, string | boolean> = {};
  for (const field of fields) {
    const raw = initial?.[field.key];
    if (mode === "create") {
      const overrideOpts = fieldOverrides?.[field.key];
      const hasInitial =
        raw !== null && raw !== undefined && !(typeof raw === "string" && raw === "");
      if (overrideOpts?.length) {
        if (hasInitial) {
          next[field.key] = String(raw);
        } else {
          const fallback = overrideOpts.find((o) => o.value !== "") ?? overrideOpts[0];
          next[field.key] = fallback?.value ?? "";
        }
        continue;
      }
      if (hasInitial) {
        if (field.kind === "boolean") next[field.key] = Boolean(raw);
        else next[field.key] = String(raw);
        continue;
      }
      if (field.kind === "boolean") {
        next[field.key] = field.key === "paid" ? false : true;
      } else if (field.kind === "select" && field.options?.[0]) {
        const sampleVal = initial?.[field.key];
        const sampleUsable =
          sampleVal !== null &&
          sampleVal !== undefined &&
          !(typeof sampleVal === "string" && sampleVal === "");
        next[field.key] = sampleUsable ? String(sampleVal) : field.options[0].value;
      } else if (field.kind === "number" && field.key === "sortOrder") {
        next[field.key] = "1";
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
  omitFormFields,
  readOnlyFormFields,
  onValuesChange,
  onOpenChange,
  onSubmit,
  formResetKey,
}: {
  open: boolean;
  mode: "create" | "edit";
  title: string;
  sample?: Record<string, unknown>;
  initial?: Record<string, unknown>;
  saving?: boolean;
  size?: AppDialogSize;
  /** Bumps inner form state when opening create with new defaults */
  formResetKey?: string | number;
  /** Dynamic select options that override auto-inferred field types. */
  fieldOverrides?: Record<string, FieldSelectOption[]>;
  omitFormFields?: string[];
  readOnlyFormFields?: readonly string[];
  onValuesChange?: (values: Record<string, string | boolean>) => void;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: Record<string, unknown>) => void;
}) {
  const fields = useMemo(() => buildFormFields(sample, mode), [sample, mode]);
  const dialogSize = size ?? defaultDialogSize(sample);
  const showContent = useDialogExitPhase(open);
  const lastInitialRef = useRef(initial);
  useEffect(() => {
    if (initial) lastInitialRef.current = initial;
  }, [initial]);
  const resolvedInitial = showContent ? (initial ?? lastInitialRef.current) : initial;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent layout="app" className={appDialogContentClass(dialogSize)}>
        {showContent ? (
          <RecordFormInner
            key={`${mode}:${String(resolvedInitial?.id ?? "new")}:${formResetKey ?? 0}`}
            mode={mode}
            title={title}
            fields={fields}
            initial={resolvedInitial}
            saving={saving}
            fieldOverrides={fieldOverrides}
            omitFormFields={omitFormFields}
            readOnlyFormFields={readOnlyFormFields}
            onValuesChange={onValuesChange}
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
  omitFormFields,
  readOnlyFormFields,
  onValuesChange,
  onOpenChange,
  onSubmit,
}: {
  mode: "create" | "edit";
  title: string;
  fields: FormFieldDef[];
  initial?: Record<string, unknown>;
  saving?: boolean;
  fieldOverrides?: Record<string, FieldSelectOption[]>;
  omitFormFields?: string[];
  readOnlyFormFields?: readonly string[];
  onValuesChange?: (values: Record<string, string | boolean>) => void;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: Record<string, unknown>) => void;
}) {
  const { t } = useI18n();
  const visibleFields = useMemo(
    () => fields.filter((field) => !omitFormFields?.includes(field.key)),
    [fields, omitFormFields],
  );
  const [values, setValues] = useState(() => initialFormValues(visibleFields, mode, initial, fieldOverrides));
  const [errors, setErrors] = useState<Record<string, string>>({});
  function setField(field: FormFieldDef, value: string | boolean) {
    setValues((prev) => {
      const next = { ...prev, [field.key]: value };
      onValuesChange?.(next);
      return next;
    });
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
    for (const field of visibleFields) {
      if (field.required && field.kind !== "boolean") {
        const raw = values[field.key];
        if (raw === "" || raw === undefined || raw === null) {
          nextErrors[field.key] = t("form.required");
        }
      }
      if (field.key === "password") {
        const str = String(values[field.key] ?? "").trim();
        if (str.length > 0 && str.length < 8) {
          nextErrors[field.key] = t("form.passwordMinLength");
        }
      }
    }
    const unitType = String(values.type ?? initial?.type ?? "");
    if (
      visibleFields.some((field) => field.key === "parentId") &&
      unitType &&
      unitType !== "company" &&
      !String(values.parentId ?? "").trim()
    ) {
      nextErrors.parentId = t("form.required");
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload: Record<string, unknown> = {};
    for (const field of visibleFields) {
      const raw = values[field.key];
      if (raw === "" && field.kind !== "boolean") continue;
      payload[field.key] = coerceFormValue(field.kind, raw ?? "");
    }
    if (mode === "edit" && initial?.id) payload.id = initial.id;
    const draftType = String(payload.type ?? initial?.type ?? "");
    if (
      mode === "create" &&
      draftType !== "company" &&
      !payload.parentId &&
      initial?.parentId
    ) {
      payload.parentId = String(initial.parentId);
    }
    onSubmit(payload);
  }

  const booleanFields = visibleFields.filter((f) => f.kind === "boolean");
  const regularFields = visibleFields.filter((f) => f.kind !== "boolean");
  const fieldSections = groupFieldsBySection(regularFields);
  const useSections = formUsesSections(visibleFields);
  const flatFields = useMemo(() => {
    const order = sortFieldKeys(visibleFields.map((f) => f.key));
    return order
      .map((key) => visibleFields.find((f) => f.key === key))
      .filter((f): f is FormFieldDef => f !== undefined);
  }, [visibleFields]);

  function renderField(field: FormFieldDef) {
    const readOnly = field.readOnly ?? readOnlyFormFields?.includes(field.key) ?? false;
    const overrideOptions = fieldOverrides?.[field.key];
    if (overrideOptions) {
      return (
        <RecordFormField
          key={field.key}
          field={field}
          value={values[field.key]}
          overrideOptions={overrideOptions}
          error={errors[field.key]}
          readOnly={readOnly}
          onChange={setField}
        />
      );
    }
    return (
      <RecordFormField
        key={field.key}
        field={field}
        value={values[field.key]}
        error={errors[field.key]}
        readOnly={readOnly}
        onChange={setField}
      />
    );
  }

  return (
        <form className="flex min-h-0 flex-1 flex-col max-sm:min-h-0 max-sm:flex-1" onSubmit={handleSubmit}>
          <DialogFormShell
            title={title}
            icon={
              mode === "create" ? (
                <NotebookPen className="text-cham" aria-hidden />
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
            <DialogFormBody className={useSections ? "space-y-5" : undefined}>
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