import * as React from "react";
import { cn } from "@/lib/utils";

export type ExperienceItem = {
  company: string;
  /** Company site URL from Framer; `#` placeholder when unknown. */
  href: string;
  role: string;
  dates: string;
  description: string;
};

export type ExperienceLanguage = {
  name: string;
  flagSrc: string;
};

const companyLinkClass =
  "link-text transition-colors hover:text-ink-subtle";

type ExperienceProps = {
  items: readonly ExperienceItem[];
  /** Shown under the title; fades out while scrolling the section. */
  languages?: readonly ExperienceLanguage[];
  eyebrow?: string;
  title?: string;
  className?: string;
};

/**
 * 12-col layout: header left half (6), entries right half (6).
 * Timeline + squares sit on the horizontal center; fills on scroll.
 * “Experience” eyebrow top aligns with the first years label.
 */
export function Experience({
  items,
  languages,
  eyebrow = "Experience",
  title = "Where I worked",
  className,
}: ExperienceProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);
  const eyebrowRef = React.useRef<HTMLParagraphElement>(null);
  const yearsRef = React.useRef<HTMLParagraphElement>(null);
  const nodeRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [progress, setProgress] = React.useState(0);
  const [languageOpacity, setLanguageOpacity] = React.useState(1);
  const [activeCount, setActiveCount] = React.useState(0);
  const [trackBox, setTrackBox] = React.useState({ top: 0, height: 0 });

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || items.length === 0) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let frame = 0;

    const layoutTrack = () => {
      const first = nodeRefs.current[0];
      const last = nodeRefs.current[items.length - 1];
      if (!first || !last) return;

      const rootRect = root.getBoundingClientRect();
      const firstRect = first.getBoundingClientRect();
      const lastRect = last.getBoundingClientRect();
      const top = firstRect.top + firstRect.height / 2 - rootRect.top;
      const bottom = lastRect.top + lastRect.height / 2 - rootRect.top;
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
      const sectionEl =
        (root.closest("section") as HTMLElement | null) ?? root;
      const sectionTop =
        sectionEl.getBoundingClientRect().top + window.scrollY;
      // Start once the section is ~1/4 into the viewport (top at 75% down).
      // Stretch the range past the track length so fill advances more gradually.
      const start = sectionTop - window.innerHeight * 0.75;
      const end = start + trackHeight * 1.65;
      const next = Math.min(
        1,
        Math.max(0, (window.scrollY - start) / Math.max(1, end - start)),
      );
      setProgress(next);

      // Languages: fully visible as the heading enters, fade out over ~¼ viewport
      // of scroll past the sticky-header line (much shorter than the timeline).
      const rootStyles = getComputedStyle(document.documentElement);
      const headerH =
        Number.parseFloat(rootStyles.getPropertyValue("--site-header-height")) ||
        72;
      const stickyGap =
        Number.parseFloat(
          rootStyles.getPropertyValue("--sticky-gap-below-menu"),
        ) || 48;
      const langFadeStart = sectionTop - (headerH + stickyGap);
      const langFadeEnd = langFadeStart + window.innerHeight * 0.25;
      const langT = Math.min(
        1,
        Math.max(
          0,
          (window.scrollY - langFadeStart) /
            Math.max(1, langFadeEnd - langFadeStart),
        ),
      );
      setLanguageOpacity(1 - langT);

      const probe = trackTop + next * trackHeight;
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
        setLanguageOpacity(1);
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
    <div
      ref={rootRef}
      className={cn(
        "relative grid w-full grid-cols-1 items-start gap-10 md:grid-cols-12 md:gap-0",
        className,
      )}
    >
      {/* Left half — sticky within this section only (not viewport-fixed) */}
      <div className="min-w-0 space-y-3 md:sticky md:top-[calc(var(--site-header-height)+var(--sticky-gap-below-menu))] md:col-span-6 md:self-start md:pr-10">
        <p
          ref={eyebrowRef}
          className="text-mono-caps text-muted-foreground"
        >
          {eyebrow}
        </p>
        {title && (
          <h2 className="text-h1 text-pretty text-foreground">{title}</h2>
        )}
        {languages && languages.length > 0 ? (
          <ul
            className="mt-4 flex flex-col gap-2"
            style={{ opacity: languageOpacity }}
            aria-hidden={languageOpacity < 0.05}
          >
            {languages.map((lang) => (
              <li
                key={lang.name}
                className="text-body-accent inline-flex items-center gap-2 text-ink-subtle/80"
              >
                <span
                  className="inline-flex h-3 w-4 shrink-0 overflow-hidden rounded-[2px] ring-1 ring-border/60"
                  aria-hidden="true"
                >
                  <img
                    src={lang.flagSrc}
                    alt=""
                    width={16}
                    height={12}
                    className="size-full object-cover"
                    loading="lazy"
                  />
                </span>
                {lang.name}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {/* Center line: first square → last */}
      <div
        ref={trackRef}
        className="pointer-events-none absolute left-4 w-[1.5px] bg-border md:left-1/2 md:-translate-x-1/2"
        style={{ top: trackBox.top, height: trackBox.height }}
        aria-hidden="true"
      >
        <div
          className="absolute inset-x-0 top-0 h-full origin-top bg-foreground transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `scaleY(${progress})` }}
        />
      </div>

      {/* Right half — entries start just right of the center line */}
      <ol className="relative flex flex-col gap-12 md:col-span-6 md:gap-16">
        {items.map((item, i) => {
          const active = i < activeCount;
          return (
            <li
              key={`${item.company}-${item.dates}-${i}`}
              className="relative pl-10 md:pl-12"
            >
              <span
                ref={(el) => {
                  nodeRefs.current[i] = el;
                }}
                className={cn(
                  "absolute top-[0.2rem] left-4 size-2.5 -translate-x-1/2 rounded-none border-[1.5px] transition-colors duration-300 md:left-0 md:-translate-x-1/2",
                  active
                    ? "border-foreground bg-foreground"
                    : "border-border bg-background",
                )}
                aria-hidden="true"
              />

              <p
                ref={i === 0 ? yearsRef : undefined}
                className={cn(
                  "text-mono-caps transition-colors duration-300",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {item.dates}
              </p>
              <h3 className="text-h3 mt-2 text-foreground">
                <a
                  href={item.href}
                  {...(item.href !== "#"
                    ? { target: "_blank" as const, rel: "noreferrer" }
                    : {})}
                  className={companyLinkClass}
                >
                  {item.company}
                </a>
              </h3>
              <p className="text-description mt-1 text-muted-foreground">
                {item.role}
              </p>
              <p className="text-body mt-3 max-w-xl text-ink-subtle">
                {item.description}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
