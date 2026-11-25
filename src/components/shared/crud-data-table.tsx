"use client";

import { useState } from "react";
import { DataTable } from "@/components/shared/data-table";
import { RecordFormDialog } from "@/components/shared/record-form-dialog";
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { useCrudResource } from "@/hooks/use-crud-resource";
import { crudFormSamples } from "@/lib/ui/crud-samples";

export function CrudDataTable({
  apiPath,
  entityLabel = "bản ghi",
  pageSize = 8,
  searchable = true,
  emptyMessage,
  className,
}: {
  apiPath: string;
  entityLabel?: string;
  pageSize?: number;
  searchable?: boolean;
  emptyMessage?: string;
  className?: string;
}) {
  const { rows, loading, mutating, create, update, remove } = useCrudResource(apiPath);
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
    <>
      <DataTable
        rows={rows}
        loading={loading}
        pageSize={pageSize}
        searchable={searchable}
        emptyMessage={emptyMessage}
        className={className}
        crud={{
          entityLabel,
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
        title={formMode === "create" ? `Thêm ${entityLabel}` : `Sửa ${entityLabel}`}
        sample={sample}
        initial={formMode === "edit" ? (editing ?? undefined) : undefined}
        saving={mutating}
        onOpenChange={setFormOpen}
        onSubmit={handleFormSubmit}
      />

      <ConfirmDeleteDialog
        open={!!deleteTarget}
        label={deleteTarget?.code ? String(deleteTarget.code) : entityLabel}
        deleting={mutating}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </>
  );
}