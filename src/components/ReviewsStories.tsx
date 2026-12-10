import * as React from "react";
import { ArrowUpRightIcon } from "lucide-react";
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
 * Centered review: numbered 01 | 02 | 03 | more switcher (Selected Work eyebrow style),
 * plain quote + author. “more” opens LinkedIn.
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

  const labelClass =
    "font-mono text-xs tracking-[0.08em] uppercase transition-colors";

  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-4xl flex-col items-center text-center md:max-w-5xl",
        className,
      )}
    >
      <div className="flex w-full flex-col items-center gap-8">
        <div
          className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2"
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
                  onClick={() => setIndex(i)}
                  className={cn(
                    labelClass,
                    "-mx-1 px-2.5 py-3",
                    selected
                      ? "font-semibold text-foreground"
                      : "font-normal text-muted-foreground hover:text-foreground",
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
              labelClass,
              "inline-flex items-center gap-1 text-muted-foreground hover:text-foreground",
            )}
          >
            more
            <ArrowUpRightIcon className="size-4" strokeWidth={2.25} />
          </a>
        </div>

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
