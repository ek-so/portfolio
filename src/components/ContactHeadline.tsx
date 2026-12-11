import * as React from "react";
import { cn } from "@/lib/utils";

const WORDS = ["build", "design", "create", "ship"] as const;
const INTERVAL_MS = 2500;
const TRANSITION_MS = 700;

type ContactHeadlineProps = {
  className?: string;
};

/**
 * Contact CTA: “Let's {word} incredible things together”
 * with a blur/slide word swap. Width reserved for the widest word;
 * a shared grid cell keeps the slot on the same baseline as neighbors.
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
  /** Longest label — strut width + baseline height stay stable. */
  const strut = WORDS.reduce((a, b) => (a.length >= b.length ? a : b));

  return (
    <h2 className={cn("text-display text-balance", className)}>
      <span className="text-foreground">Let&apos;s </span>
      <span
        className="relative inline-grid align-baseline overflow-hidden whitespace-nowrap text-foreground"
        style={slotWidth ? { width: slotWidth } : undefined}
        aria-live="polite"
        aria-atomic="true"
      >
        {/* In-flow strut: same grid cell → identical baseline/metrics */}
        <span className="invisible col-start-1 row-start-1" aria-hidden="true">
          {strut}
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
      {/* ~58% L muted grey on dark — mix keeps it on tokens, not a raw hex */}
      <span className="text-[color-mix(in_oklab,var(--foreground)_58%,var(--background))]">
        {" "}
        incredible things together
      </span>

      {/* Width probe only — outside the live slot */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0"
      >
        {WORDS.map((word) => (
          <span
            key={word}
            data-measure
            className="text-display whitespace-nowrap"
          >
            {word}
          </span>
        ))}
      </span>
    </h2>
  );
}
