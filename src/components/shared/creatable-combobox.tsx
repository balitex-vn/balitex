"use client";

import { useMemo, useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import { dialogFieldControlClass } from "@/components/shared/form-field";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

export function CreatableCombobox({
  id,
  value,
  onValueChange,
  options,
  placeholder,
  invalid,
  className,
}: {
  id: string;
  value: string;
  onValueChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  invalid?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  const query = value.trim();
  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, query]);

  const showCustom =
    query.length > 0 && !options.some((opt) => opt.toLowerCase() === query.toLowerCase());

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <InputGroup className={cn("h-10", className)}>
        <InputGroupInput
          id={id}
          value={value}
          placeholder={placeholder}
          className={dialogFieldControlClass}
          aria-invalid={invalid || undefined}
          autoComplete="off"
          onChange={(e) => onValueChange(e.target.value)}
          onFocus={() => setOpen(true)}
        />
        <InputGroupAddon align="inline-end">
          <PopoverTrigger asChild>
            <InputGroupButton size="icon-xs" aria-label={t("common.select")}>
              <ChevronsUpDown className="size-3.5 opacity-70" aria-hidden />
            </InputGroupButton>
          </PopoverTrigger>
        </InputGroupAddon>
      </InputGroup>
      <PopoverContent
        data-slot="combobox-content"
        align="start"
        className="w-[min(100vw-2.5rem,18rem)] p-0"
      >
        <Command shouldFilter={false}>
          <CommandList>
            {filtered.length === 0 && !showCustom ? (
              <CommandEmpty>{t("common.empty")}</CommandEmpty>
            ) : null}
            <CommandGroup>
              {filtered.map((opt) => (
                <CommandItem
                  key={opt}
                  value={opt}
                  onSelect={() => {
                    onValueChange(opt);
                    setOpen(false);
                  }}
                >
                  {opt}
                </CommandItem>
              ))}
              {showCustom ? (
                <CommandItem
                  value={query}
                  onSelect={() => {
                    onValueChange(query);
                    setOpen(false);
                  }}
                >
                  {t("hr.wizard.diplomaUseCustom", { name: query })}
                </CommandItem>
              ) : null}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}