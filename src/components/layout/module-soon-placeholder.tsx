"use client";

import { Badge } from "@/components/ui/badge";
import type { MessageKey } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/use-i18n";

export function ModuleSoonPlaceholder({ titleKey }: { titleKey: MessageKey }) {
  const { t } = useI18n();
  const title = t(titleKey);
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      <Badge variant="secondary" className="text-xs font-medium">
        {t("shell.soon")}
      </Badge>
      <h1 className="text-lg font-semibold tracking-tight text-foreground">{title}</h1>
      <p className="max-w-sm text-sm text-muted-foreground">{t("shell.blockSoon", { block: title })}</p>
    </div>
  );
}