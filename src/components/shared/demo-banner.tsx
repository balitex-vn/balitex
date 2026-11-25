"use client";

import { useI18n } from "@/lib/i18n/use-i18n";

export function DemoBanner() {
  const { t } = useI18n();

  return (
    <div className="flex items-center justify-center gap-2 border-b border-amber-200/80 bg-amber-50 px-4 py-1.5 text-[12px] font-medium text-amber-900">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      <span>{t("common.demoBadge")}</span>
    </div>
  );
}
