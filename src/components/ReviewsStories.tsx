import * as React from "react";
import { ArrowUpRightIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { reviewsMoreHref } from "@/data/home";
import { cn } from "@/lib/utils";

export type Review = {
  body: string;
  role: string;
  company: string;
  avatar?: string;
};

type ReviewsStoriesProps = {
  reviews: readonly Review[];
  moreHref?: string;
  className?: string;
};

const CYCLE_MS = 6500;
const FADE_MS = 320;

/**
 * Centered review: numbered 01 | 02 | 03 | more switcher with auto-cycle.
 * Manual picks still work and reset the timer. “more” opens LinkedIn.
 */
export function ReviewsStories({
  reviews,
  moreHref = reviewsMoreHref,
  className,
}: ReviewsStoriesProps) {
  const count = reviews.length;
  const [index, setIndex] = React.useState(0);
  const [displayIndex, setDisplayIndex] = React.useState(0);
  const [opaque, setOpaque] = React.useState(true);
  const [cycleKey, setCycleKey] = React.useState(0);

  React.useEffect(() => {
    if (index === displayIndex) {
      setOpaque(true);
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      setDisplayIndex(index);
      setOpaque(true);
      return;
    }

    setOpaque(false);
    const t = window.setTimeout(() => {
      setDisplayIndex(index);
      setOpaque(true);
    }, FADE_MS);
    return () => window.clearTimeout(t);
  }, [index, displayIndex]);

  React.useEffect(() => {
    if (count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = window.setInterval(() => {
      if (document.visibilityState === "hidden") return;
      setIndex((current) => (current + 1) % count);
    }, CYCLE_MS);

    return () => window.clearInterval(id);
  }, [count, cycleKey]);

  const select = (next: number) => {
    setIndex(next);
    setCycleKey((key) => key + 1);
  };

  const active = reviews[displayIndex];
  if (!active || count === 0) return null;

  // Type matches Section eyebrow (“Selected work”): mono xs, 0.08em, uppercase, normal weight.
  // Menu variant only for padding + rounded hover hit.
  const navItemClass = cn(
    buttonVariants({ variant: "menu", size: "default" }),
    "font-mono text-xs font-normal tracking-[0.08em] uppercase",
  );

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-4xl flex-col items-center text-center md:max-w-5xl",
        className,
      )}
    >
      <div className="flex w-full flex-col items-center gap-8">
        <div
          className="flex flex-wrap items-center justify-center gap-x-1 gap-y-2"
          role="tablist"
          aria-label="Reviews"
        >
          {reviews.map((review, i) => {
            const selected = i === index;
            const label = String(i + 1).padStart(2, "0");
            return (
              <React.Fragment key={`${review.role}-${review.company}-${i}`}>
                {i > 0 && (
                  <span
                    className="font-mono text-xs text-border"
                    aria-hidden="true"
                  >
                    |
                  </span>
                )}
                <button
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Show review ${label}`}
                  onClick={() => select(i)}
                  className={cn(
                    navItemClass,
                    selected
                      ? "font-semibold text-foreground"
                      : "font-normal text-muted-foreground hover:text-muted-foreground",
                  )}
                >
                  {label}
                </button>
              </React.Fragment>
            );
          })}
          <span className="font-mono text-xs text-border" aria-hidden="true">
            |
          </span>
          <a
            href={moreHref}
            target="_blank"
            rel="noreferrer"
            className={cn(
              navItemClass,
              "text-muted-foreground hover:text-muted-foreground",
            )}
          >
            more
            <ArrowUpRightIcon className="size-4" strokeWidth={2.25} />
          </a>
        </div>

        <figure
          className={cn(
            "flex w-full flex-col items-center gap-7 transition-opacity ease-[cubic-bezier(0.22,1,0.36,1)]",
            opaque ? "opacity-100" : "opacity-0",
          )}
          style={{ transitionDuration: `${FADE_MS}ms` }}
          aria-live="polite"
        >
          <blockquote className="font-display text-xl leading-snug tracking-[-0.03em] text-foreground md:text-2xl">
            {active.body}
          </blockquote>
          <figcaption className="flex items-center gap-3 text-left">
            {active.avatar && (
              <img
                src={active.avatar}
                alt=""
                className="size-10 shrink-0 rounded-full object-cover"
              />
            )}
            <div>
              <p className="text-sm font-semibold text-foreground">
                {active.role}
              </p>
              <p className="text-sm text-muted-foreground">{active.company}</p>
            </div>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
