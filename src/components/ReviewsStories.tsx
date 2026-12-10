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

/**
 * Centered review: dots on top, plain quote, author with View more centered under it.
 * No cards, borders, hover chrome, or story stripes.
 */
export function ReviewsStories({
  reviews,
  moreHref = reviewsMoreHref,
  className,
}: ReviewsStoriesProps) {
  const count = reviews.length;
  const [index, setIndex] = React.useState(0);
  const active = reviews[index];

  if (!active || count === 0) return null;

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-4xl flex-col items-center text-center md:max-w-5xl",
        className,
      )}
    >
      <div className="flex w-full flex-col items-center gap-8">
        {count > 1 && (
          <div
            className="flex items-center gap-1"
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
                  className="group -mx-0.5 flex items-center justify-center px-1.5 py-3"
                >
                  <span
                    className={cn(
                      "h-1 w-7 rounded-pill transition-colors",
                      selected
                        ? "bg-foreground"
                        : "bg-border group-hover:bg-muted-foreground",
                    )}
                  />
                </button>
              );
            })}
          </div>
        )}

        <figure className="flex w-full flex-col items-center gap-5">
          <blockquote className="font-display text-xl leading-snug tracking-tight text-foreground md:text-2xl">
            {active.body}
          </blockquote>
          <figcaption className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-3 text-left">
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
            </div>
            <a
              href={moreHref}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "menu", size: "default" })}
            >
              View more reviews
              <ArrowUpRightIcon className="size-4" strokeWidth={2.25} />
            </a>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}
