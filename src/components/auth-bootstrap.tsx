"use client";

import { useEffect, useState } from "react";
import { fetchCurrentUser } from "@/lib/auth/login";
import { isRealApiAuth } from "@/lib/auth/real-api";
import { getAccessToken } from "@/lib/auth/tokens";
import { useI18n } from "@/lib/i18n/use-i18n";
import { useAuthStore } from "@/stores/auth-store";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [booting, setBooting] = useState(() => isRealApiAuth());

  useEffect(() => {
    if (!isRealApiAuth() || !hasHydrated) {
      setBooting(false);
      return;
    }
    if (user) {
      setBooting(false);
      return;
    }
    const token = getAccessToken();
    if (!token) {
      setBooting(false);
      return;
    }
    let cancelled = false;
    void fetchCurrentUser().then((account) => {
      if (cancelled) return;
      if (account) setUser(account);
      setBooting(false);
    });
    return () => {
      cancelled = true;
    };
  }, [hasHydrated, user, setUser]);

  if (booting) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
        {t("login.submitting")}
      </div>
    );
  }

  return children;
}