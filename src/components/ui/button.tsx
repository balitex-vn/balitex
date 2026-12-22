import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-transparent bg-clip-padding text-[13px] font-medium whitespace-nowrap transition-[color,background-color,box-shadow,transform,border-color] duration-150 ease-out outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/25 active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        /** Ink — the one primary action per view. */
        default: "border-primary bg-primary text-primary-foreground shadow-e1 hover:bg-primary/88",
        outline:
          "border-border bg-card text-foreground shadow-e1 hover:bg-sunk aria-expanded:bg-sunk dark:border-input",
        secondary: "bg-sunk text-foreground hover:bg-[color-mix(in_oklch,var(--sunk),var(--foreground)_5%)] aria-expanded:bg-sunk",
        ghost: "text-ink-soft hover:bg-sunk hover:text-foreground active:bg-sunk aria-expanded:bg-sunk aria-expanded:text-foreground",
        /** Chàm accent — use sparingly (e.g. "Lưu" in a form next to an ink action). */
        accent: "border-cham bg-cham text-white shadow-e1 hover:bg-cham/90",
        destructive:
          "border-border bg-card text-destructive shadow-e1 hover:bg-destructive-soft focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        link: "text-cham underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        default: "h-8 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5",
        xs: "h-6 gap-1 rounded-[6px] px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1.5 px-2.5 text-[12.5px] has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 gap-2 px-4 text-sm has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-8",
        "icon-xs": "size-6 rounded-[6px] [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
