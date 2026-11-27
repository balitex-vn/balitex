"use client";

import { useCallback, useMemo, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { CrudDataTable } from "@/components/shared/crud-data-table";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useApiResource } from "@/hooks/use-api-resource";
import { useScopedRowFilter } from "@/hooks/use-scoped-row-filter";
import { orgUnitSelectOptions } from "@/lib/org/tree";
import type { OrgUnit } from "@/lib/org/types";

export default function HrPage() {
  const { t } = useI18n();
  const [formOrgUnitId, setFormOrgUnitId] = useState("");
  const rowFilter = useScopedRowFilter();

  const { data: orgUnits } = useApiResource<OrgUnit[]>("org-units");
  const { data: positions } = useApiResource<{ name: string; active?: boolean; orgUnitId?: string }[]>("positions");

  const orgUnitOptions = useMemo(
    () => orgUnitSelectOptions(orgUnits ?? []).map((o) => ({ label: o.label, value: o.value })),
    [orgUnits],
  );

  const employeeFieldOverrides = useMemo(() => {
    const unitId = formOrgUnitId;
    const positionOptions = (positions ?? [])
      .filter((p) => p.active !== false)
      .filter((p) => !unitId || p.orgUnitId === unitId)
      .map((p) => ({ label: p.name, value: p.name }));
    return {
      orgUnitId: orgUnitOptions,
      position: positionOptions.length ? positionOptions : [{ label: "—", value: "" }],
    };
  }, [formOrgUnitId, orgUnitOptions, positions]);

  const onFormValuesChange = useCallback((values: Record<string, string | boolean>) => {
    const next = String(values.orgUnitId ?? "");
    setFormOrgUnitId((prev) => (prev === next ? prev : next));
  }, []);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={t("hr.title")} />
      <CrudDataTable
        apiPath="employees"
        entityLabel={t("entity.employee")}
        rowFilter={rowFilter}
        fieldOverrides={employeeFieldOverrides}
        onFormValuesChange={onFormValuesChange}
      />
    </div>
  );
}