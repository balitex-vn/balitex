"use client";

import { useCallback, useEffect, useState } from "react";
import { subscribeApiResource } from "@/hooks/api-resource-events";
import { applyPrototypeEmployeeOverlay } from "@/lib/files/prototype-storage";
import type { Employee } from "@/types/employees";
import { apiGet } from "@/services/api";

export function useEmployee(employeeId: string | null, enabled = true) {
  const activeId = enabled && employeeId ? employeeId : null;
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(Boolean(activeId));
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [prevActiveId, setPrevActiveId] = useState(activeId);

  if (prevActiveId !== activeId) {
    setPrevActiveId(activeId);
    setEmployee(null);
    setError(null);
    setLoading(Boolean(activeId));
  }

  useEffect(() => {
    if (!activeId) return;
    let cancelled = false;
    apiGet<Employee>(`employees/${encodeURIComponent(activeId)}`)
      .then((data) => {
        if (!cancelled) {
          setEmployee(applyPrototypeEmployeeOverlay(data));
          setError(null);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setEmployee(null);
          setError(e instanceof Error ? e.message : "Không tải được hồ sơ");
        }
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
    return subscribeApiResource("employees", () => {
      setTick((n) => n + 1);
    });
  }, [activeId]);

  return {
    employee: activeId ? employee : null,
    loading: activeId ? loading : false,
    error: activeId ? error : null,
    reload,
  };
}
