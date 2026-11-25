"use client";

import { toast } from "sonner";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useApiResource } from "@/hooks/use-api-resource";
import { can } from "@/lib/auth/permissions";
import { matchesScope } from "@/lib/auth/scope";
import { enumLabel } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";

type Review = {
  id: string;
  employeeName: string;
  department: string;
  orgUnitId: string;
  cycle: string;
  attendanceScore: number;
  outputScore: number;
  behaviorScore: number;
  total: number;
  rank: number;
  recommendation: "bonus" | "promote" | "maintain";
};

export default function PerformancePage() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const { data, loading } = useApiResource<Review[]>("reviews");
  const rows = (data ?? []).filter((row) => matchesScope(user, row));
  const departments = [...new Set(rows.map((row) => row.department))];

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <PageHeader
        title={t("performance.title")}
        description={t("performance.description")}
        actions={
          user && can(user.role, "performance.manage") ? (
            <Button type="button" onClick={() => toast.success(t("performance.confirmed"))}>
              {t("performance.confirm")}
            </Button>
          ) : null
        }
      />
      {loading ? <p className="text-sm text-muted-foreground">{t("common.loading")}</p> : null}
      <div className="space-y-4">
        {departments.map((department) => (
          <Card key={department}>
            <CardHeader>
              <CardTitle className="text-base font-semibold">{department}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {rows
                .filter((row) => row.department === department)
                .sort((a, b) => a.rank - b.rank)
                .map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-muted/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-card text-sm font-semibold shadow-sm">
                        {row.rank}
                      </span>
                      <div>
                        <p className="font-medium">{row.employeeName}</p>
                        <p className="text-sm text-muted-foreground">
                          {t("performance.scores", {
                            cycle: enumLabel(t, "cycle", row.cycle),
                            attendance: row.attendanceScore,
                            output: row.outputScore,
                            behavior: row.behaviorScore,
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:pl-11">
                      <p className="text-2xl font-semibold tabular-nums">{row.total}</p>
                      <Badge
                        variant={
                          row.recommendation === "maintain"
                            ? "secondary"
                            : row.recommendation === "promote"
                              ? "success"
                              : "warning"
                        }
                      >
                        {enumLabel(t, "recommendation", row.recommendation)}
                      </Badge>
                    </div>
                  </div>
                ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
