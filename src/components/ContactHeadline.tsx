import * as React from "react";
import { cn } from "@/lib/utils";

const WORDS = [
  "design",
  "craft",
  "build",
  "plan",
  "ship",
  "shape",
  "launch",
] as const;
/** Prefer visually widest for strut when lengths tie. */
const STRUT_WORD = "launch";
const INTERVAL_MS = 2500;
const TRANSITION_MS = 700;

type ContactHeadlineProps = {
  className?: string;
};

/**
 * Contact CTA — two forced lines:
 *   1. “Let's {word}” (white)
 *   2. “incredible things together” (muted grey)
 * Rotating verb with blur/slide; width reserved for the widest word.
 */
export function ContactHeadline({ className }: ContactHeadlineProps) {
  const [index, setIndex] = React.useState(0);
  const [prevIndex, setPrevIndex] = React.useState<number | null>(null);
  const [animating, setAnimating] = React.useState(false);
  const [reduceMotion, setReduceMotion] = React.useState(false);
  const [slotWidth, setSlotWidth] = React.useState<number | undefined>();
  const measureRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const measure = () => {
      const widths = [...el.querySelectorAll("[data-measure]")].map(
        (node) => (node as HTMLElement).offsetWidth,
      );
      if (widths.length) setSlotWidth(Math.ceil(Math.max(...widths)));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    if (reduceMotion) return;

    const id = window.setInterval(() => {
      setIndex((current) => {
        setPrevIndex(current);
        setAnimating(true);
        return (current + 1) % WORDS.length;
      });
    }, INTERVAL_MS);

    return () => window.clearInterval(id);
  }, [reduceMotion]);

  React.useEffect(() => {
    if (!animating) return;
    const id = window.setTimeout(() => {
      setAnimating(false);
      setPrevIndex(null);
    }, TRANSITION_MS);
    return () => window.clearTimeout(id);
  }, [animating]);

  const current = WORDS[index];
  const outgoing = prevIndex !== null ? WORDS[prevIndex] : null;

  return (
    <h2 className={cn("text-display", className)}>
      <span className="block text-foreground">
        Let&apos;s{" "}
        <span
          className="relative inline-grid align-baseline overflow-hidden whitespace-nowrap"
          style={slotWidth ? { width: slotWidth } : undefined}
          aria-live="polite"
          aria-atomic="true"
        >
          {/* In-flow strut: same grid cell → identical baseline/metrics */}
          <span className="invisible col-start-1 row-start-1" aria-hidden="true">
            {STRUT_WORD}
          </span>

          {outgoing && animating && !reduceMotion && (
            <span className="contact-word-out col-start-1 row-start-1">
              {outgoing}
            </span>
          )}
          <span
            key={current}
            className={cn(
              "col-start-1 row-start-1",
              !reduceMotion && animating && "contact-word-in",
            )}
          >
            {current}
          </span>
        </span>
      </span>
      {/* ~58% L muted grey on dark — mix keeps it on tokens, not a raw hex */}
      <span className="block text-[color-mix(in_oklab,var(--foreground)_58%,var(--background))]">
        incredible things together
      </span>

      {/* Width probe — off-flow, not clipped to zero so offsetWidth is real */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 -z-10 text-display opacity-0"
      >
        {WORDS.map((word) => (
          <span
            key={word}
            data-measure
            className="absolute top-0 left-0 whitespace-nowrap"
          >
            {word}
          </span>
        ))}
      </span>
    </h2>
  );
}
