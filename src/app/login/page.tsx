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
    <div className="flex min-h-screen bg-background">
      <div className="relative hidden w-[46%] flex-col justify-between bg-sidebar text-sidebar-foreground lg:flex">
        <div className="p-12 xl:p-16">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-base font-semibold text-sidebar">
              B
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-white">{t("brand.product")}</h1>
              <p className="text-sm text-sidebar-muted">{t("brand.hr")}</p>
            </div>
          </div>
          <p className="mt-14 max-w-md text-[1.65rem] font-semibold leading-snug tracking-tight text-white">
            {t("brand.lead")}
          </p>
          <div className="mt-12 space-y-8">
            {highlights.map((item) => (
              <div key={item.title} className="flex gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                  <item.icon className="h-[18px] w-[18px] text-white" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="font-medium text-white">{item.title}</p>
                  <p className="mt-1 text-sm leading-6 text-sidebar-muted">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="p-12 text-xs text-sidebar-muted xl:p-16">{t("brand.footer")}</p>
      </div>

      <div className="relative flex flex-1 items-center justify-center p-6 md:p-10">
        <div className="absolute right-6 top-6">
          <LocaleSwitcher />
        </div>
        <div className="w-full max-w-2xl">
          <div className="mb-8 lg:hidden">
            <h1 className="text-2xl font-semibold tracking-tight">{t("brand.product")}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t("login.subtitle")}</p>
          </div>
          <div className="surface-card p-6 md:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {t("login.badge")}
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">{t("login.title")}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{t("login.description")}</p>
            <div className="mt-6">
              <LoginForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
