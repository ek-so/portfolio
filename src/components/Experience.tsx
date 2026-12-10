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
 * Centered timeline: company/header left, details right.
 * Scroll-driven foreground fill runs top → bottom on the center line.
 */
export function Experience({ items, className }: ExperienceProps) {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const nodeRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [progress, setProgress] = React.useState(0);
  const [activeCount, setActiveCount] = React.useState(0);

  React.useEffect(() => {
    const track = trackRef.current;
    if (!track || items.length === 0) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let frame = 0;

    const update = () => {
      frame = 0;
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
        setProgress(1);
        setActiveCount(items.length);
        return;
      }
      if (frame) return;
      frame = window.requestAnimationFrame(update);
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
      {/* Center track + scroll fill */}
      <div
        ref={trackRef}
        className="pointer-events-none absolute top-0 bottom-0 left-4 w-px bg-border md:left-1/2 md:-translate-x-1/2"
        aria-hidden="true"
      >
        <div
          className="absolute inset-x-0 top-0 h-full origin-top bg-foreground transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `scaleY(${progress})` }}
        />
      </div>

      <ol className="relative flex flex-col gap-12 md:gap-16">
        {items.map((item, i) => {
          const active = i < activeCount;
          return (
            <li
              key={`${item.company}-${item.dates}-${i}`}
              className="relative grid grid-cols-1 gap-4 pl-10 md:grid-cols-2 md:gap-12 md:pl-0"
            >
              <span
                ref={(el) => {
                  nodeRefs.current[i] = el;
                }}
                className={cn(
                  "absolute top-1.5 left-4 size-2.5 -translate-x-1/2 rounded-full border-2 transition-colors duration-300 md:left-1/2",
                  active
                    ? "border-foreground bg-foreground"
                    : "border-border bg-background",
                )}
                aria-hidden="true"
              />

              {/* Left — company / header */}
              <div className="md:pr-10 md:text-right">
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
              </div>

              {/* Right — details */}
              <div className="md:pl-10">
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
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
