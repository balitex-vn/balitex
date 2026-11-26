"use client";

import { CalendarCheck, Shield, Users } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-mark";
import { LoginForm } from "@/components/layout/office-shell";
import { LocaleSwitcher } from "@/components/shared/locale-switcher";
import { useI18n } from "@/lib/i18n/use-i18n";
import { formatDate } from "@/lib/utils";

export default function LoginPage() {
  const { t } = useI18n();
  const highlights = [
    { icon: Users, title: t("login.highlightRecordsTitle"), text: t("login.highlightRecordsText") },
    { icon: CalendarCheck, title: t("login.highlightTimeTitle"), text: t("login.highlightTimeText") },
    { icon: Shield, title: t("login.highlightCareerTitle"), text: t("login.highlightCareerText") },
  ];
  const sampleDate = formatDate("2026-11-25");

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-brand-gradient p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.18), transparent 42%), radial-gradient(circle at 85% 80%, rgba(14,165,233,0.45), transparent 40%)",
          }}
        />
        <div className="relative">
          <div className="flex items-center gap-3">
            <BrandMark className="size-10 drop-shadow-sm" />
            <div>
              <h1 className="text-base font-semibold tracking-tight">{t("brand.product")}</h1>
              <p className="text-sm text-white/75">{t("brand.stack")}</p>
            </div>
          </div>
          <p className="mt-16 max-w-lg text-[2rem] font-semibold leading-snug tracking-tight">{t("brand.lead")}</p>
          <div className="mt-10 space-y-5">
            {highlights.map((item) => (
              <div key={item.title} className="flex items-start gap-3">
                <item.icon className="mt-0.5 size-[18px] shrink-0 text-white/90" strokeWidth={1.75} />
                <div>
                  <p className="text-[15px] font-medium leading-snug">{item.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-white/75">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-12">
          <div className="w-full max-w-sm rounded-2xl border border-white/20 bg-white p-4 text-slate-900 shadow-elevated">
            <div className="mb-3 flex items-center gap-2 text-xs text-slate-500">
              <span className="size-2 rounded-full bg-emerald-400" />
              <span className="size-2 rounded-full bg-amber-400" />
              <span className="size-2 rounded-full bg-sky-400" />
              <span className="ml-1 font-medium text-slate-600">
                {t("nav.dashboard")} · {sampleDate}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#F5F7FC] p-3">
                <p className="text-[11px] text-slate-500">{t("dashboard.headcount")}</p>
                <p className="mt-1 text-[22px] font-semibold tracking-tight">23</p>
              </div>
              <div className="rounded-xl bg-[#EEF2FF] p-3">
                <p className="text-[11px] text-slate-500">{t("dashboard.present")}</p>
                <p className="mt-1 text-[22px] font-semibold tracking-tight text-primary">20</p>
              </div>
            </div>
            <svg viewBox="0 0 280 72" className="mt-3 h-16 w-full overflow-visible" aria-hidden>
              <defs>
                <linearGradient id="login-preview-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#4F46E5" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M8 28 C 40 28, 40 18, 72 18 C 104 18, 104 52, 136 52 C 168 52, 168 22, 200 22 C 232 22, 232 28, 272 30 L 272 64 L 8 64 Z"
                fill="url(#login-preview-fill)"
              />
              <path
                d="M8 28 C 40 28, 40 18, 72 18 C 104 18, 104 52, 136 52 C 168 52, 168 22, 200 22 C 232 22, 232 28, 272 30"
                fill="none"
                stroke="#4F46E5"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <p className="mt-6 text-xs text-white/70">{t("brand.footer")}</p>
        </div>
      </section>

      <div className="relative flex items-center justify-center bg-white p-6 md:p-10 dark:bg-background">
        <div className="absolute right-6 top-6">
          <LocaleSwitcher />
        </div>
        <div className="w-full max-w-[26rem]">
          <div className="mb-8 lg:hidden">
            <BrandMark className="mb-3 size-10" />
            <h1 className="text-xl font-semibold tracking-tight">{t("brand.product")}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{t("login.subtitle")}</p>
          </div>
          <p className="text-[13px] font-semibold text-primary">{t("login.badge")}</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">{t("login.title")}</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{t("login.description")}</p>
          <div className="mt-8">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
