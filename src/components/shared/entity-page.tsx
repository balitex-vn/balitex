"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { JsonTable } from "@/components/shared/json-table";
import { Card, CardContent } from "@/components/ui/card";
import { fetchApi } from "@/services/api";

export function EntityPage({
  title,
  apiPath,
}: {
  title: string;
  apiPath: string;
}) {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchApi<Record<string, unknown>[]>(apiPath)
      .then(setRows)
      .catch((e) => setError(e.message));
  }, [apiPath]);

  return (
    <>
      <PageHeader title={title} />
      <Card>
        <CardContent className="pt-4">
          {error ? <p className="text-destructive">{error}</p> : <JsonTable rows={rows} />}
        </CardContent>
      </Card>
    </>
  );
}