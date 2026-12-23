import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { OfficeShell } from "@/components/layout/office-shell";
import { ReleasedMobileRoute } from "@/components/layout/released-mobile-route";
import { ReleasedOfficeRoute } from "@/components/layout/released-office-route";
import { MobileShell } from "@/components/layout/mobile-shell";
import AttendancePage from "@/pages/attendance-page";
import CareerPage from "@/pages/career-page";
import DashboardPage from "@/pages/dashboard-page";
import HrPage from "@/pages/hr-page";
import HrEmployeeDetailPage from "@/pages/hr-employee-detail-page";
import HrEmployeeFormPage from "@/pages/hr-employee-form-page";
import LeavePage from "@/pages/leave-page";
import LoginPage from "@/pages/login-page";
import MobileClockPage from "@/pages/mobile-clock-page";
import MobileLeavePage from "@/pages/mobile-leave-page";
import CatalogPage from "@/pages/catalog-page";
import PerformancePage from "@/pages/performance-page";
import UsersPage from "@/pages/users-page";

function OfficeLayout() {
  return (
    <OfficeShell>
      <ReleasedOfficeRoute>
        <Outlet />
      </ReleasedOfficeRoute>
    </OfficeShell>
  );
}

function MobileLayout() {
  return (
    <MobileShell>
      <ReleasedMobileRoute>
        <Outlet />
      </ReleasedMobileRoute>
    </MobileShell>
  );
}

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<OfficeLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/hr" element={<HrPage />} />
        <Route path="/hr/new" element={<HrEmployeeFormPage />} />
        <Route path="/hr/:id/edit" element={<HrEmployeeFormPage />} />
        <Route path="/hr/:id" element={<HrEmployeeDetailPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/catalog" element={<CatalogPage />} />
        <Route path="/org" element={<Navigate to="/catalog" replace />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/leave" element={<LeavePage />} />
        <Route path="/career" element={<CareerPage />} />
        <Route path="/performance" element={<PerformancePage />} />
      </Route>
      <Route element={<MobileLayout />}>
        <Route path="/mobile/clock" element={<MobileClockPage />} />
        <Route path="/mobile/leave" element={<MobileLeavePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}