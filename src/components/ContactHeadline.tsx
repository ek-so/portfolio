import * as React from "react";
import { cn } from "@/lib/utils";

const WORDS = [
  "design",
  "craft",
  "build",
  "imagine",
  "plan",
  "ship",
  "shape",
  "make",
  "launch",
  "invent",
] as const;

/** Widest remaining label — strut + baseline stay stable. */
const STRUT_WORD = "imagine";
const INTERVAL_MS = 2500;
const TRANSITION_MS = 700;
/** Extra room past the widest glyph for blur bloom + side bearings. */
const PAD_X_EM = 0.45;
/** Vertical room for slide + blur (cancelled with negative margin for flow). */
const PAD_Y_EM = 0.65;

type ContactHeadlineProps = {
  className?: string;
};

/**
 * Contact CTA — two forced lines:
 *   1. “Let's {word}” (white)
 *   2. “incredible things together” (muted grey)
 * Rotating verb with blur/slide; roomy slot sized to the widest word.
 */
export function ContactHeadline({ className }: ContactHeadlineProps) {
  const [index, setIndex] = React.useState(0);
  const [prevIndex, setPrevIndex] = React.useState<number | null>(null);
  const [animating, setAnimating] = React.useState(false);
  const [reduceMotion, setReduceMotion] = React.useState(false);
  const [slotWidth, setSlotWidth] = React.useState<number | undefined>();
  const measureRef = React.useRef<HTMLSpanElement>(null);
  const slotRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    const el = measureRef.current;
    const slot = slotRef.current;
    if (!el || !slot) return;

    const measure = () => {
      const widths = [...el.querySelectorAll("[data-measure]")].map(
        (node) => (node as HTMLElement).offsetWidth,
      );
      if (!widths.length) return;
      const max = Math.max(...widths);
      if (!(max > 0)) return;
      const fs = parseFloat(getComputedStyle(slot).fontSize) || 16;
      setSlotWidth(Math.ceil(max + fs * PAD_X_EM));
    };

    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      measure();
    };

    void document.fonts.ready.then(run);
    run();

    // Observe the probe host only — observing the slot fed back on width writes.
    const ro = new ResizeObserver(run);
    ro.observe(el);
    return () => {
      cancelled = true;
      ro.disconnect();
    };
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
  const padY = `${PAD_Y_EM}em`;

  return (
    <h2 className={cn("relative text-display", className)}>
      <span className="block text-foreground">
        Let&apos;s{" "}
        <span
          ref={slotRef}
          className="relative inline-grid align-baseline overflow-hidden whitespace-nowrap"
          style={{
            width: slotWidth,
            paddingTop: padY,
            paddingBottom: padY,
            marginTop: `-${PAD_Y_EM}em`,
            marginBottom: `-${PAD_Y_EM}em`,
          }}
          aria-live="polite"
          aria-atomic="true"
        >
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
      <span className="block text-[color-mix(in_oklab,var(--foreground)_58%,var(--background))]">
        incredible things together
      </span>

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
