"use client";

import * as React from "react";
import { digitsOnlyString } from "@/components/ui/digits-only-input";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn, formatNumber } from "@/lib/utils";

export type MoneyInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "type" | "inputMode" | "value" | "onChange"
> & {
  value: number;
  onValueChange: (value: number) => void;
};

export const MoneyInput = React.forwardRef<HTMLInputElement, MoneyInputProps>(
  ({ value, onValueChange, className, ...props }, ref) => {
    const { locale } = useI18n();
    const display = value > 0 ? formatNumber(value, locale) : "";

    return (
      <Input
        ref={ref}
        inputMode="numeric"
        className={cn("tabular-nums", className)}
        {...props}
        value={display}
        onChange={(e) => {
          const digits = digitsOnlyString(e.target.value);
          onValueChange(digits === "" ? 0 : Number(digits));
        }}
      />
    );
  },
);
MoneyInput.displayName = "MoneyInput";