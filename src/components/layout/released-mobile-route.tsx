"use client";

import { useLocation } from "react-router-dom";
import { ModuleSoonPlaceholder } from "@/components/layout/module-soon-placeholder";
import { isReleasedMobilePath, mobileNav } from "@/lib/auth/navigation";

export function ReleasedMobileRoute({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  if (isReleasedMobilePath(pathname)) return <>{children}</>;
  const item = mobileNav.find((entry) => pathname === entry.href || pathname.startsWith(`${entry.href}/`));
  return <ModuleSoonPlaceholder titleKey={item?.titleKey ?? "nav.mobileClock"} />;
}