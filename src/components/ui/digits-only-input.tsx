import * as React from "react";
import { Input } from "@/components/ui/input";

export function digitsOnlyString(value: string): string {
  return value.replace(/\D/g, "");
}

export type DigitsOnlyInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "inputMode" | "pattern" | "onChange"
> & {
  onValueChange: (value: string) => void;
};

export const DigitsOnlyInput = React.forwardRef<HTMLInputElement, DigitsOnlyInputProps>(
  ({ onValueChange, ...props }, ref) => (
    <Input
      ref={ref}
      inputMode="numeric"
      pattern="[0-9]*"
      {...props}
      onChange={(e) => onValueChange(digitsOnlyString(e.target.value))}
    />
  ),
);
DigitsOnlyInput.displayName = "DigitsOnlyInput";