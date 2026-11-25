"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LogOut } from "lucide-react";
import { DemoBanner } from "@/components/shared/demo-banner";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { filterNav, mobileNav } from "@/lib/auth/navigation";
import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/auth-store";

export function MobileShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const authReady = useAuthStore((s) => s.hasHydrated);
  const setUser = useAuthStore((s) => s.setUser);
  const { t } = useI18n();

  useEffect(() => {
    if (!authReady) return;
    if (!user) router.replace("/login");
  }, [authReady, user, router]);

  if (!authReady || !user) return <div className="hidden">{children}</div>;

  const nav = filterNav(mobileNav, user.role);
  const initials = user.name
    .split(" ")
    .slice(-2)
    .map((part) => part[0])
    .join("");

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-background">
      <DemoBanner />
      <header className="border-b border-border/80 bg-card px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground">
              B
            </div>
            <div>
              <h1 className="text-sm font-semibold">{t("brand.product")}</h1>
              <p className="text-xs text-muted-foreground">{t(`role.${user.role}` as MessageKey)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LocaleSwitcher />
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => {
                setUser(null);
                router.push("/login");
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
              href={item.href}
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
    </div>
  );
}
