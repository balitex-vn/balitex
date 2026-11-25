"use client";

import { DataTable } from "@/components/shared/data-table";

export function JsonTable({
  rows,
  loading,
}: {
  rows: Record<string, unknown>[];
  loading?: boolean;
}) {
  return <DataTable rows={rows} loading={loading} />;
}