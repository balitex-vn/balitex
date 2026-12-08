"use client";

import { useMemo } from "react";
import { Navigate, useParams } from "react-router-dom";
import { PageHeader } from "@/components/shared/page-header";
import { EmployeeCreateWizard } from "@/components/hr/employee-create-wizard";
import { useApiResource } from "@/hooks/use-api-resource";
import { can } from "@/lib/auth/permissions";
import type { Employee, JobGrade } from "@/lib/hr/types";
import type { Position } from "@/lib/mock/seed";
import type { OrgUnit } from "@/lib/org/types";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";

export default function HrEmployeeFormPage() {
  const { t } = useI18n();
  const params = useParams();
  const employeeId = params.id ?? "";
  const isEdit = Boolean(employeeId);
  const user = useAuthStore((s) => s.user);
  const { data: orgUnits, loading: loadingOrg } = useApiResource<OrgUnit[]>("org-units");
  const { data: positions, loading: loadingPositions } = useApiResource<Position[]>("positions");
  const { data: jobGrades, loading: loadingGrades } = useApiResource<JobGrade[]>("job-grades");
  const { data: employees, loading: loadingEmployees } = useApiResource<Employee[]>("employees");

  const editingEmployee = useMemo(
    () => (isEdit ? (employees ?? []).find((row) => row.id === employeeId) : null),
    [employeeId, employees, isEdit],
  );

  const catalogsLoading = loadingOrg || loadingPositions || loadingGrades || loadingEmployees;

  if (user && !can(user.role, "employees.manage")) {
    return <Navigate to="/hr" replace />;
  }

  if (isEdit && !catalogsLoading && !editingEmployee) {
    return <Navigate to="/hr" replace />;
  }

  const title = isEdit ? t("hr.wizard.editTitle") : t("hr.wizard.title");
  const description = isEdit ? t("hr.wizard.editDescription") : t("hr.wizard.description");

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <PageHeader title={title} description={description} showTitle />
      {!catalogsLoading && (!isEdit || editingEmployee) ? (
        <EmployeeCreateWizard
          mode={isEdit ? "edit" : "create"}
          editingEmployee={editingEmployee}
          orgUnits={orgUnits ?? []}
          positions={positions ?? []}
          jobGrades={jobGrades ?? []}
          employees={employees ?? []}
        />
      ) : null}
    </div>
  );
}