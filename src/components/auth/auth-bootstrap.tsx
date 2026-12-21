"use client";

import { useEffect } from "react";
import { fetchMe } from "@/services/api";
import { clearTokens, getTokens } from "@/lib/auth/tokens";
import { useAuthStore } from "@/stores/auth-store";
import { useI18n } from "@/lib/i18n/use-i18n";

export function AuthBootstrap({ children }: { children: React.ReactNode }) {
  const authReady = useAuthStore((s) => s.authReady);
  const setUser = useAuthStore((s) => s.setUser);
  const setAuthReady = useAuthStore((s) => s.setAuthReady);
  const { t } = useI18n();

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      const tokens = getTokens();
      if (!tokens?.accessToken) {
        if (!cancelled) {
          setUser(null);
          setAuthReady(true);
        }
        return;
      }
      try {
        const me = await fetchMe();
        if (!cancelled) setUser(me);
      } catch {
        clearTokens();
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [setAuthReady, setUser]);

  if (!authReady) {
    return (
      <div className="flex min-h-svh items-center justify-center bg-background">
        <p className="text-sm text-muted-foreground">{t("common.loading")}</p>
      </div>
    );
  }

  return children;
}