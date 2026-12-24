import * as React from "react";
import { cn } from "@/lib/utils";
import {
  formatVnMobileDisplay,
  normalizeVnMobileDigits,
} from "@/lib/phone/vn-mobile";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";

function VnFlagIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 30 20"
      className={cn("h-[14px] w-[21px] shrink-0 overflow-hidden rounded-[2px] ring-1 ring-border/40", className)}
      aria-hidden
    >
      <rect width="30" height="20" fill="#da251d" />
      <polygon
        fill="#ffff00"
        points="15,4 16.76,9.18 22.43,9.18 17.83,12.32 19.59,17.5 15,14.36 10.41,17.5 12.17,12.32 7.57,9.18 13.24,9.18"
      />
    </svg>
  );
}

export type VnPhoneInputProps = Omit<
  React.ComponentProps<typeof InputGroupInput>,
  "type" | "inputMode" | "value" | "onChange"
> & {
  value: string;
  onValueChange: (digits: string) => void;
};

export const VnPhoneInput = React.forwardRef<HTMLInputElement, VnPhoneInputProps>(
  ({ value, onValueChange, className, placeholder, ...props }, ref) => (
    <InputGroup>
      <InputGroupAddon align="inline-start" className="pl-2.5 pr-0">
        <InputGroupText className="gap-1.5 font-normal">
          <VnFlagIcon />
          <span className="text-foreground/85 tabular-nums">+84</span>
        </InputGroupText>
      </InputGroupAddon>
      <InputGroupInput
        ref={ref}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder={placeholder}
        className={cn(
          "pl-1.5 text-sm leading-snug tabular-nums placeholder:text-sm placeholder:leading-snug placeholder:tabular-nums placeholder:text-muted-foreground",
          className,
        )}
        value={formatVnMobileDisplay(value)}
        {...props}
        onChange={(e) => onValueChange(normalizeVnMobileDigits(e.target.value))}
      />
    </InputGroup>
  ),
);
VnPhoneInput.displayName = "VnPhoneInput";