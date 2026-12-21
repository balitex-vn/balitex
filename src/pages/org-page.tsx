"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Briefcase, Building2, Clock } from "lucide-react";
import { useApiResource } from "@/hooks/use-api-resource";
import type { JobGrade } from "@/lib/hr/types";
import { jobGradeSelectOptions } from "@/lib/catalog/job-grade-options";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

type OrgTab = "units" | "positions" | "shifts";

export default function OrgPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState<OrgTab>("units");
  const { data: orgUnits } = useApiResource<{ name: string; status?: string }[]>("org-units");
  const { data: jobGrades } = useApiResource<JobGrade[]>("job-grades");

  const orgUnitOptions = useMemo(
    () =>
      (orgUnits ?? [])
        .filter((row) => row.status !== "inactive")
        .map((row) => ({ label: row.name, value: row.name })),
    [orgUnits],
  );

  const parentUnitOptions = useMemo(
    () => [{ label: t("common.none"), value: "" }, ...orgUnitOptions],
    [orgUnitOptions, t],
  );

  const jobGradeOptions = useMemo(
    () => jobGradeSelectOptions(jobGrades ?? [], t),
    [jobGrades, t],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={t("org.title")} />
      <Tabs className="flex min-h-0 flex-1 flex-col gap-2" value={tab} onValueChange={(value) => setTab(value as OrgTab)}>
        <TabsList variant="segmented" className="grid w-full max-w-xl shrink-0 grid-cols-3">
          <TabsIndicator />
          <TabsTrigger value="units" className="[&_svg]:opacity-65 data-active:[&_svg]:opacity-100">
            <Building2 />
            <span className="truncate">{t("org.units")}</span>
          </TabsTrigger>
          <TabsTrigger value="positions" className="[&_svg]:opacity-65 data-active:[&_svg]:opacity-100">
            <Briefcase />
            <span className="truncate">{t("org.positions")}</span>
          </TabsTrigger>
          <TabsTrigger value="shifts" className="[&_svg]:opacity-65 data-active:[&_svg]:opacity-100">
            <Clock />
            <span className="truncate">{t("org.shifts")}</span>
          </TabsTrigger>
        </TabsList>
        <div className="grid min-h-0 min-w-0 flex-1 grid-cols-1 grid-rows-1">
          <TabsContent
            keepMounted
            animated={false}
            value="units"
            className={cn(
              "col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col data-[hidden]:hidden",
              tab !== "units" && "hidden",
            )}
          >
            <CrudDataTable
              apiPath="org-units"
              entityLabel={t("entity.unit")}
              fieldOverrides={{ parentName: parentUnitOptions }}
            />
          </TabsContent>
          <TabsContent
            keepMounted
            animated={false}
            value="positions"
            className={cn(
              "col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col data-[hidden]:hidden",
              tab !== "positions" && "hidden",
            )}
          >
            <CrudDataTable
              apiPath="positions"
              entityLabel={t("entity.position")}
              fieldOverrides={{ department: orgUnitOptions, jobGradeId: jobGradeOptions }}
            />
          </TabsContent>
          <TabsContent
            keepMounted
            animated={false}
            value="shifts"
            className={cn(
              "col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col data-[hidden]:hidden",
              tab !== "shifts" && "hidden",
            )}
          >
            <CrudDataTable apiPath="shifts" entityLabel={t("entity.shift")} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
