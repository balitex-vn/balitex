"use client";

import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApiResource } from "@/hooks/use-api-resource";
import { useCrudResource } from "@/hooks/use-crud-resource";
import { matchesScope } from "@/lib/auth/scope";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import type { DocumentStatus } from "@/lib/schemas/common";
import { useAuthStore } from "@/stores/auth-store";

export default function LeavePage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const workdays = useApiResource<Record<string, unknown>[]>("workdays");
  const balances = useApiResource<Record<string, unknown>[]>("leave-balances");
  const requests = useCrudResource("leave-requests");
  const inScope = (row: Record<string, unknown>) => matchesScope(user, row);

  return (
    <>
      <PageHeader title={t("leave.title")} description={t("leave.description")} />
      <Tabs defaultValue="workdays">
        <TabsList>
          <TabsTrigger value="workdays">{t("leave.tabWorkdays")}</TabsTrigger>
          <TabsTrigger value="requests">{t("leave.tabRequests")}</TabsTrigger>
          <TabsTrigger value="balances">{t("leave.tabBalances")}</TabsTrigger>
        </TabsList>
        <TabsContent value="workdays">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{t("leave.workdaysTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable rows={(workdays.data ?? []).filter(inScope)} loading={workdays.loading} pageSize={10} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="requests">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{t("leave.requestsTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {requests.loading ? <p className="text-sm text-muted-foreground">{t("common.loading")}</p> : null}
              {requests.rows.filter(inScope).map((row) => {
                const status = String(row.status) as DocumentStatus;
                return (
                  <div
                    key={String(row.id)}
                    className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-muted/20 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="font-medium">
                        {String(row.code)} · {String(row.employeeName)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {enumLabel(t, "leave", String(row.type))} · {String(row.fromDate)} → {String(row.toDate)} ·{" "}
                        {t("leave.dayCount", { days: String(row.days) })}
                      </p>
                      <p className="text-sm text-muted-foreground">{String(row.note || "—")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={status} />
                      {status === "submitted" ? (
                        <>
                          <Button
                            type="button"
                            size="sm"
                            disabled={requests.mutating}
                            onClick={() => requests.update(String(row.id), { status: "approved" })}
                          >
                            {t("leave.approve")}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={requests.mutating}
                            onClick={() => requests.update(String(row.id), { status: "rejected" })}
                          >
                            {t("leave.reject")}
                          </Button>
                        </>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="balances">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{t("leave.balancesTitle")}</CardTitle>
            </CardHeader>
            <CardContent>
              <DataTable rows={(balances.data ?? []).filter(inScope)} loading={balances.loading} pageSize={10} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  );
}
