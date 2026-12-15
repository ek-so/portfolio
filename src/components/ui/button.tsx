import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-pill text-description-accent whitespace-nowrap transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-outline-hover/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-inverse shadow-float hover:bg-primary/90",
        outline:
          "border border-outline bg-fill-basic text-subtle shadow-pill transition-[box-shadow,border-color,background-color,color] hover:border-outline-hover hover:text-primary hover:bg-fill-basic hover:shadow-[0_4px_20px_rgb(0_0_0/0.07)]",
        /** Quiet outline on --fill-muted (hover --fill-soft), no shadow (secondary links like More on LinkedIn). */
        subtle:
          "border border-outline bg-fill-muted text-subtle transition-[border-color,background-color,color] hover:border-outline-hover hover:bg-fill-soft hover:text-primary",
        secondary:
          "bg-fill-soft text-primary shadow-pill hover:bg-fill-soft",
        ghost: "hover:bg-fill-soft hover:text-primary",
        /** Light muted fill like contact / tag chips — soft hover only. */
        soft:
          "border border-outline/70 bg-fill-muted text-primary hover:border-primary/25 hover:bg-fill-soft",
        menu: "text-subtle hover:glass-dark hover:text-primary",
        link: "rounded-none text-primary underline-offset-4 hover:underline",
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
