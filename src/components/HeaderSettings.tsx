import * as React from "react";
import { SlidersHorizontalIcon, XIcon } from "lucide-react";
import { SiteSettings } from "@/components/SiteSettings";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** After the logo: settings icon → icon Sound/Mode + close. */
export function HeaderSettings({ className }: { className?: string }) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className={cn("flex shrink-0 items-center", className)}>
      {open ? (
        <div
          className="settings-reveal flex items-center gap-1"
          role="group"
          aria-label="Site settings"
        >
          <SiteSettings />
          <Button
            type="button"
            variant="menu"
            size="icon"
            aria-label="Close settings"
            onClick={() => setOpen(false)}
          >
            <XIcon className="size-4" aria-hidden />
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          variant="menu"
          size="icon"
          aria-label="Open site settings"
          aria-expanded={false}
          onClick={() => setOpen(true)}
        >
          <SlidersHorizontalIcon className="size-4" aria-hidden />
        </Button>
      )}
    </div>
  );
}
