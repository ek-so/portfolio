import * as React from "react";
import { cn } from "@/lib/utils";

export type Review = {
  body: string;
  role: string;
  company: string;
  avatar?: string;
};

type ReviewsMeasureProps = {
  reviews: readonly Review[];
  className?: string;
};

const VISIBLE = 3;

/**
 * Prototype: three stacked review rows with a Figma-like measure rail on the left.
 * Hover widens the rail and shows a horizontal spacing arrow; click advances reviews.
 */
export function ReviewsMeasure({ reviews, className }: ReviewsMeasureProps) {
  const count = reviews.length;
  const [offset, setOffset] = React.useState(0);
  const reduceMotion = React.useSyncExternalStore(
    (onStoreChange) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  if (count === 0) return null;

  const slots = Array.from({ length: Math.min(VISIBLE, count) }, (_, i) => {
    return reviews[(offset + i) % count]!;
  });

  function advance() {
    if (count < 2) return;
    setOffset((value) => (value + 1) % count);
  }

  return (
    <div className={cn("w-full", className)}>
      <div className="flex flex-col">
        {slots.map((review, index) => (
          <button
            key={`slot-${index}`}
            type="button"
            onClick={advance}
            aria-label={`Show next review. Current: ${review.role} at ${review.company}`}
            className={cn(
              "group relative flex w-full items-stretch gap-0 border-b border-border text-left last:border-b-0",
              "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
            )}
          >
            {/* Measure rail — vertical scale mark; widens + arrow on hover */}
            <span
              aria-hidden="true"
              className={cn(
                "relative flex shrink-0 justify-center",
                "w-10 group-hover:w-16 group-focus-visible:w-16",
                reduceMotion
                  ? "transition-none"
                  : "transition-[width] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]",
              )}
            >
              <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-foreground/25" />

              {/* Figma-style horizontal spacing indicator */}
              <span
                className={cn(
                  "pointer-events-none absolute top-1/2 left-1/2 flex w-[calc(100%-0.5rem)] -translate-x-1/2 -translate-y-1/2 items-center",
                  "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                  reduceMotion
                    ? "transition-none"
                    : "transition-opacity duration-200 ease-out",
                )}
              >
                <span className="size-0 border-y-[3px] border-r-[5px] border-y-transparent border-r-foreground/55" />
                <span className="h-px flex-1 bg-foreground/45" />
                <span className="size-0 border-y-[3px] border-l-[5px] border-y-transparent border-l-foreground/55" />
              </span>
            </span>

            <figure
              className={cn(
                "min-w-0 flex-1 py-6 pr-1 pl-4 md:py-8 md:pl-6",
                reduceMotion
                  ? undefined
                  : "transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:translate-x-1",
              )}
            >
              <blockquote className="font-display text-lg leading-snug tracking-tight text-foreground md:text-xl">
                {review.body}
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                {review.avatar && (
                  <img
                    src={review.avatar}
                    alt=""
                    className="size-9 rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {review.role}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {review.company}
                  </p>
                </div>
              </figcaption>
            </figure>
          </button>
        ))}
      </div>
    </div>
  );
}
