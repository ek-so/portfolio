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
  className?: string;
};

/**
 * Centered review with a simple dot slider.
 */
export function ReviewsStories({ reviews, className }: ReviewsStoriesProps) {
  const count = reviews.length;
  const [index, setIndex] = React.useState(0);
  const active = reviews[index];

  if (!active || count === 0) return null;

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-3xl flex-col items-center gap-8 text-center",
        className,
      )}
    >
      <figure className="flex w-full flex-col items-center gap-5">
        <blockquote className="font-display text-xl leading-snug tracking-tight text-foreground md:text-2xl">
          {active.body}
        </blockquote>
        <figcaption className="flex flex-col items-center gap-3">
          {active.avatar && (
            <img
              src={active.avatar}
              alt=""
              className="size-10 rounded-full object-cover"
            />
          )}
          <div>
            <p className="text-sm font-semibold text-foreground">{active.role}</p>
            <p className="text-sm text-muted-foreground">{active.company}</p>
          </div>
        </figcaption>
      </figure>

      {count > 1 && (
        <div
          className="flex items-center gap-2"
          role="tablist"
          aria-label="Reviews"
        >
          {reviews.map((review, i) => {
            const selected = i === index;
            return (
              <button
                key={`${review.role}-${review.company}-${i}`}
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
      )}
    </div>
  );
}
