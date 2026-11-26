"use client";

import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/lib/i18n/use-i18n";

export default function OrgPage() {
  const { t } = useI18n();

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={t("org.title")} />
      <Tabs className="flex min-h-0 flex-1 flex-col gap-2" defaultValue="units">
        <TabsList className="w-fit shrink-0">
          <TabsTrigger value="units">{t("org.units")}</TabsTrigger>
          <TabsTrigger value="positions">{t("org.positions")}</TabsTrigger>
          <TabsTrigger value="shifts">{t("org.shifts")}</TabsTrigger>
        </TabsList>
        <TabsContent value="units" className="flex min-h-0 flex-1 flex-col">
          <CrudDataTable apiPath="org-units" entityLabel={t("entity.unit")} />
        </TabsContent>
        <TabsContent value="positions" className="flex min-h-0 flex-1 flex-col">
          <CrudDataTable apiPath="positions" entityLabel={t("entity.position")} />
        </TabsContent>
        <TabsContent value="shifts" className="flex min-h-0 flex-1 flex-col">
          <CrudDataTable apiPath="shifts" entityLabel={t("entity.shift")} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
