"use client";

import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { RecordFormDialog, type FieldSelectOption } from "@/components/shared/record-form-dialog";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { useCrudResource } from "@/hooks/use-crud-resource";
import { useI18n } from "@/lib/i18n/use-i18n";
import { crudFormSamples } from "@/lib/ui/crud-samples";
import { cn } from "@/lib/utils";

export function CrudDataTable({
  apiPath,
  entityLabel,
  pageSize = 15,
  searchable = true,
  emptyMessage,
  className,
  rowFilter,
  fieldOverrides,
}: {
  apiPath: string;
  entityLabel?: string;
  pageSize?: number;
  searchable?: boolean;
  emptyMessage?: string;
  className?: string;
  rowFilter?: (row: Record<string, unknown>) => boolean;
  fieldOverrides?: Record<string, FieldSelectOption[]>;
}) {
  const { t } = useI18n();
  const label = entityLabel ?? t("entity.record");
  const { rows, loading, mutating, create, update, remove } = useCrudResource(apiPath);
  const visible = rowFilter ? rows.filter(rowFilter) : rows;
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);

  const sample = rows[0] ?? crudFormSamples[apiPath];

  async function handleFormSubmit(values: Record<string, unknown>) {
    if (formMode === "create") {
      await create(values);
    } else if (editing?.id) {
      await update(String(editing.id), values);
    }
    setFormOpen(false);
    setEditing(null);
  }

  async function confirmDelete() {
    if (!deleteTarget?.id) return;
    await remove(String(deleteTarget.id));
    setDeleteTarget(null);
  }

  return (
  <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <DataTable
        rows={visible}
        loading={loading}
        pageSize={pageSize}
        searchable={searchable}
        emptyMessage={emptyMessage}
        className="min-h-0 flex-1"
        crud={{
          entityLabel: label,
          mutating,
          onAdd: () => {
            setFormMode("create");
            setEditing(null);
            setFormOpen(true);
          },
          onEdit: (row) => {
            setFormMode("edit");
            setEditing(row);
            setFormOpen(true);
          },
          onDelete: (row) => setDeleteTarget(row),
        }}
      />

      <RecordFormDialog
        open={formOpen}
        mode={formMode}
        title={formMode === "create" ? t("crud.addTitle", { entity: label }) : t("crud.editTitle", { entity: label })}
        sample={sample}
        initial={formMode === "edit" ? (editing ?? undefined) : undefined}
        saving={mutating}
        fieldOverrides={fieldOverrides}
        onOpenChange={setFormOpen}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        label={deleteTarget?.code ? String(deleteTarget.code) : label}
        deleting={mutating}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
  </div>
  );
}