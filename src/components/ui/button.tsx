import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-pill text-description-accent whitespace-nowrap transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-dimmed/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-inverse shadow-float hover:bg-primary/90",
        outline:
          "border border-basic bg-fill-basic text-primary shadow-pill transition-[box-shadow,border-color,background-color,color] hover:border-dimmed hover:bg-fill-basic hover:shadow-pill-hover",
        /** Quiet: fill-muted + border-basic → fill-dimmed + border-dimmed on hover. */
        subtle:
          "border border-basic bg-fill-muted text-subtle transition-[border-color,background-color,color] hover:border-dimmed hover:bg-fill-dimmed hover:text-primary",
        secondary:
          "bg-fill-dimmed text-primary shadow-pill hover:bg-fill-dimmed",
        ghost: "hover:bg-fill-dimmed hover:text-primary",
        /** Light muted fill like contact / tag chips — dimmed hover. */
        dimmed:
          "border border-basic bg-fill-muted text-primary hover:border-dimmed hover:bg-fill-dimmed",
        menu: "text-subtle hover:bg-fill-dimmed hover:text-primary",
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
