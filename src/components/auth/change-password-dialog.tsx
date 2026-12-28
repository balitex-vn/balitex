"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, Copy, Eye, EyeOff, KeyRound, Loader2, ShieldAlert, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { AppDialog, DialogFormBody } from "@/components/shared/app-dialog";
import { DialogFormShell } from "@/components/shared/dialog-form-shell";
import { dialogFieldControlClass, FormFieldShell } from "@/components/shared/form-field";
import { PasswordInput } from "@/components/shared/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getInitials } from "@/lib/ui/avatar-style";
import { cn } from "@/lib/utils";
import { clearTokens } from "@/lib/auth/tokens";
import { translateApiError } from "@/lib/i18n/api-errors";
import { useI18n } from "@/lib/i18n/use-i18n";
import { ApiClientError, changeMyPassword, resetUserPassword } from "@/services/api";
import { useAuthStore } from "@/stores/auth-store";

export type PasswordTarget = { id: string; username: string; name: string };

type Field = "currentPassword" | "newPassword" | "confirmPassword";

const LABEL_CLASS = "mb-0.5 block text-sm font-medium text-foreground";
const FOOTER_CLASS =
  "sticky bottom-0 flex shrink-0 items-center justify-end gap-2 rounded-b-2xl border-t border-border bg-muted/50 px-6 py-3";
const SECONDARY_BUTTON_CLASS =
  "rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-semibold text-foreground shadow-sm transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60";
const PRIMARY_BUTTON_CLASS =
  "inline-flex items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:bg-primary/40 disabled:shadow-none";
const FIELD_ICON_BUTTON_CLASS =
  "inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

function inputClassName(hasError: boolean) {
  return cn(
    "block w-full rounded-lg border bg-card px-3 py-2 text-sm text-foreground shadow-sm",
    "transition-shadow focus:outline-none focus:ring-2",
    "disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground",
    hasError
      ? "border-destructive focus:border-destructive focus:ring-destructive/30"
      : "border-border focus:border-primary focus:ring-primary/30",
  );
}

function FieldMessage({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  if (error) {
    return (
      <p id={id} className="mt-1 text-xs text-destructive" role="alert">
        {error}
      </p>
    );
  }
  return (
    <p id={id} className="mt-1 min-h-[1rem] text-xs text-muted-foreground">
      {hint}
    </p>
  );
}

function generatePassword() {
  const groups = [
    "abcdefghijkmnopqrstuvwxyz",
    "ABCDEFGHJKLMNPQRSTUVWXYZ",
    "23456789",
    "!@#$%^&*-_=+?",
  ];
  const pick = (charset: string) => {
    const limit = Math.floor(0x100000000 / charset.length) * charset.length;
    const buffer = new Uint32Array(1);
    do {
      crypto.getRandomValues(buffer);
    } while (buffer[0] >= limit);
    return buffer[0] % charset.length;
  };
  const all = groups.join("");
  const chars = groups.map((group) => group[pick(group)]);
  while (chars.length < 16) chars.push(all[pick(all)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = pick("0123456789abcdef".slice(0, i + 1));
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

export function ChangePasswordDialog({
  open,
  onOpenChange,
  target,
  mode = "self",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Omit to change the current user's password. */
  target?: PasswordTarget | null;
  mode?: "self" | "reset";
}) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const id = useId();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const codeInputRef = useRef<HTMLInputElement>(null);
  const firstPasswordRef = useRef<HTMLInputElement>(null);
  const [visibleFields, setVisibleFields] = useState<Partial<Record<Field, boolean>>>({});
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [revealedPassword, setRevealedPassword] = useState<string | null>(null);
  const [hasCopied, setHasCopied] = useState(false);
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [verified, setVerified] = useState(false);
  const [confirmCode, setConfirmCode] = useState("");
  const [codeError, setCodeError] = useState<string>();

  const [session, setSession] = useState({ open, target: target ?? null });
  if (session.open !== open || (open && session.target !== (target ?? null))) {
    setSession({ open, target: open ? (target ?? null) : session.target });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setErrors({});
    setVerified(false);
    setConfirmCode("");
    setCodeError(undefined);
    setVisibleFields({});
    setGeneratedPassword(null);
    setRevealedPassword(null);
    setHasCopied(false);
    setHasAttemptedSubmit(false);
  }

  const activeTarget = open ? (target ?? null) : session.target;
  const isSelf = !activeTarget || activeTarget.id === user?.id;
  const account = activeTarget ?? user;
  const accountLabel = account
    ? `${account.username}${account.name ? ` (${account.name})` : ""}`
    : "";

  const isResetFlow = mode === "reset";
  const needsCode = isResetFlow && !verified;

  useEffect(() => {
    if (!open || !isResetFlow || revealedPassword !== null) return;
    if (needsCode) codeInputRef.current?.focus();
    else firstPasswordRef.current?.focus();
  }, [open, isResetFlow, needsCode, revealedPassword]);

  function close() {
    if (savingRef.current) return;
    onOpenChange(false);
  }

  function validate(current: string, nextPassword: string, confirm: string) {
    const next: Partial<Record<Field, string>> = {};
    if (!isResetFlow && current.length === 0) {
      next.currentPassword = t("form.required");
    }
    if (nextPassword.length === 0) {
      next.newPassword = t("form.required");
    } else if (nextPassword.length < 8) {
      next.newPassword = t("form.passwordMinLength");
    }
    if (confirm.length === 0) {
      next.confirmPassword = t("form.required");
    } else if (confirm !== nextPassword) {
      next.confirmPassword = t("form.passwordConfirmMismatch");
    }
    return next;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (savingRef.current) return;

    if (isResetFlow && (user?.role !== "admin" || !activeTarget)) {
      toast.error(t("users.changePassword.failed"));
      return;
    }
    if (needsCode) {
      if (confirmCode.length !== 4) return;
      if (confirmCode !== "0000") {
        setConfirmCode("");
        setCodeError(t("users.changePassword.codeInvalid"));
        codeInputRef.current?.focus();
        return;
      }
      setVerified(true);
      setConfirmCode("");
      setCodeError(undefined);
      return;
    }

    const next = validate(currentPassword, newPassword, confirmPassword);
    setHasAttemptedSubmit(true);
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    savingRef.current = true;
    setSaving(true);
    try {
      if (!isResetFlow) {
        await changeMyPassword({ currentPassword, newPassword });
      } else if (activeTarget) {
        await resetUserPassword(activeTarget.id, { newPassword });
      }
    } catch (err) {
      savingRef.current = false;
      setSaving(false);
      const message =
        err instanceof Error && err.message
          ? translateApiError(err.message)
          : t("users.changePassword.failed");
      if (err instanceof ApiClientError && err.status === 400) {
        const fieldErrors: Partial<Record<Field, string>> = {};
        for (const detail of err.details ?? []) {
          if (detail.field === "currentPassword" && !isResetFlow) {
            fieldErrors.currentPassword = message;
          } else if (detail.field === "newPassword") {
            fieldErrors.newPassword = message;
          }
        }
        if (Object.keys(fieldErrors).length > 0) {
          setErrors(fieldErrors);
          return;
        }
      }
      toast.error(message);
      return;
    }

    savingRef.current = false;
    setSaving(false);
    if (!isSelf && generatedPassword !== null && generatedPassword === newPassword) {
      setRevealedPassword(generatedPassword);
      setNewPassword("");
      setConfirmPassword("");
      setHasCopied(false);
      return;
    }
    onOpenChange(false);
    if (isSelf) {
      toast.success(
        t(isResetFlow ? "users.changePassword.resetRelogin" : "users.changePassword.successRelogin"),
      );
      try {
        clearTokens();
      } finally {
        setUser(null);
        navigate("/login", { replace: true });
      }
    } else {
      toast.success(t("users.changePassword.success"));
    }
  }

  const fields: {
    key: Field;
    value: string;
    setValue: (value: string) => void;
  }[] = [
    ...(!isResetFlow
      ? [{ key: "currentPassword" as const, value: currentPassword, setValue: setCurrentPassword }]
      : []),
    { key: "newPassword", value: newPassword, setValue: setNewPassword },
    { key: "confirmPassword", value: confirmPassword, setValue: setConfirmPassword },
  ];

  function updateResetField(key: Field, value: string) {
    const values = { currentPassword, newPassword, confirmPassword, [key]: value };
    setCurrentPassword(values.currentPassword);
    setNewPassword(values.newPassword);
    setConfirmPassword(values.confirmPassword);
    if (key === "newPassword" && generatedPassword !== null && value !== generatedPassword) {
      setGeneratedPassword(null);
    }
    if (hasAttemptedSubmit) {
      setErrors(validate(values.currentPassword, values.newPassword, values.confirmPassword));
    } else {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  function handleGenerate() {
    const generated = generatePassword();
    setGeneratedPassword(generated);
    setNewPassword(generated);
    setConfirmPassword(generated);
    setVisibleFields((prev) => ({ ...prev, newPassword: true, confirmPassword: true }));
    setErrors({});
  }

  async function handleCopy(value: string) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setHasCopied(true);
      toast.success(t("users.changePassword.copied"));
    } catch {
      toast.error(t("users.changePassword.copyFailed"));
    }
  }

  if (isResetFlow) {
    const displayName = account ? account.name || account.username : "";
    return (
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) close();
        }}
      >
        <DialogContent
          layout="app"
          showCloseButton={false}
          className="sm:w-[calc(100%-2rem)] sm:max-w-md sm:max-h-[90vh] sm:rounded-2xl border-border shadow-2xl"
        >
          <div className="relative flex shrink-0 items-start justify-between gap-4 border-b border-border bg-muted/50 px-5 py-3 sm:px-6">
            <div className="min-w-0">
              <DialogTitle className="text-lg leading-7 font-bold tracking-normal text-foreground">
                {t(revealedPassword !== null ? "users.changePassword.doneTitle" : "users.changePassword.resetTitle")}
              </DialogTitle>
              <DialogDescription className="mt-1 truncate text-sm leading-5 text-muted-foreground">
                {account
                  ? t("users.changePassword.account", { account: account.username })
                  : t("users.changePassword.resetTitle")}
              </DialogDescription>
            </div>
            {revealedPassword === null ? (
              <button
                type="button"
                onClick={close}
                disabled={saving}
                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60"
                aria-label={t("common.close")}
              >
                <X className="h-6 w-6" aria-hidden />
              </button>
            ) : null}
          </div>

          {revealedPassword !== null ? (
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="space-y-4 px-6 py-5">
                <p className="text-sm text-foreground">
                  {t("users.changePassword.doneDescription", { name: displayName })}
                </p>
                <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/50 p-2 pl-3">
                  <code className="min-w-0 flex-1 select-all break-all font-mono text-base text-foreground">
                    {revealedPassword}
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopy(revealedPassword)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                  >
                    {hasCopied ? (
                      <Check className="h-3.5 w-3.5 text-primary" aria-hidden />
                    ) : (
                      <Copy className="h-3.5 w-3.5" aria-hidden />
                    )}
                    {t(hasCopied ? "users.changePassword.copied" : "users.changePassword.copy")}
                  </button>
                </div>
              </div>
              <div className={FOOTER_CLASS}>
                <button type="button" onClick={close} className={PRIMARY_BUTTON_CLASS}>
                  {t("users.changePassword.done")}
                </button>
              </div>
            </div>
          ) : (
            <form
              key={needsCode ? "code" : "password"}
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
              noValidate
            >
              {needsCode ? (
                <div className="space-y-4 px-6 py-6">
                  <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-3">
                    <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
                    <p className="text-sm text-foreground">{t("users.changePassword.codePrompt")}</p>
                  </div>
                  <div>
                    <label htmlFor={`${id}-confirmCode`} className={LABEL_CLASS}>
                      {t("users.changePassword.code")}
                    </label>
                    <input
                      ref={codeInputRef}
                      id={`${id}-confirmCode`}
                      name="adminResetCode"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={4}
                      autoFocus
                      value={confirmCode}
                      onChange={(e) => {
                        setConfirmCode(e.target.value.replace(/\D/g, "").slice(0, 4));
                        if (codeError) setCodeError(undefined);
                      }}
                      aria-invalid={codeError ? true : undefined}
                      aria-describedby={`${id}-confirmCode-message`}
                      className={cn(
                        inputClassName(Boolean(codeError)),
                        "h-12 text-center font-mono text-2xl tracking-[0.6em] [text-security:disc] [-webkit-text-security:disc]",
                      )}
                    />
                    <FieldMessage id={`${id}-confirmCode-message`} error={codeError} />
                  </div>
                </div>
              ) : (
                <div className="space-y-4 overflow-y-auto px-6 py-5">
                  <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/50 p-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-200"
                      aria-hidden
                    >
                      {getInitials(displayName)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
                      <p className="truncate font-mono text-xs text-muted-foreground">{account?.username}</p>
                    </div>
                  </div>

                  {fields.map((field, index) => {
                    const fieldId = `${id}-${field.key}`;
                    const isCurrent = field.key === "currentPassword";
                    const isNew = field.key === "newPassword";
                    const visible = Boolean(visibleFields[field.key]);
                    const toggleLabel = t(visible ? "login.hidePassword" : "login.showPassword");
                    const label = (
                      <label htmlFor={fieldId} className={LABEL_CLASS}>
                        {t(`users.changePassword.${field.key}`)}
                      </label>
                    );
                    return (
                      <div key={field.key}>
                        {isNew ? (
                          <div className="flex items-center justify-between gap-2">
                            {label}
                            <button
                              type="button"
                              onClick={handleGenerate}
                              disabled={saving}
                              className="mb-0.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-semibold text-primary transition hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:opacity-50"
                            >
                              <Sparkles className="h-3.5 w-3.5" aria-hidden />
                              {t("users.changePassword.generate")}
                            </button>
                          </div>
                        ) : (
                          label
                        )}
                        <div className="relative">
                          <input
                            ref={index === 0 ? firstPasswordRef : undefined}
                            id={fieldId}
                            name={field.key}
                            type={visible ? "text" : "password"}
                            autoComplete={isCurrent ? "current-password" : "new-password"}
                            spellCheck={false}
                            autoFocus={index === 0}
                            value={field.value}
                            disabled={saving}
                            onChange={(e) => updateResetField(field.key, e.target.value)}
                            aria-invalid={errors[field.key] ? true : undefined}
                            aria-describedby={`${fieldId}-message`}
                            className={cn(
                              inputClassName(Boolean(errors[field.key])),
                              isNew ? "pr-[4.5rem] font-mono" : "pr-10 font-mono",
                            )}
                          />
                          <div className="absolute inset-y-0 right-1.5 flex items-center gap-0.5">
                            {isNew ? (
                              <button
                                type="button"
                                className={FIELD_ICON_BUTTON_CLASS}
                                onClick={() => void handleCopy(newPassword)}
                                disabled={!newPassword}
                                aria-label={t("users.changePassword.copy")}
                                title={t("users.changePassword.copy")}
                              >
                                <Copy className="h-4 w-4" aria-hidden />
                              </button>
                            ) : null}
                            <button
                              type="button"
                              className={FIELD_ICON_BUTTON_CLASS}
                              onClick={() =>
                                setVisibleFields((prev) => ({ ...prev, [field.key]: !prev[field.key] }))
                              }
                              aria-label={toggleLabel}
                              aria-pressed={visible}
                              title={toggleLabel}
                            >
                              {visible ? (
                                <EyeOff className="h-4 w-4" aria-hidden />
                              ) : (
                                <Eye className="h-4 w-4" aria-hidden />
                              )}
                            </button>
                          </div>
                        </div>
                        <FieldMessage
                          id={`${fieldId}-message`}
                          error={errors[field.key]}
                          hint={isNew ? t("users.changePassword.passwordHint") : undefined}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              <div className={FOOTER_CLASS}>
                <button type="button" onClick={close} disabled={saving} className={SECONDARY_BUTTON_CLASS}>
                  {t("common.cancel")}
                </button>
                <button
                  type="submit"
                  disabled={saving || (needsCode && confirmCode.length !== 4)}
                  className={PRIMARY_BUTTON_CLASS}
                >
                  {needsCode ? (
                    t("users.changePassword.continue")
                  ) : saving ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
                      {t("users.changePassword.resetting")}
                    </>
                  ) : (
                    t("users.changePassword.resetTitle")
                  )}
                </button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <AppDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) close();
      }}
      size="sm"
      className="sm:min-h-0"
    >
      <form
        key={needsCode ? "code" : "password"}
        onSubmit={handleSubmit}
        className="flex min-h-0 min-w-0 flex-1 flex-col max-sm:min-h-0 max-sm:flex-1"
        noValidate
      >
        <DialogFormShell
          title={t(isResetFlow ? "users.changePassword.resetTitle" : "users.changePassword.title")}
          description={
            account
              ? t("users.changePassword.account", {
                  account: isResetFlow ? account.username : accountLabel,
                })
              : undefined
          }
          icon={isResetFlow ? undefined : <KeyRound className="text-cham" aria-hidden />}
          footer={
            <>
              <Button type="button" variant="outline" disabled={saving} onClick={close}>
                {t("common.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={saving || (needsCode && confirmCode.length !== 4)}
                className="min-w-[6.75rem]"
              >
                {saving ? <Loader2 className="mr-1.5 size-3.5 animate-spin" aria-hidden /> : null}
                {needsCode
                  ? t("users.changePassword.continue")
                  : saving
                    ? t("common.saving")
                    : t("users.changePassword.submit")}
              </Button>
            </>
          }
        >
          <DialogFormBody className="space-y-4">
            {needsCode ? (
              <>
              <div className="rounded-xl border border-border bg-slate-50/70 px-3.5 py-3 flex items-start gap-2.5 text-sm text-foreground dark:bg-slate-800/50">
                <ShieldAlert className="size-4 mt-0.5 shrink-0 text-slate-600 dark:text-slate-300" aria-hidden />
                <p>{t("users.changePassword.codePrompt")}</p>
              </div>
              <FormFieldShell
                id={`${id}-confirmCode`}
                label={t("users.changePassword.code")}
                error={codeError}
              >
                <Input
                  id={`${id}-confirmCode`}
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  autoComplete="off"
                  autoFocus
                  value={confirmCode}
                  onChange={(e) => {
                    setConfirmCode(e.target.value.replace(/\D/g, "").slice(0, 4));
                    setCodeError(undefined);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                  className={dialogFieldControlClass}
                  aria-invalid={codeError ? true : undefined}
                />
              </FormFieldShell>
              </>
            ) : fields.map((field) => {
              const fieldId = `${id}-${field.key}`;
              const isCurrent = field.key === "currentPassword";
              return (
                <FormFieldShell
                  key={field.key}
                  id={fieldId}
                  label={t(`users.changePassword.${field.key}`)}
                  required
                  error={errors[field.key]}
                >
                  <PasswordInput
                    id={fieldId}
                    autoComplete={isCurrent ? "current-password" : "new-password"}
                    autoFocus={verified && field.key === "currentPassword"}
                    placeholder={isCurrent ? undefined : t("placeholder.password")}
                    value={field.value}
                    disabled={saving}
                    onChange={(e) => {
                      field.setValue(e.target.value);
                      setErrors((prev) => ({ ...prev, [field.key]: undefined }));
                    }}
                    minLength={isCurrent ? undefined : 8}
                    className={dialogFieldControlClass}
                    aria-invalid={errors[field.key] ? true : undefined}
                  />
                </FormFieldShell>
              );
            })}
          </DialogFormBody>
        </DialogFormShell>
      </form>
    </AppDialog>
  );
}
