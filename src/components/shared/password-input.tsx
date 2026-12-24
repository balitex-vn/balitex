"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useI18n } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

export type PasswordInputProps = Omit<React.ComponentProps<typeof Input>, "type">;

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, id, disabled, readOnly, ...props }, ref) => {
    const { t } = useI18n();
    const [visible, setVisible] = React.useState(false);
    const canToggle = !disabled && !readOnly;

    return (
      <div className="relative min-w-0">
        <Input
          ref={ref}
          id={id}
          type={visible ? "text" : "password"}
          disabled={disabled}
          readOnly={readOnly}
          className={cn(canToggle && "pr-10", className)}
          {...props}
        />
        {canToggle ? (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? t("login.hidePassword") : t("login.showPassword")}
            aria-pressed={visible}
            aria-controls={id}
            className="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45"
          >
            {visible ? (
              <EyeOff className="size-[18px]" strokeWidth={1.75} aria-hidden />
            ) : (
              <Eye className="size-[18px]" strokeWidth={1.75} aria-hidden />
            )}
          </button>
        ) : null}
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";