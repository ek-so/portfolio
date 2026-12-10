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
 * Prototype: three measure columns, no outer box.
 * Hover shows Figma ↔. Click expands that column (pushes right) and fades
 * the review in inside it — one at a time.
 */
export function ReviewsMeasure({ reviews, className }: ReviewsMeasureProps) {
  const count = reviews.length;
  const [index, setIndex] = React.useState(0);
  const [expanded, setExpanded] = React.useState<number | null>(null);
  const [textVisible, setTextVisible] = React.useState(false);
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
    if (expanded === null) {
      setTextVisible(false);
      return;
    }

    if (reduceMotion) {
      setTextVisible(true);
      return;
    }

    setTextVisible(false);
    const id = window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setTextVisible(true));
    });
    return () => window.cancelAnimationFrame(id);
  }, [expanded, index, reduceMotion]);

  if (count === 0) return null;

  const active = reviews[index]!;

  function onColumnClick(column: number) {
    const alreadyOpen = expanded === column;
    setExpanded(column);
    if (count < 2) return;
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
        className="flex min-h-[22rem] w-full md:min-h-[26rem]"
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

              {isExpanded && (
                <figure
                  key={`${column}-${index}`}
                  className={cn(
                    "flex h-full min-w-0 flex-col justify-center gap-5 overflow-hidden px-5 py-6 text-left md:gap-6 md:px-8 md:py-10",
                    reduceMotion
                      ? "opacity-100"
                      : "transition-opacity duration-500 ease-out",
                    textVisible ? "opacity-100" : "opacity-0",
                  )}
                >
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

        {expanded === null && (
          <div className="min-w-0 flex-1" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
