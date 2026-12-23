"use client";

import { useLocation } from "react-router-dom";
import { ModuleSoonPlaceholder } from "@/components/layout/module-soon-placeholder";
import { isReleasedOfficePath, navItemForPath } from "@/lib/auth/navigation";

/** Renders children only for released office modules; unreleased URLs show a static placeholder (no API hooks). */
export function ReleasedOfficeRoute({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  if (isReleasedOfficePath(pathname)) return <>{children}</>;
  const item = navItemForPath(pathname);
  return <ModuleSoonPlaceholder titleKey={item?.titleKey ?? "nav.inbox"} />;
}