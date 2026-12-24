"use client"

import * as React from "react"
import {
  CalendarDaysIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XIcon,
} from "lucide-react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useI18n } from "@/lib/i18n/use-i18n"
import type { Locale } from "@/lib/i18n"
import { cn, formatDate } from "@/lib/utils"

const WEEKDAYS: Record<Locale, string[]> = {
  en: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
  vi: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"],
}

const MONTHS: Record<Locale, string[]> = {
  en: [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ],
  vi: [
    "Tháng 1",
    "Tháng 2",
    "Tháng 3",
    "Tháng 4",
    "Tháng 5",
    "Tháng 6",
    "Tháng 7",
    "Tháng 8",
    "Tháng 9",
    "Tháng 10",
    "Tháng 11",
    "Tháng 12",
  ],
}

function pad(n: number) {
  return String(n).padStart(2, "0")
}

function toDateValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function parseDateValue(value: string | undefined): Date | null {
  if (!value) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim())
  if (!match) return null
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return Number.isNaN(date.getTime()) ? null : date
}

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function addMonths(date: Date, delta: number) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1)
}

function sameDay(a: Date, b: Date) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function buildMonthGrid(month: Date) {
  const first = startOfMonth(month)
  const startOffset = first.getDay()
  const gridStart = new Date(first.getFullYear(), first.getMonth(), 1 - startOffset)
  return Array.from({ length: 42 }, (_, i) => {
    const day = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i)
    return day
  })
}

type DatePickerProps = {
  id?: string
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  "aria-invalid"?: boolean
  minYear?: number
  maxYear?: number
  /** Show × on the field to clear when a date is selected. Defaults to true. */
  clearable?: boolean
}

function DatePicker({
  id,
  value = "",
  onChange,
  placeholder,
  disabled,
  className,
  "aria-invalid": ariaInvalid,
  minYear = 1940,
  maxYear,
  clearable = true,
}: DatePickerProps) {
  const { t, locale } = useI18n()
  const selected = parseDateValue(value)
  const today = React.useMemo(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), now.getDate())
  }, [])
  const yearCeiling = maxYear ?? today.getFullYear() + 5

  const [open, setOpen] = React.useState(false)
  const [yearMenuOpen, setYearMenuOpen] = React.useState(false)
  const [cursor, setCursor] = React.useState(() => startOfMonth(selected ?? today))

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      setOpen(nextOpen)
      if (!nextOpen) {
        setYearMenuOpen(false)
      } else {
        setCursor(startOfMonth(selected ?? today))
      }
    },
    [selected, today],
  )

  const years = React.useMemo(() => {
    const list: number[] = []
    for (let y = yearCeiling; y >= minYear; y -= 1) list.push(y)
    return list
  }, [minYear, yearCeiling])

  const days = React.useMemo(() => buildMonthGrid(cursor), [cursor])

  const commit = (next: string) => {
    onChange?.(next)
    setOpen(false)
    setYearMenuOpen(false)
  }

  const display = selected ? formatDate(selected) : ""
  const emptyLabel = placeholder ?? t("common.pickDate")
  const showClear = clearable && !disabled && Boolean(value)

  const stopTriggerActivation = (event: React.SyntheticEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange} modal={false}>
      <PopoverTrigger
        id={id}
        disabled={disabled}
        aria-invalid={ariaInvalid || undefined}
        className={cn(
          "flex h-10 w-full min-w-0 cursor-pointer items-center gap-1 rounded-lg border border-input bg-card px-3.5 py-2 text-left text-sm shadow-soft transition-[color,box-shadow,border-color,background-color] duration-150 outline-none select-none hover:border-ring hover:ring-2 hover:ring-ring/45 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/45 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-input disabled:hover:ring-0 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 aria-invalid:hover:border-destructive aria-invalid:hover:ring-destructive/20 aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive/25 data-popup-open:border-ring data-popup-open:ring-2 data-popup-open:ring-ring/45 dark:bg-input/20",
          className,
        )}
      >
        <span
          className={cn(
            "min-w-0 flex-1 truncate tabular-nums",
            !display && "text-muted-foreground",
          )}
        >
          {display || emptyLabel}
        </span>
        {showClear ? (
          <button
            type="button"
            tabIndex={-1}
            aria-label={t("common.clear")}
            title={t("common.clear")}
            className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
            onPointerDown={stopTriggerActivation}
            onMouseDown={stopTriggerActivation}
            onClick={(event) => {
              stopTriggerActivation(event)
              onChange?.("")
            }}
          >
            <XIcon className="size-3.5" aria-hidden />
          </button>
        ) : null}
        <CalendarDaysIcon className="size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="center" className="w-[16.75rem] p-0">
        <div className="flex flex-col gap-1.5 p-2.5">
          <div className="flex items-center gap-0.5">
            <div className="relative min-w-0 flex-1">
              <button
                type="button"
                className="flex h-8 w-full items-center gap-1 rounded-md px-1.5 text-left text-sm font-medium text-foreground transition-colors hover:bg-muted/60"
                onClick={() => setYearMenuOpen((v) => !v)}
                aria-expanded={yearMenuOpen}
              >
                <span className="truncate">
                  {MONTHS[locale][cursor.getMonth()]} {cursor.getFullYear()}
                </span>
                <ChevronDownIcon
                  className={cn(
                    "size-3.5 shrink-0 text-muted-foreground transition-transform duration-150",
                    yearMenuOpen && "rotate-180",
                  )}
                />
              </button>
              {yearMenuOpen ? (
                <div className="absolute top-full left-0 z-10 mt-1 max-h-44 w-full overflow-y-auto rounded-lg border border-border/70 bg-popover p-1 shadow-[var(--shadow-elevated)] ring-1 ring-foreground/[0.06]">
                  {years.map((year) => (
                    <button
                      key={year}
                      type="button"
                      className={cn(
                        "flex h-8 w-full items-center rounded-md px-2.5 text-left text-sm tabular-nums transition-colors hover:bg-muted/70",
                        year === cursor.getFullYear() &&
                          "bg-primary/10 font-medium text-foreground",
                      )}
                      onClick={() => {
                        setCursor(new Date(year, cursor.getMonth(), 1))
                        setYearMenuOpen(false)
                      }}
                    >
                      {year}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
              aria-label={t("common.prevMonth")}
              onClick={() => {
                setYearMenuOpen(false)
                setCursor((c) => addMonths(c, -1))
              }}
            >
              <ChevronLeftIcon className="size-4" />
            </button>
            <button
              type="button"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
              aria-label={t("common.nextMonth")}
              onClick={() => {
                setYearMenuOpen(false)
                setCursor((c) => addMonths(c, 1))
              }}
            >
              <ChevronRightIcon className="size-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-px">
            {WEEKDAYS[locale].map((label) => (
              <div
                key={label}
                className="flex h-7 items-center justify-center text-[11px] font-semibold tracking-wide text-muted-foreground"
              >
                {label}
              </div>
            ))}
            {days.map((day) => {
              const inMonth = day.getMonth() === cursor.getMonth()
              const isSelected = selected ? sameDay(day, selected) : false
              const isToday = sameDay(day, today)
              return (
                <button
                  key={toDateValue(day)}
                  type="button"
                  className={cn(
                    "flex size-8 items-center justify-center rounded-md text-[13px] tabular-nums transition-[color,background-color,box-shadow] duration-100",
                    inMonth ? "text-foreground" : "text-muted-foreground/45",
                    !isSelected && "hover:bg-muted/70",
                    isToday &&
                      !isSelected &&
                      "font-medium text-cham ring-1 ring-cham/25 ring-inset",
                    isSelected &&
                      "bg-cham font-medium text-white shadow-e1 hover:bg-cham/90",
                  )}
                  onClick={() => commit(toDateValue(day))}
                >
                  {day.getDate()}
                </button>
              )
            })}
          </div>

          <div className="flex items-center justify-between border-t border-border/60 pt-1.5">
            <button
              type="button"
              className="rounded-md px-2 py-1 text-sm font-medium text-cham transition-colors hover:bg-cham-soft disabled:pointer-events-none disabled:opacity-40"
              disabled={!value}
              onClick={() => commit("")}
            >
              {t("common.clear")}
            </button>
            <button
              type="button"
              className="rounded-md px-2 py-1 text-sm font-medium text-cham transition-colors hover:bg-cham-soft"
              onClick={() => {
                setCursor(startOfMonth(today))
                commit(toDateValue(today))
              }}
            >
              {t("common.today")}
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

export { DatePicker, parseDateValue, toDateValue }
