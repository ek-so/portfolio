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
  durationMs?: number;
  moreHref?: string;
  className?: string;
};

/**
 * Centered review: white story stripes + dots on top, outline LinkedIn CTA below.
 */
export function ReviewsStories({
  reviews,
  durationMs = 7000,
  moreHref = reviewsMoreHref,
  className,
}: ReviewsStoriesProps) {
  const count = reviews.length;
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const reduceMotion = React.useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  React.useEffect(() => {
    if (count < 2 || paused || reduceMotion) return;

    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, durationMs);

    return () => window.clearInterval(id);
  }, [count, paused, durationMs, reduceMotion, index]);

  const active = reviews[index];
  if (!active || count === 0) return null;

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-4xl flex-col items-center gap-8 text-center md:max-w-5xl",
        className,
      )}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      {/* Top: white animated story stripes + three-dot slider */}
      {count > 1 && (
        <div className="flex w-full flex-col items-center gap-4">
          <div
            className="flex w-full gap-1.5"
            aria-hidden="true"
          >
            {reviews.map((review, i) => {
              const filled = i < index;
              const activeStripe = i === index;
              return (
                <div
                  key={`stripe-${review.role}-${review.company}-${i}`}
                  className="h-0.5 flex-1 overflow-hidden rounded-full bg-foreground/10"
                >
                  <div
                    key={activeStripe ? `run-${index}` : `idle-${i}`}
                    className={cn(
                      "h-full origin-left rounded-full bg-surface",
                      filled && "w-full",
                      i > index && "w-0",
                      activeStripe &&
                        !reduceMotion &&
                        "w-full animate-story-stripe",
                      activeStripe && reduceMotion && "w-full",
                      paused && activeStripe && "animation-paused",
                    )}
                    style={
                      activeStripe && !reduceMotion
                        ? { animationDuration: `${durationMs}ms` }
                        : undefined
                    }
                  />
                </div>
              );
            })}
          </div>

          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Reviews"
          >
            {reviews.map((review, i) => {
              const selected = i === index;
              return (
                <button
                  key={`dot-${review.role}-${review.company}-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-label={`Show review ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "size-2 rounded-full transition-colors",
                    selected
                      ? "bg-foreground"
                      : "bg-border hover:bg-muted-foreground",
                  )}
                />
              );
            })}
          </div>
        </div>
      )}

      <figure className="flex w-full flex-col items-center gap-5">
        <blockquote className="font-display text-xl leading-snug tracking-tight text-foreground md:text-2xl">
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
            <p className="text-sm font-semibold text-foreground">{active.role}</p>
            <p className="text-sm text-muted-foreground">{active.company}</p>
          </div>
        </figcaption>
      </figure>

      <a
        href={moreHref}
        target="_blank"
        rel="noreferrer"
        className={cn(buttonVariants({ variant: "outline", size: "default" }))}
      >
        View more reviews
        <ArrowUpRightIcon className="size-4" strokeWidth={2.25} />
      </a>
    </div>
  );
}
