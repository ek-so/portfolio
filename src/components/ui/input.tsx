import * as React from "react"
import { cn } from "@/lib/utils"

const fieldClass =
  "w-full min-w-0 rounded-md border border-outline bg-page px-4 text-body text-primary transition-[border-color,box-shadow] outline-none placeholder:text-muted hover:border-outline-hover focus-visible:border-outline-hover focus-visible:ring-[3px] focus-visible:ring-outline-hover/50 disabled:pointer-events-none disabled:opacity-50"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(fieldClass, "h-12", className)}
      {...props}
    />
  )
}

export { Input, fieldClass }
