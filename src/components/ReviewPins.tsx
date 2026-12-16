import * as React from "react";
import { XIcon } from "lucide-react";
import type { Review } from "@/components/ReviewsStories";
import { buttonVariants } from "@/components/ui/button";
import { reviewsMoreHref } from "@/data/home";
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

const PLACE_CLASS: Record<CardPlace, string> = {
  right: "top-0 left-[calc(100%+10px)]",
  left: "top-0 right-[calc(100%+10px)]",
  bottom: "top-[calc(100%+10px)] left-1/2 -translate-x-1/2",
  top: "bottom-[calc(100%+10px)] left-1/2 -translate-x-1/2",
};

type Point = { x: number; y: number };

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

/** Clamp a drag delta so the pin stays inside the section. */
function clampDelta(
  dx: number,
  dy: number,
  el: DOMRect,
  bounds: DOMRect,
): Point {
  const minLeft = Math.min(bounds.left, bounds.right - el.width);
  const maxLeft = Math.max(bounds.left, bounds.right - el.width);
  const minTop = Math.min(bounds.top, bounds.bottom - el.height);
  const maxTop = Math.max(bounds.top, bounds.bottom - el.height);

  const nextLeft = Math.min(maxLeft, Math.max(minLeft, el.left + dx));
  const nextTop = Math.min(maxTop, Math.max(minTop, el.top + dy));

  return { x: nextLeft - el.left, y: nextTop - el.top };
}

/**
 * Comment pins: hover scales; drag moves the avatar pin within the section;
 * click (no drag) opens the side card with a close control.
 */
export function ReviewPins({ reviews, className }: ReviewPinsProps) {
  const pins = reviews.slice(0, MAX_PINS);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const pinRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const offsetsRef = React.useRef<Point[]>(
    Array.from({ length: MAX_PINS }, () => ({ x: 0, y: 0 })),
  );
  const dragSession = React.useRef<{
    index: number;
    pointerId: number;
    start: Point;
    origin: Point;
    moved: boolean;
  } | null>(null);
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);
  const [offsets, setOffsets] = React.useState<Point[]>(() =>
    Array.from({ length: MAX_PINS }, () => ({ x: 0, y: 0 })),
  );
  const [draggingIndex, setDraggingIndex] = React.useState<number | null>(null);
  const [reduceMotion, setReduceMotion] = React.useState(false);

  const setOffsetAt = React.useCallback((index: number, next: Point) => {
    offsetsRef.current[index] = next;
    setOffsets((prev) => {
      const copy = prev.slice();
      copy[index] = next;
      return copy;
    });
  }, []);

  useCloseOnScroll(
    openIndex !== null && draggingIndex === null,
    () => setOpenIndex(null),
  );

  React.useEffect(() => {
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduceMotion(motionMq.matches);
    syncMotion();
    motionMq.addEventListener("change", syncMotion);
    return () => motionMq.removeEventListener("change", syncMotion);
  }, []);

  React.useEffect(() => {
    if (openIndex === null) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenIndex(null);
    };
    const onPointer = (event: PointerEvent) => {
      if (dragSession.current) return;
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

  const onPinPointerDown = (
    index: number,
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    if (event.button !== 0) return;

    const session = {
      index,
      pointerId: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      origin: offsetsRef.current[index] ?? { x: 0, y: 0 },
      moved: false,
    };
    dragSession.current = session;
    event.currentTarget.setPointerCapture(event.pointerId);

    const onMove = (moveEvent: PointerEvent) => {
      if (moveEvent.pointerId !== session.pointerId) return;

      const dx = moveEvent.clientX - session.start.x;
      const dy = moveEvent.clientY - session.start.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        if (!session.moved) {
          session.moved = true;
          // Only mark dragging after real movement — avoids hover-scale flash on click.
          setDraggingIndex(index);
        }
      }
      if (!session.moved) return;

      const raw = {
        x: session.origin.x + dx,
        y: session.origin.y + dy,
      };

      const pinEl = pinRefs.current[session.index];
      const boundsEl =
        rootRef.current?.closest<HTMLElement>("#reviews") ?? rootRef.current;
      if (!pinEl || !boundsEl) {
        setOffsetAt(session.index, raw);
        return;
      }

      const current = offsetsRef.current[session.index] ?? { x: 0, y: 0 };
      const delta = clampDelta(
        raw.x - current.x,
        raw.y - current.y,
        pinEl.getBoundingClientRect(),
        boundsEl.getBoundingClientRect(),
      );
      setOffsetAt(session.index, {
        x: current.x + delta.x,
        y: current.y + delta.y,
      });
    };

    const onUp = (upEvent: PointerEvent) => {
      if (upEvent.pointerId !== session.pointerId) return;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);

      const { moved } = session;
      dragSession.current = null;
      setDraggingIndex(null);
      if (!moved) {
        setOpenIndex((current) => (current === index ? null : index));
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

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
        const dragging = draggingIndex === index;
        const offset = offsets[index] ?? { x: 0, y: 0 };
        const name = displayName(review);
        const initials = initialsFor(review);

        return (
          <div
            key={`${review.role}-${review.company}-${index}`}
            className={cn(
              "pointer-events-auto absolute overflow-visible",
              open || dragging ? "z-30" : "z-10",
            )}
            style={{
              left: slot.left,
              top: slot.top,
              transform: `translate(${offset.x}px, ${offset.y}px)`,
            }}
          >
            {/* Ref on the avatar chrome only — not the open card — for drag bounds. */}
            <div
              ref={(el) => {
                pinRefs.current[index] = el;
              }}
              className={cn(
                "review-pin-scale origin-center",
                !reduceMotion &&
                  "transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:scale-125",
                open && !reduceMotion && "scale-125",
              )}
            >
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`review-pin-card-${index}`}
                aria-label={`Review from ${name} at ${review.company}`}
                onPointerDown={(event) => onPinPointerDown(index, event)}
                onClick={(event) => {
                  // Open/close is handled on pointerup when it wasn’t a drag.
                  event.preventDefault();
                  event.stopPropagation();
                }}
                className={cn(
                  "review-pin relative block size-10 touch-none overflow-visible rounded-[50%_50%_50%_var(--radius-s)] border border-basic bg-fill-basic p-1 shadow-pill",
                  "outline-none transition-[box-shadow,border-color,background-color] duration-500 ease-out",
                  "focus-visible:ring-[3px] focus-visible:ring-dimmed/50",
                  open
                    ? /* Selected: invert chrome; keep resting (non-hover) shadow. */
                      "dark hover:border-basic hover:bg-fill-basic hover:shadow-pill"
                    : "hover:border-dimmed hover:bg-fill-basic hover:shadow-pill-hover",
                )}
              >
                {review.avatar ? (
                  <img
                    src={review.avatar}
                    alt=""
                    className="pointer-events-none size-full rounded-full object-cover"
                    draggable={false}
                  />
                ) : (
                  <span className="text-mono-caps pointer-events-none flex size-full items-center justify-center rounded-full bg-fill-muted text-subtle">
                    {initials}
                  </span>
                )}
              </button>
            </div>

            {open && (
              <div
                id={`review-pin-card-${index}`}
                role="dialog"
                aria-label={`Comment from ${name}`}
                className={cn(
                  "absolute z-50 w-[min(24rem,calc(100vw-2.5rem))] rounded-2xl border border-basic bg-fill-basic py-5 pr-5 pl-6 shadow-pill transition-[box-shadow,border-color,background-color] hover:border-dimmed hover:bg-fill-basic hover:shadow-pill-hover",
                  PLACE_CLASS[slot.card],
                )}
                onPointerDown={(event) => event.stopPropagation()}
              >
                <div className="relative pr-9">
                  <button
                    type="button"
                    aria-label="Close review"
                    onClick={() => setOpenIndex(null)}
                    className={cn(
                      buttonVariants({
                        variant: "ghost",
                        size: "icon-sm",
                      }),
                      "absolute top-0 right-0 z-10 shrink-0 cursor-pointer text-subdued",
                    )}
                  >
                    <XIcon className="size-4" strokeWidth={2.25} />
                  </button>
                  <p className="text-description-bold text-primary">{name}</p>
                  <p className="text-description text-subdued">
                    {review.company}
                  </p>
                  <p className="text-description mt-2 text-primary">
                    {review.body}
                  </p>
                  <a
                    href={reviewsMoreHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-text text-description-accent mt-3 inline-block cursor-pointer text-subdued"
                  >
                    Open on LinkedIn
                  </a>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
