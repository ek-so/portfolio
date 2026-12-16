import * as React from "react"
import { cn } from "@/lib/utils"

const fieldClass =
  "w-full min-w-0 rounded-md border border-basic bg-fill-subdued px-4 text-body text-primary transition-[border-color,box-shadow] outline-none placeholder:text-subdued hover:border-dimmed focus-visible:border-dimmed focus-visible:ring-[3px] focus-visible:ring-dimmed/50 disabled:pointer-events-none disabled:opacity-50"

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
