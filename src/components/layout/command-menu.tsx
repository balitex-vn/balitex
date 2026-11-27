"use client";

import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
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
  const navigate = useNavigate();

  const byGroup = useMemo(() => {
    const map = new Map<string, CommandItem[]>();
    for (const item of items) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return [...map.entries()];
  }, [items]);

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("shell.command")}
      description={t("shell.commandHint")}
      showCloseButton={false}
    >
      <Command shouldFilter>
        <CommandInput placeholder={t("shell.search")} />
        <CommandList>
          <CommandEmpty>{t("shell.noResults")}</CommandEmpty>
          {byGroup.map(([group, groupItems]) => (
            <CommandGroup key={group} heading={group}>
              {groupItems.map((item) => {
                const Icon = navIcons[item.href];
                return (
                  <CommandItem
                    key={item.href}
                    value={`${group} ${item.title} ${item.href}`}
                    onSelect={() => {
                      onOpenChange(false);
                      navigate(item.href);
                    }}
                  >
                    {Icon ? <Icon className="size-4 text-muted-foreground" strokeWidth={1.75} /> : null}
                    <span>{item.title}</span>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}