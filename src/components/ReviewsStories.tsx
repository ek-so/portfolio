import * as React from "react";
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
  className?: string;
};

/**
 * Left-aligned rotating reviews for a full-width white band.
 */
export function ReviewsStories({
  reviews,
  durationMs = 7000,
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
  }, [count, paused, durationMs, reduceMotion]);

  const active = reviews[index];
  if (!active) return null;

  return (
    <div
      className={cn("w-full", className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <figure className="flex w-full flex-col items-start gap-4 text-left md:gap-5">
        <blockquote className="font-display text-xl leading-snug tracking-tight text-foreground md:text-2xl">
          {active.body}
        </blockquote>
        <figcaption className="flex items-center gap-3">
          {active.avatar && (
            <img
              src={active.avatar}
              alt=""
              className="size-10 rounded-full object-cover"
            />
          )}
          <div className="text-left">
            <p className="text-sm font-semibold text-foreground">{active.role}</p>
            <p className="text-sm text-muted-foreground">{active.company}</p>
          </div>
        </figcaption>
      </figure>
    </div>
  );
}
