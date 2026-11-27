"use client";

import { locales, type Locale } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

const localeName: Record<Locale, string> = {
  vi: "VI",
  en: "EN",
};

export function LocaleSwitcher({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t("common.language")}
      className={cn(
        "inline-flex overflow-hidden rounded-xl text-[12px] font-semibold",
        tone === "dark" ? "border border-white/20 bg-white/10 text-white/70" : "border border-border bg-white text-muted-foreground",
      )}
    >
      {locales.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => setLocale(code)}
            className={cn(
              "cursor-pointer px-2.5 py-1.5 transition",
              active && tone === "dark" && "bg-white text-slate-900",
              active && tone === "light" && "bg-primary text-primary-foreground",
              !active && "hover:text-foreground",
            )}
          >
            {localeName[code]}
          </button>
        );
      })}
    </div>
  );
}
