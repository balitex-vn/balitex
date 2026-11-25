"use client";

import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useApiResource } from "@/hooks/use-api-resource";
import { matchesScope } from "@/lib/auth/scope";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";

type Person = { id: string; name: string; department: string; orgUnitId: string };
type Assignment = {
  id: string;
  employeeId: string;
  department: string;
  position: string;
  effectiveFrom: string;
  effectiveTo: string;
  reason: string;
  note: string;
};

export default function CareerPage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const people = useApiResource<Person[]>("employees");
  const history = useApiResource<Assignment[]>("assignments");
  const visible = useMemo(
    () => (people.data ?? []).filter((row) => matchesScope(user, row)),
    [people.data, user],
  );
  const [employeeId, setEmployeeId] = useState("e1");

  useEffect(() => {
    if (!visible.length) return;
    if (!visible.some((row) => row.id === employeeId)) setEmployeeId(visible[0].id);
  }, [visible, employeeId]);

  const selected = visible.find((row) => row.id === employeeId);
  const timeline = (history.data ?? [])
    .filter((row) => row.employeeId === employeeId)
    .sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom));

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <PageHeader title={t("career.title")} description={t("career.description")} />
      <Card>
        <CardHeader className="gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base font-semibold">{selected ? selected.name : t("career.select")}</CardTitle>
          <select
            className="h-10 rounded-xl border border-border bg-background px-3 text-sm shadow-sm"
            value={employeeId}
            onChange={(event) => setEmployeeId(event.target.value)}
          >
            {visible.map((row) => (
              <option key={row.id} value={row.id}>
                {row.name} · {row.department}
              </option>
            ))}
          </select>
        </CardHeader>
        <CardContent>
          {history.loading ? <p className="text-sm text-muted-foreground">{t("common.loading")}</p> : null}
          <ol className="relative space-y-3 border-l border-border pl-6">
            {timeline.map((item) => (
              <li key={item.id} className="relative rounded-2xl border border-border/80 bg-muted/20 px-4 py-3">
                <span className="absolute -left-[1.95rem] top-5 h-3 w-3 rounded-full border-2 border-card bg-primary" />
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {item.effectiveFrom} → {item.effectiveTo || t("career.present")}
                </p>
                <p className="mt-1 font-medium">
                  {item.position} · {item.department}
                </p>
                <p className="text-sm text-muted-foreground">
                  {enumLabel(t, "assignment", item.reason)}
                  {item.note ? ` — ${item.note}` : ""}
                </p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
