import * as React from "react";
import { XIcon } from "lucide-react";
import type { Review } from "@/components/ReviewsStories";
import { useCloseOnScroll } from "@/lib/use-close-on-scroll";
import { cn } from "@/lib/utils";

/** First 5 reviews only — pin layout is authored for up to five. */
const MAX_PINS = 5;

type CardPlace = "right" | "left" | "bottom" | "top";

/**
 * Loose irregular ring around the centered heading + LinkedIn CTA — clear of
 * the text cluster and of the block edges. Card side opens inward so open
 * threads stay on-screen; section stays overflow-visible.
 */
const PIN_SLOTS: ReadonlyArray<{ left: string; top: string; card: CardPlace }> =
  [
    { left: "24%", top: "24%", card: "right" },
    { left: "72%", top: "20%", card: "left" },
    { left: "20%", top: "58%", card: "right" },
    { left: "78%", top: "50%", card: "left" },
    { left: "54%", top: "78%", card: "top" },
  ];

const RELATIVE_DATES = [
  "2 mo ago",
  "4 mo ago",
  "6 mo ago",
  "9 mo ago",
  "1 yr ago",
] as const;

const PLACE_CLASS: Record<CardPlace, string> = {
  right: "top-0 left-[calc(100%+10px)]",
  left: "top-0 right-[calc(100%+10px)]",
  bottom: "top-[calc(100%+10px)] left-1/2 -translate-x-1/2",
  top: "bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2",
};

type ReviewPinsProps = {
  reviews: readonly Review[];
  className?: string;
};

function initialsFor(review: Review): string {
  const source = review.company || review.role;
  const parts = source.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function displayName(review: Review): string {
  return review.role;
}

/**
 * Figma-style comment pins over the Kind words grid: teardrop avatar
 * markers open one thread card at a time (Esc / outside click / scroll to close).
 */
export function ReviewPins({ reviews, className }: ReviewPinsProps) {
  const pins = reviews.slice(0, MAX_PINS);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);
  const [reduceMotion, setReduceMotion] = React.useState(false);
  useCloseOnScroll(openIndex !== null, () => setOpenIndex(null));

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    if (openIndex === null) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenIndex(null);
    };
    const onPointer = (event: PointerEvent) => {
      const root = rootRef.current;
      if (!root) return;
      if (event.target instanceof Node && !root.contains(event.target)) {
        setOpenIndex(null);
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [openIndex]);

  if (pins.length === 0) return null;

  return (
    <div
      ref={rootRef}
      className={cn(
        /* Layer sits above Kind words copy; open pin/card is highest inside. */
        "pointer-events-none absolute inset-0 z-10 overflow-visible",
        className,
      )}
      data-review-pins=""
    >
      {pins.map((review, index) => {
        const slot = PIN_SLOTS[index] ?? PIN_SLOTS[0]!;
        const open = openIndex === index;
        const name = displayName(review);
        const when = RELATIVE_DATES[index] ?? RELATIVE_DATES[0];
        const initials = initialsFor(review);

        return (
          <div
            key={`${review.role}-${review.company}-${index}`}
            className={cn(
              "pointer-events-auto absolute overflow-visible",
              open ? "z-30" : "z-10",
            )}
            style={{ left: slot.left, top: slot.top }}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-controls={`review-pin-card-${index}`}
              aria-label={`Review from ${name} at ${review.company}`}
              onClick={(event) => {
                event.stopPropagation();
                setOpenIndex((current) => (current === index ? null : index));
              }}
              className={cn(
                "review-pin group relative block size-10 origin-bottom-left overflow-visible rounded-[50%_50%_50%_var(--radius-s)] bg-fill-basic p-0.5 shadow-pill",
                "outline-none focus-visible:ring-[3px] focus-visible:ring-outline-hover/50",
                !reduceMotion &&
                  "transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:scale-105",
                open && !reduceMotion && "-translate-y-0.5 scale-105",
              )}
            >
              {review.avatar ? (
                <img
                  src={review.avatar}
                  alt=""
                  className="size-full rounded-full object-cover"
                />
              ) : (
                <span className="text-mono-caps flex size-full items-center justify-center rounded-full bg-fill-muted text-subtle">
                  {initials}
                </span>
              )}
            </button>

            {open && (
              <div
                id={`review-pin-card-${index}`}
                role="dialog"
                aria-label={`Comment from ${name}`}
                className={cn(
                  "absolute z-50 w-[min(20rem,calc(100vw-2.5rem))] rounded-2xl border border-outline/70 bg-fill-basic p-3.5 shadow-float",
                  PLACE_CLASS[slot.card],
                )}
                onPointerDown={(event) => event.stopPropagation()}
              >
                <div className="flex items-start gap-2.5">
                  {review.avatar ? (
                    <img
                      src={review.avatar}
                      alt=""
                      className="size-8 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-mono-caps flex size-8 shrink-0 items-center justify-center rounded-full bg-fill-muted text-subtle">
                      {initials}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-description-bold text-primary">
                          {name}
                        </p>
                        <p className="text-caption text-muted">
                          {review.company}
                          <span className="text-outline"> · </span>
                          {when}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Close review"
                        onClick={() => setOpenIndex(null)}
                        className="shrink-0 rounded-pill p-1 text-muted outline-none hover:bg-fill-muted hover:text-primary focus-visible:ring-[3px] focus-visible:ring-outline-hover/50"
                      >
                        <XIcon className="size-3.5" strokeWidth={2.25} />
                      </button>
                    </div>
                    <p className="text-description mt-2 text-primary">
                      {review.body}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
