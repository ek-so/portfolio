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
 * Prototype: three measure columns in one rounded frame.
 * Hover shows a Figma ↔ arrow (no widen bounce). Click expands that column
 * like a card, pushes columns to its right, and reveals one review inside it.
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
    const alreadyOpen = expanded === column;
    setExpanded(column);
    if (count < 2) return;
    // First open shows current; further clicks (or re-click) advance one at a time.
    if (alreadyOpen || expanded !== null) {
      setIndex((value) => (value + 1) % count);
    }
  }

  const spring = reduceMotion
    ? "transition-none"
    : "transition-[flex-grow,flex-basis,min-width] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]";

  return (
    <div className={cn("w-full", className)}>
      <div
        className="flex min-h-[22rem] w-full overflow-hidden rounded-3xl border border-border md:min-h-[26rem]"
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
              aria-label={
                isExpanded
                  ? `Show next review. Current: ${active.role} at ${active.company}`
                  : `Expand measure ${column + 1} and show review`
              }
              className={cn(
                "group relative flex min-h-[22rem] flex-col outline-none md:min-h-[26rem]",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                spring,
                isExpanded
                  ? "min-w-0 flex-[4] basis-0 items-stretch justify-center"
                  : "w-12 shrink-0 grow-0 basis-12 items-center justify-center md:w-14 md:basis-14",
              )}
            >
              {/* Per-block vertical line — full height at the block’s right edge */}
              <span
                aria-hidden="true"
                className="absolute inset-y-0 right-0 w-px bg-border"
              />

              {/* Figma ↔ on hover only — no width bounce */}
              {!isExpanded && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute top-1/2 left-1/2 z-10 flex w-[calc(100%-0.5rem)] -translate-x-1/2 -translate-y-1/2 items-center",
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
              )}

              {/* Review lives inside the expanded block only */}
              {isExpanded && (
                <figure className="flex h-full min-w-0 flex-col justify-center gap-5 overflow-hidden px-5 py-6 text-left md:gap-6 md:px-8 md:py-10">
                  <blockquote className="font-display text-lg leading-snug tracking-tight text-foreground md:text-xl lg:text-2xl">
                    {active.body}
                  </blockquote>
                  <figcaption className="flex items-center gap-3">
                    {active.avatar && (
                      <img
                        src={active.avatar}
                        alt=""
                        className="size-10 shrink-0 rounded-full object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground">
                        {active.role}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {active.company}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              )}
            </button>
          );
        })}

        {/* Trailing spacer so collapsed columns sit left and expansion pushes right */}
        {expanded === null && <div className="min-w-0 flex-1" aria-hidden="true" />}
      </div>
    </div>
  );
}
