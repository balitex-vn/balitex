"use client";

import { Sparkles } from "lucide-react";

export function DemoBanner() {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex max-w-[280px] items-center gap-2 rounded-full border border-border/80 bg-card/95 px-4 py-2.5 text-xs text-muted-foreground shadow-elevated backdrop-blur-md">
      <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary" />
      <span>Bản demo — dữ liệu mẫu, chưa kết nối ERP thật</span>
    </div>
  );
}