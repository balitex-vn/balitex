"use client";

import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useI18n } from "@/lib/i18n/use-i18n";

export default function OrgPage() {
  const { t } = useI18n();

  return (
    <>
      <PageHeader title={t("org.title")} description={t("org.description")} />
      <Card>
        <CardContent className="pt-6">
          <Tabs defaultValue="units">
            <TabsList>
              <TabsTrigger value="units">{t("org.units")}</TabsTrigger>
              <TabsTrigger value="positions">{t("org.positions")}</TabsTrigger>
              <TabsTrigger value="shifts">{t("org.shifts")}</TabsTrigger>
            </TabsList>
            <TabsContent value="units">
              <CrudDataTable apiPath="org-units" entityLabel={t("entity.unit")} />
            </TabsContent>
            <TabsContent value="positions">
              <CrudDataTable apiPath="positions" entityLabel={t("entity.position")} />
            </TabsContent>
            <TabsContent value="shifts">
              <CrudDataTable apiPath="shifts" entityLabel={t("entity.shift")} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </>
  );
}
