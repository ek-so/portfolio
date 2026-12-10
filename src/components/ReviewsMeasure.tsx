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

const COLUMNS = 3;

/**
 * Prototype: one rounded frame — three left measure columns + one large review area.
 * Hover a column for a Figma ↔ arrow and widen bounce; click expands that column
 * (accordion) and reveals the next review card one at a time in the large area.
 */
export function ReviewsMeasure({ reviews, className }: ReviewsMeasureProps) {
  const count = reviews.length;
  const [index, setIndex] = React.useState(0);
  const [expanded, setExpanded] = React.useState<number | null>(null);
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

  const active = reviews[index]!;

  function onColumnClick(column: number) {
    setExpanded(column);
    if (count < 2) return;
    setIndex((value) => (value + 1) % count);
  }

  const spring = reduceMotion
    ? "transition-none"
    : "transition-[flex-grow,width,transform] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]";

  return (
    <div className={cn("w-full", className)}>
      <div className="flex min-h-[22rem] w-full overflow-hidden rounded-3xl border border-border md:min-h-[26rem]">
        {/* Three equal measure columns (~1/4 of frame) */}
        <div
          className="flex w-[min(30%,13rem)] shrink-0"
          role="group"
          aria-label="Review measures"
        >
          {Array.from({ length: COLUMNS }, (_, column) => {
            const isExpanded = expanded === column;

            return (
              <button
                key={column}
                type="button"
                onClick={() => onColumnClick(column)}
                aria-expanded={isExpanded}
                aria-label={`Expand measure ${column + 1} and show next review`}
                className={cn(
                  "group relative flex h-full min-h-[22rem] items-center justify-center outline-none md:min-h-[26rem]",
                  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                  spring,
                  isExpanded ? "flex-[2.2]" : "flex-1 hover:flex-[1.35]",
                )}
              >
                {/* Per-block vertical line — edge-to-edge inside the block (no center mark) */}
                <span
                  aria-hidden="true"
                  className="absolute inset-y-0 right-0 w-px bg-border"
                />

                {/* Figma ↔ measurement arrow on hover / expanded */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute top-1/2 left-1/2 z-10 flex w-[calc(100%-0.75rem)] max-w-14 -translate-x-1/2 -translate-y-1/2 items-center",
                    isExpanded
                      ? "opacity-100"
                      : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
                    reduceMotion
                      ? "transition-none"
                      : "transition-opacity duration-200 ease-out",
                  )}
                >
                  <span className="size-0 border-y-[3px] border-r-[5px] border-y-transparent border-r-foreground/55" />
                  <span className="h-px flex-1 bg-foreground/45" />
                  <span className="size-0 border-y-[3px] border-l-[5px] border-y-transparent border-l-foreground/55" />
                </span>
              </button>
            );
          })}
        </div>

        {/* Large review area — only one card visible */}
        <div className="relative min-w-0 flex-1">
          <figure
            key={index}
            className="flex h-full flex-col justify-center gap-5 p-6 md:gap-6 md:p-10"
          >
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
    </div>
  );
}
