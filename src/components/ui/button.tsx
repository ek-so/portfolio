import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-pill text-description-accent whitespace-nowrap transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-float hover:bg-primary/90",
        outline:
          "border border-border bg-surface text-foreground shadow-pill transition-[box-shadow,border-color,background-color] hover:border-foreground/20 hover:bg-surface hover:shadow-[0_4px_20px_rgb(0_0_0/0.07)]",
        secondary:
          "bg-secondary text-secondary-foreground shadow-pill hover:bg-muted",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        /** Light muted fill like contact / tag chips — soft hover only. */
        soft:
          "border border-border/70 bg-surface-muted text-foreground hover:border-foreground/25 hover:bg-muted",
        menu: "text-ink-subtle hover:bg-foreground/6 hover:text-foreground",
        link: "rounded-none text-foreground underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5",
        sm: "h-8 px-3.5 text-caption-accent",
        lg: "h-12 px-6 text-base",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
