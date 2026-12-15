import * as React from "react";
import { SlidersHorizontalIcon, XIcon } from "lucide-react";
import { SiteSettings } from "@/components/SiteSettings";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const STRIP_ID = "berlin-strip";

function useBerlinStripVisible(): {
  stripVisible: boolean;
  reduceMotion: boolean;
} {
  const [stripVisible, setStripVisible] = React.useState(true);
  const [reduceMotion, setReduceMotion] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduceMotion(mq.matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  React.useEffect(() => {
    const strip = document.getElementById(STRIP_ID);
    if (!strip) {
      // No strip on this page — keep header chrome hidden.
      setStripVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        setStripVisible(entry?.isIntersecting ?? true);
      },
      { threshold: 0 },
    );
    io.observe(strip);
    return () => io.disconnect();
  }, []);

  return { stripVisible, reduceMotion };
}

/** After the logo once the Berlin strip scrolls away: settings icon → icon Sound/Mode + close. */
export function HeaderSettings({ className }: { className?: string }) {
  const { stripVisible, reduceMotion } = useBerlinStripVisible();
  const [open, setOpen] = React.useState(false);
  const show = !stripVisible;

  React.useEffect(() => {
    if (!show) setOpen(false);
  }, [show]);

  return (
    <div
      className={cn(
        "flex shrink-0 items-center",
        reduceMotion
          ? show
            ? "opacity-100"
            : "pointer-events-none w-0 overflow-hidden opacity-0"
          : cn(
              "transition-[opacity,width] duration-200 ease-out",
              show
                ? "opacity-100"
                : "pointer-events-none w-0 overflow-hidden opacity-0",
            ),
        className,
      )}
      aria-hidden={!show}
    >
      {open ? (
        <div
          className="settings-reveal flex items-center gap-1"
          role="group"
          aria-label="Site settings"
        >
          <SiteSettings variant="icons" />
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
          tabIndex={show ? 0 : -1}
          onClick={() => setOpen(true)}
        >
<SlidersHorizontalIcon className="size-4" aria-hidden />
        </Button>
      )}
    </div>
  );
}
