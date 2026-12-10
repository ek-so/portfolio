import * as React from "react";
import { cn } from "@/lib/utils";

export type ExperienceItem = {
  company: string;
  role: string;
  dates: string;
  description: string;
};

type ExperienceProps = {
  items: readonly ExperienceItem[];
  className?: string;
};

/**
 * Timeline with all copy to the right of a center line.
 * Track starts at the first node (not above) and fills on scroll.
 */
export function Experience({ items, className }: ExperienceProps) {
  const listRef = React.useRef<HTMLOListElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const nodeRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [progress, setProgress] = React.useState(0);
  const [activeCount, setActiveCount] = React.useState(0);
  const [trackBox, setTrackBox] = React.useState({ top: 0, height: 0 });

  React.useEffect(() => {
    const list = listRef.current;
    if (!list || items.length === 0) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let frame = 0;

    const layoutTrack = () => {
      const first = nodeRefs.current[0];
      const last = nodeRefs.current[items.length - 1];
      if (!first || !last) return;

      const listRect = list.getBoundingClientRect();
      const firstRect = first.getBoundingClientRect();
      const lastRect = last.getBoundingClientRect();
      const top = firstRect.top + firstRect.height / 2 - listRect.top;
      const bottom = lastRect.top + lastRect.height / 2 - listRect.top;
      setTrackBox({ top, height: Math.max(0, bottom - top) });
    };

    const updateProgress = () => {
      frame = 0;
      layoutTrack();

      const track = trackRef.current;
      if (!track) return;

      const trackRect = track.getBoundingClientRect();
      const trackTop = trackRect.top + window.scrollY;
      const trackHeight = track.offsetHeight || 1;
      const probe = window.scrollY + window.innerHeight * 0.35;
      const next = Math.min(1, Math.max(0, (probe - trackTop) / trackHeight));
      setProgress(next);

      let reached = 0;
      for (const node of nodeRefs.current) {
        if (!node) continue;
        const nodeCenter =
          node.getBoundingClientRect().top +
          window.scrollY +
          node.offsetHeight / 2;
        if (probe >= nodeCenter) reached += 1;
      }
      setActiveCount(reached);
    };

    const onScrollOrResize = () => {
      if (reduceMotion) {
        layoutTrack();
        setProgress(1);
        setActiveCount(items.length);
        return;
      }
      if (frame) return;
      frame = window.requestAnimationFrame(updateProgress);
    };

    onScrollOrResize();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [items.length]);

  if (items.length === 0) return null;

  return (
    <div className={cn("relative w-full", className)}>
      <ol ref={listRef} className="relative flex flex-col gap-12 md:gap-16">
        {/* Track: first circle → last circle only */}
        <div
          ref={trackRef}
          className="pointer-events-none absolute left-4 w-px bg-border md:left-1/2 md:-translate-x-1/2"
          style={{ top: trackBox.top, height: trackBox.height }}
          aria-hidden="true"
        >
          <div
            className="absolute inset-x-0 top-0 h-full origin-top bg-foreground transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
            style={{ transform: `scaleY(${progress})` }}
          />
        </div>

        {items.map((item, i) => {
          const active = i < activeCount;
          return (
            <li
              key={`${item.company}-${item.dates}-${i}`}
              className="relative grid grid-cols-1 md:grid-cols-2"
            >
              {/* Empty left half — keeps the line centered */}
              <div className="hidden md:block" aria-hidden="true" />

              <div className="relative pl-10 md:pl-10">
                <span
                  ref={(el) => {
                    nodeRefs.current[i] = el;
                  }}
                  className={cn(
                    "absolute top-1.5 left-4 size-2.5 -translate-x-1/2 rounded-full border-2 transition-colors duration-300 md:left-0 md:-translate-x-1/2",
                    active
                      ? "border-foreground bg-foreground"
                      : "border-border bg-background",
                  )}
                  aria-hidden="true"
                />

                <p
                  className={cn(
                    "font-mono text-xs tracking-[0.08em] uppercase transition-colors duration-300",
                    active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {item.dates}
                </p>
                <h3 className="mt-2 font-display text-xl font-medium tracking-tight text-foreground md:text-2xl">
                  {item.company}
                </h3>
                <p className="mt-1 text-sm text-ink-subtle">{item.role}</p>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
                  {item.description}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
