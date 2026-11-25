"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { navIcons } from "@/lib/auth/nav-meta";
import { useI18n } from "@/lib/i18n/use-i18n";

export type CommandItem = {
  href: string;
  title: string;
  group: string;
};

export function CommandMenu({
  open,
  onOpenChange,
  items,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandItem[];
}) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter(
      (item) => item.title.toLowerCase().includes(needle) || item.group.toLowerCase().includes(needle),
    );
  }, [items, query]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="top-[18%] max-w-lg translate-y-0 gap-0 overflow-hidden p-0">
        <DialogTitle className="sr-only">{t("shell.command")}</DialogTitle>
        <DialogDescription className="sr-only">{t("shell.commandHint")}</DialogDescription>
        <div className="flex items-center gap-2 border-b px-3 pe-10">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("shell.search")}
            className="h-11 border-0 px-0 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">{t("shell.noResults")}</p>
          ) : (
            <ul className="space-y-0.5">
              {results.map((item) => {
                const Icon = navIcons[item.href];
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="flex w-full items-center gap-3 rounded-md px-2 py-2 text-left text-sm hover:bg-accent"
                    >
                      {Icon ? <Icon className="size-4 text-muted-foreground" strokeWidth={1.75} /> : null}
                      <span className="min-w-0 flex-1 truncate font-medium">{item.title}</span>
                      <span className="truncate text-xs text-muted-foreground">{item.group}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
