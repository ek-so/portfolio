import * as React from "react";

const LAYERS = [
  {
    blur: 0,
    mask: "linear-gradient(to bottom, #000 0%, #000 40%, transparent 68%)",
  },
  {
    blur: 4,
    mask: "linear-gradient(to bottom, transparent 28%, #000 48%, #000 70%, transparent 90%)",
  },
  {
    blur: 12,
    mask: "linear-gradient(to bottom, transparent 50%, #000 70%, #000 90%, transparent 100%)",
  },
  {
    blur: 24,
    mask: "linear-gradient(to bottom, transparent 68%, #000 85%, #000 100%)",
  },
] as const;

const LABEL = "Kate Sosedova";
/** Fraction of glyph height kept visible above the crop. */
const VISIBLE = 0.78;

/**
 * Oversized footer name: title case, medium weight, fit-to-width,
 * progressive blur on the lower part with most of the letters showing.
 */
export function FooterWordmark() {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const measureRef = React.useRef<HTMLSpanElement>(null);
  const [fontSize, setFontSize] = React.useState<number | undefined>();

  React.useEffect(() => {
    const root = rootRef.current;
    const measure = measureRef.current;
    if (!root || !measure) return;

    const fit = () => {
      const width = root.clientWidth;
      if (width <= 0) return;
      const probe = 100;
      measure.style.fontSize = `${probe}px`;
      const textWidth = measure.getBoundingClientRect().width;
      if (textWidth <= 0) return;
      setFontSize((width / textWidth) * probe);
    };

    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={rootRef}
      // Span from the headline’s left inset out to the right frame rail.
      className="relative w-[calc(100%+var(--content-px))] overflow-hidden"
      style={{
        height: fontSize
          ? `${fontSize * VISIBLE}px`
          : "clamp(5rem, 14vw, 9rem)",
      }}
      aria-hidden="true"
    >
      <span
        ref={measureRef}
        className="pointer-events-none absolute top-0 left-0 font-display leading-none font-medium tracking-[-0.04em] whitespace-nowrap opacity-0"
      >
        {LABEL}
      </span>

      {LAYERS.map(({ blur, mask }) => (
        <p
          key={blur}
          className="pointer-events-none absolute inset-x-0 top-0 select-none text-left font-display leading-none font-medium tracking-[-0.04em] text-foreground/85 whitespace-nowrap"
          style={{
            fontSize: fontSize ? `${fontSize}px` : undefined,
            filter: `blur(${blur}px)`,
            WebkitMaskImage: mask,
            maskImage: mask,
          }}
        >
          {LABEL}
        </p>
      ))}
    </div>
  );
}
