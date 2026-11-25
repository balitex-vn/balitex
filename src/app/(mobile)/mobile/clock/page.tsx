"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useApiResource } from "@/hooks/use-api-resource";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { postApi } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";

type Employee = { id: string; name: string; orgUnitId: string; department: string };
type Punch = {
  id: string;
  employeeId: string;
  employeeName: string;
  punchedAt: string;
  direction: string;
  source: string;
};

export default function MobileClockPage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const people = useApiResource<Employee[]>("employees");
  const punches = useApiResource<Punch[]>("punches");
  const [picked, setPicked] = useState("");
  const [saving, setSaving] = useState(false);

  const employeeId = user?.employeeId || picked || people.data?.[0]?.id || "";
  const employee = (people.data ?? []).find((row) => row.id === employeeId);
  const mine = useMemo(
    () => (punches.data ?? []).filter((row) => row.employeeId === employeeId).slice(0, 6),
    [punches.data, employeeId],
  );

  async function punch(direction: "in" | "out") {
    if (!employee) return;
    setSaving(true);
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    try {
      await postApi("punches", {
        employeeId: employee.id,
        employeeName: employee.name,
        orgUnitId: employee.orgUnitId,
        department: employee.department,
        punchedAt: stamp,
        direction,
        source: "mobile",
        note: "offsite",
      });
      toast.success(direction === "in" ? t("mobile.clockInSuccess") : t("mobile.clockOutSuccess"));
      await punches.refresh();
    } catch {
      toast.error(t("mobile.clockError"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{t("mobile.clockTitle")}</h1>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("mobile.clockDescription")}</p>
      </div>

      {!user?.employeeId ? (
        <select
          className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm shadow-sm"
          value={employeeId}
          onChange={(event) => setPicked(event.target.value)}
        >
          {(people.data ?? []).map((row) => (
            <option key={row.id} value={row.id}>
              {row.name}
            </option>
          ))}
        </select>
      ) : (
        <p className="text-sm font-medium">{employee?.name}</p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Button type="button" className="h-16 rounded-2xl text-base" disabled={saving || !employee} onClick={() => punch("in")}>
          {t("mobile.clockIn")}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="h-16 rounded-2xl bg-card text-base"
          disabled={saving || !employee}
          onClick={() => punch("out")}
        >
          {t("mobile.clockOut")}
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-3 pt-5">
          <p className="text-sm font-semibold">{t("mobile.recent")}</p>
          {mine.length === 0 ? <p className="text-sm text-muted-foreground">{t("mobile.emptyPunches")}</p> : null}
          {mine.map((row) => (
            <div key={row.id} className="flex items-center justify-between gap-3 border-t border-border/70 pt-3 text-sm first:border-0 first:pt-0">
              <span className="tabular-nums">{row.punchedAt}</span>
              <span className="text-right text-muted-foreground">
                {enumLabel(t, "direction", row.direction)} · {enumLabel(t, "source", row.source)}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
