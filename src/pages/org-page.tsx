"use client";

import { useMemo } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Briefcase, Building2, Clock } from "lucide-react";
import { useApiResource } from "@/hooks/use-api-resource";
import { useI18n } from "@/lib/i18n/use-i18n";

export default function OrgPage() {
  const { t } = useI18n();
  const { data: orgUnits } = useApiResource<{ name: string; active?: boolean }[]>("org-units");

  const orgUnitOptions = useMemo(
    () =>
      (orgUnits ?? [])
        .filter((row) => row.active !== false)
        .map((row) => ({ label: row.name, value: row.name })),
    [orgUnits],
  );

  const parentUnitOptions = useMemo(
    () => [{ label: "—", value: "" }, ...orgUnitOptions],
    [orgUnitOptions],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={t("org.title")} />
      <Tabs className="flex min-h-0 flex-1 flex-col gap-2" defaultValue="units">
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
        <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
          <TabsContent keepMounted value="units" className="flex min-h-0 flex-1 flex-col data-[hidden]:hidden">
            <CrudDataTable
              apiPath="org-units"
              entityLabel={t("entity.unit")}
              fieldOverrides={{ parentName: parentUnitOptions }}
            />
          </TabsContent>
          <TabsContent keepMounted value="positions" className="flex min-h-0 flex-1 flex-col data-[hidden]:hidden">
            <CrudDataTable
              apiPath="positions"
              entityLabel={t("entity.position")}
              fieldOverrides={{ department: orgUnitOptions }}
            />
          </TabsContent>
          <TabsContent keepMounted value="shifts" className="flex min-h-0 flex-1 flex-col data-[hidden]:hidden">
            <CrudDataTable apiPath="shifts" entityLabel={t("entity.shift")} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
