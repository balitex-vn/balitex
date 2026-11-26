"use client";

import { CalendarCheck, Shield, Users } from "lucide-react";
import { LoginForm } from "@/components/layout/office-shell";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { useI18n } from "@/lib/i18n/use-i18n";

export default function LoginPage() {
  const { t } = useI18n();
  const highlights = [
    { icon: Users, title: t("login.highlightRecordsTitle"), text: t("login.highlightRecordsText") },
    { icon: CalendarCheck, title: t("login.highlightTimeTitle"), text: t("login.highlightTimeText") },
    { icon: Shield, title: t("login.highlightCareerTitle"), text: t("login.highlightCareerText") },
  ];

  return (
    <div className="grid min-h-screen bg-muted/30 lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden border-r border-border/70 bg-card p-12 text-foreground lg:flex xl:p-16">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full bg-primary/8 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-16 left-8 size-56 rounded-full bg-primary/5 blur-3xl"
        />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-soft">
              B
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight">{t("brand.product")}</h1>
              <p className="text-sm text-muted-foreground">{t("brand.stack")}</p>
            </div>
          </div>
          <p className="mt-16 max-w-md text-[1.75rem] font-semibold leading-snug tracking-tight">{t("brand.lead")}</p>
          <div className="mt-10 space-y-6">
            {highlights.map((item) => (
              <div key={item.title} className="flex gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background text-primary">
                  <item.icon className="size-4" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-muted-foreground">{t("brand.footer")}</p>
      </div>

      <div className="relative flex items-center justify-center p-6 md:p-10">
        <div className="absolute right-6 top-6">
          <LocaleSwitcher />
        </div>
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="mb-3 flex size-10 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
              B
            </div>
            <h1 className="text-xl font-semibold tracking-tight">{t("brand.product")}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t("login.subtitle")}</p>
          </div>
          <div className="rounded-xl border border-border/70 bg-card p-6 shadow-elevated md:p-8">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{t("login.badge")}</p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight">{t("login.title")}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t("login.description")}</p>
            <div className="mt-6">
              <LoginForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}