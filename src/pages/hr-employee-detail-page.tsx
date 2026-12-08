"use client";

import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

/** Legacy URLs — open the employee detail dialog on the list page. */
export default function HrEmployeeDetailPage() {
  const navigate = useNavigate();
  const params = useParams();
  const employeeId = params.id ?? "";

  useEffect(() => {
    if (employeeId) {
      navigate("/hr", { replace: true, state: { employeeDetail: { id: employeeId } } });
    } else {
      navigate("/hr", { replace: true });
    }
  }, [employeeId, navigate]);

  return null;
}