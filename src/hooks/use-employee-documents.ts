"use client";

import { useCallback, useEffect, useState } from "react";
import { subscribeApiResource } from "@/hooks/api-resource-events";
import { mergePrototypeDocuments } from "@/lib/files/prototype-storage";
import type { EmployeeDocument } from "@/types/employees";
import { apiListAll } from "@/services/api";

export function useEmployeeDocuments(employeeId: string | null, enabled = true) {
  const activeId = enabled && employeeId ? employeeId : null;
  const [documents, setDocuments] = useState<EmployeeDocument[]>([]);
  const [loading, setLoading] = useState(Boolean(activeId));
  const [tick, setTick] = useState(0);
  const [prevActiveId, setPrevActiveId] = useState(activeId);

  if (prevActiveId !== activeId) {
    setPrevActiveId(activeId);
    setDocuments([]);
    setLoading(Boolean(activeId));
  }

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    apiListAll<EmployeeDocument>(`employees/${encodeURIComponent(activeId)}/documents`)
      .then((rows) => {
        if (!cancelled) setDocuments(mergePrototypeDocuments(activeId, rows));
      })
      .catch(() => {
        if (!cancelled) setDocuments([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeId, tick]);

  const reload = useCallback(async () => {
    if (!activeId) return;
    setLoading(true);
    setTick((n) => n + 1);
  }, [activeId]);

  useEffect(() => {
    if (!activeId) return;
    const path = `employees/${activeId}/documents`;
    return subscribeApiResource(path, () => {
      setTick((n) => n + 1);
    });
  }, [activeId]);

  return {
    documents: activeId ? documents : [],
    loading: activeId ? loading : false,
    reload,
  };
}
