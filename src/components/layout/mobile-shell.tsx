"use client";

import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { KeyRound, LogOut } from "lucide-react";
import { ChangePasswordDialog } from "@/components/auth/change-password-dialog";
import { BrandMark } from "@/components/brand/brand-mark";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { filterNav, mobileNav } from "@/lib/auth/navigation";
import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { avatarStyle, getInitials } from "@/lib/ui/avatar-style";
import { cn } from "@/lib/utils";
import { logoutSession } from "@/lib/auth/session";
import { useAuthStore } from "@/stores/auth-store";

export function MobileShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const authReady = useAuthStore((s) => s.authReady);
  const setUser = useAuthStore((s) => s.setUser);
  const { t } = useI18n();
  const [passwordOpen, setPasswordOpen] = useState(false);

  useEffect(() => {
    if (!authReady) return;
    if (!user) navigate("/login", { replace: true });
  }, [authReady, user, navigate]);

  if (!authReady || !user) return <div className="hidden">{children}</div>;

  const nav = filterNav(mobileNav, user.role);
  const initials = getInitials(user.name);
  const colors = avatarStyle(user.name);

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-background">
      <header className="border-b border-border/80 bg-card px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <BrandMark className="size-9" />
            <div>
              <h1 className="text-sm font-semibold">{t("brand.product")}</h1>
              <p className="text-xs text-muted-foreground">{t(`role.${user.role}` as MessageKey)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-[11px] font-semibold" style={{ background: colors.bg, color: colors.fg }}>
                {initials}
              </AvatarFallback>
            </Avatar>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setPasswordOpen(true)}
              aria-label={t("users.changePassword.action")}
              title={t("users.changePassword.action")}
            >
              <KeyRound className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                void logoutSession().finally(() => {
                  setUser(null);
                  navigate("/login");
                });
              }}
              aria-label={t("common.signOut")}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">{t("common.greeting", { name: user.name })}</p>
      </header>
      <main className="flex-1 px-4 py-5">{children}</main>
      <nav
        className="sticky bottom-0 grid border-t border-border/80 bg-card/95 backdrop-blur-xl"
        style={{ gridTemplateColumns: `repeat(${Math.max(nav.length, 1)}, 1fr)` }}
      >
        {nav.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "relative py-3.5 text-center text-sm font-medium transition",
                active ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {active ? <span className="absolute inset-x-8 top-0 h-0.5 rounded-full bg-primary" /> : null}
              {t(item.titleKey)}
            </Link>
          );
        })}
      </nav>
      <ChangePasswordDialog open={passwordOpen} onOpenChange={setPasswordOpen} />
    </div>
  );
}
