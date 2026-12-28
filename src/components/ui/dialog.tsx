"use client"

import * as React from "react"
import { useEffect } from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { XIcon } from "lucide-react"
import { useI18n } from "@/lib/i18n/use-i18n"
import { closeFloatingPanels } from "@/lib/ui/close-floating-panels"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"

function Dialog({ open, ...props }: DialogPrimitive.Root.Props) {
  useEffect(() => {
    if (open === false) closeFloatingPanels()
  }, [open])

  return <DialogPrimitive.Root data-slot="dialog" open={open} {...props} />
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-slate-950/60 backdrop-blur-sm duration-200 data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className,
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  layout = "default",
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
  /** App shell: fixed header/footer, scroll only in body — no double scroll. */
  layout?: "default" | "app"
}) {
  const { t } = useI18n()
  const isApp = layout === "app"

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          "fixed z-50 border bg-card text-sm text-foreground shadow-elevated duration-200 outline-none",
          "data-open:animate-in data-closed:animate-out",
          "max-sm:bottom-0 max-sm:right-0 max-sm:left-0 max-sm:flex max-sm:w-full max-sm:flex-col max-sm:rounded-t-2xl max-sm:max-h-[92dvh] max-sm:gap-0 max-sm:p-0",
          "max-sm:data-open:slide-in-from-bottom-4 max-sm:data-closed:slide-out-to-bottom-4",
          isApp
            ? "sm:top-1/2 sm:left-1/2 sm:flex sm:w-auto sm:max-h-[88dvh] sm:max-w-[calc(100%-2rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:flex-col sm:gap-0 sm:overflow-hidden sm:rounded-xl sm:p-0"
            : cn(
                "sm:top-1/2 sm:left-1/2 sm:grid sm:w-full sm:max-w-[calc(100%-2rem)] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:gap-4 sm:rounded-xl sm:p-5 sm:max-h-[85vh] sm:overflow-y-auto sm:max-w-2xl",
                "ring-1 ring-foreground/10",
              ),
          "sm:data-open:zoom-in-95 sm:data-closed:zoom-out-95 sm:data-open:fade-in-0 sm:data-closed:fade-out-0",
          className,
        )}
        {...props}
      >
        <div
          className="mx-auto mt-3 mb-1 hidden h-1 w-10 shrink-0 rounded-full bg-muted-foreground/20 max-sm:block"
          aria-hidden
        />
        <div
          className={cn(
            isApp
              ? "flex min-h-0 flex-1 flex-col overflow-hidden"
              : "max-sm:flex max-sm:min-h-0 max-sm:flex-1 max-sm:flex-col max-sm:overflow-y-auto sm:contents",
          )}
        >
          {children}
        </div>
        {showCloseButton ? (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className={cn("absolute", isApp ? "top-2.5 right-3" : "top-4 right-4")}
              />
            }
          >
            <XIcon />
            <span className="sr-only">{t("common.close")}</span>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col space-y-0.5 text-left max-sm:px-4 max-sm:pt-2 max-sm:pb-1.5", className)}
      {...props}
    />
  )
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col gap-2 max-sm:px-4 max-sm:pb-4 sm:flex-row sm:justify-end sm:gap-2",
        className,
      )}
      {...props}
    />
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-base leading-tight font-semibold tracking-tight", className)}
      {...props}
    />
  )
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-xs leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}