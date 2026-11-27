"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "@/components/shared/status-badge";
import { FormSelectField, FormTextField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useApiResource } from "@/hooks/use-api-resource";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import type { DocumentStatus } from "@/lib/schemas/common";
import { postApi } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";

type Employee = { id: string; name: string; orgUnitId: string; department: string };
type Balance = { employeeId: string; remaining: number; used: number; entitled: number };
type LeaveRequest = {
  id: string;
  code: string;
  employeeId: string;
  type: string;
  fromDate: string;
  toDate: string;
  days: number;
  status: DocumentStatus;
  note: string;
};

export default function MobileLeavePage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const people = useApiResource<Employee[]>("employees");
  const balances = useApiResource<Balance[]>("leave-balances");
  const requests = useApiResource<LeaveRequest[]>("leave-requests");
  const [picked, setPicked] = useState("");
  const [fromDate, setFromDate] = useState("2026-11-27");
  const [toDate, setToDate] = useState("2026-11-27");
  const [days, setDays] = useState("1");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const employeeId = user?.employeeId || picked || people.data?.[0]?.id || "";
  const employee = (people.data ?? []).find((row) => row.id === employeeId);
  const balance = (balances.data ?? []).find((row) => row.employeeId === employeeId);
  const mine = useMemo(
    () => (requests.data ?? []).filter((row) => row.employeeId === employeeId),
    [requests.data, employeeId],
  );

  async function submit() {
    if (!employee) return;
    setSaving(true);
    try {
      await postApi("leave-requests", {
        employeeId: employee.id,
        employeeName: employee.name,
        orgUnitId: employee.orgUnitId,
        department: employee.department,
        type: "annual",
        fromDate,
        toDate,
        days: Number(days) || 1,
        status: "submitted",
        note,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      toast.success(t("mobile.submitSuccess"));
      setNote("");
      await requests.refresh();
    } catch {
      toast.error(t("mobile.submitError"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">{t("mobile.leaveTitle")}</h1>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{t("mobile.leaveDescription")}</p>
      </div>

      {!user?.employeeId ? (
        <FormSelectField
          id="leave-employee"
          label={t("field.employeeName")}
          value={employeeId}
          onValueChange={setPicked}
          options={(people.data ?? []).map((row) => ({ value: row.id, label: row.name }))}
        />
      ) : null}

      <Card>
        <CardContent className="grid grid-cols-3 gap-2 pt-5 text-center">
          <Stat label={t("field.entitled")} value={balance?.entitled ?? "—"} />
          <Stat label={t("field.used")} value={balance?.used ?? "—"} />
          <Stat label={t("field.remaining")} value={balance?.remaining ?? "—"} />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 pt-5">
          <p className="text-sm font-semibold">{t("mobile.requestTitle")}</p>
          <div className="grid grid-cols-2 gap-3">
            <FormTextField
              id="from"
              label={t("field.fromDate")}
              type="date"
              value={fromDate}
              onChange={setFromDate}
            />
            <FormTextField id="to" label={t("field.toDate")} type="date" value={toDate} onChange={setToDate} />
          </div>
          <FormTextField
            id="days"
            label={t("field.days")}
            type="number"
            min={1}
            value={days}
            onChange={setDays}
            placeholder={t("placeholder.days")}
          />
          <FormTextField
            id="note"
            label={t("field.reason")}
            value={note}
            onChange={setNote}
            placeholder={t("placeholder.reason")}
          />
          <Button type="button" className="w-full" disabled={saving || !employee} onClick={submit}>
            {saving ? t("mobile.submitting") : t("mobile.submit")}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-2">
        {mine.map((row) => (
          <div key={row.id} className="rounded-2xl border border-border/80 bg-card p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium">{row.code}</p>
              <StatusBadge status={row.status} />
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {enumLabel(t, "leave", row.type)} · {row.fromDate} → {row.toDate} · {t("leave.dayCount", { days: row.days })}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
