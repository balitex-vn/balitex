"use client";

import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

/** Legacy URLs — open the employee form dialog on the list page. */
export default function HrEmployeeFormPage() {
  const navigate = useNavigate();
  const params = useParams();
  const employeeId = params.id ?? "";

  useEffect(() => {
    if (employeeId) {
      navigate("/hr", { replace: true, state: { employeeForm: { mode: "edit", id: employeeId } } });
    } else {
      navigate("/hr", { replace: true, state: { employeeForm: { mode: "create" } } });
    }
  }, [employeeId, navigate]);

  return null;
}