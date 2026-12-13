import * as React from "react";

/**
 * Gradient stop pushed down by the footer bounce lift (`--footer-lift`), so
 * masks and fade stay put on screen while the text rises through them.
 */
function at(percent: number): string {
  return `calc(${percent}% + var(--footer-lift, 0px))`;
}

const SHARP_MASK = `linear-gradient(to bottom, #000 0%, #000 ${at(42)}, transparent ${at(72)})`;

const BLUR_LAYERS = [
  {
    blur: 4,
    mask: `linear-gradient(to bottom, transparent ${at(28)}, #000 ${at(48)}, #000 ${at(70)}, transparent ${at(90)})`,
  },
  {
    blur: 12,
    mask: `linear-gradient(to bottom, transparent ${at(50)}, #000 ${at(70)}, #000 ${at(90)}, transparent ${at(100)})`,
  },
  {
    blur: 24,
    mask: `linear-gradient(to bottom, transparent ${at(68)}, #000 ${at(85)}, #000 ${at(100)})`,
  },
] as const;

const LABEL = "Kate Sosedova";
const MAX_BLUR = 24;
/** Blur overlay extent — ≥ 2× max blur; pad matches so text origin stays put. */
const N = MAX_BLUR * 3;
/**
 * Pure white → transparent text fill. Top stays #fff; blur layers share the
 * same falloff so they never grey the top.
 */
const TEXT_FADE = `linear-gradient(to bottom, #fff 0%, #fff ${at(35)}, rgba(255, 255, 255, 0) ${at(100)})`;
/**
 * Nudge baseline past the block bottom (~28% of cap height: prior ~20% + another
 * ~8%) so more of the faded bottom is cropped by the footer edge.
 */
const CROP_NUDGE = 0.28;

type Fit = {
  fontSize: number;
  ascent: number;
  emAscent: number;
  capHeight: number;
  /** Canvas actualBoundingBoxLeft — origin left = leftBearing (ink at 0). */
  leftBearing: number;
};

const textFillStyle: React.CSSProperties = {
  backgroundImage: TEXT_FADE,
  backgroundSize: "100% 100%",
  backgroundRepeat: "no-repeat",
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

/**
 * Oversized footer name: ink-fit to content width, sharp text fixed in place,
 * blur as absolute overlays that extend beyond the text box (inset −N / pad N)
 * so bloom isn’t clipped. Only the dark footer’s bottom edge may crop.
 */
export function FooterWordmark() {
  const widthRef = React.useRef<HTMLDivElement>(null);
  const measureRef = React.useRef<HTMLSpanElement>(null);
  const [fit, setFit] = React.useState<Fit | undefined>();

  React.useEffect(() => {
    const widthEl = widthRef.current;
    const measure = measureRef.current;
    if (!widthEl || !measure) return;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fontFor = (sizePx: number) => {
      const cs = getComputedStyle(measure);
      return `${cs.fontStyle} ${cs.fontWeight} ${sizePx}px ${cs.fontFamily}`;
    };

    const compute = () => {
      const targetWidth = widthEl.clientWidth;
      if (targetWidth <= 0) return;

      const probe = 100;
      measure.style.fontSize = `${probe}px`;
      ctx.font = fontFor(probe);
      const probeMetrics = ctx.measureText(LABEL);
      const probeInk =
        probeMetrics.actualBoundingBoxLeft +
        probeMetrics.actualBoundingBoxRight;
      if (!(probeInk > 0)) return;

      const fontSize = (targetWidth / probeInk) * probe;
      ctx.font = fontFor(fontSize);
      const metrics = ctx.measureText(LABEL);
      const ascent = metrics.actualBoundingBoxAscent;
      const emAscent = metrics.fontBoundingBoxAscent || ascent;
      const leftBearing = metrics.actualBoundingBoxLeft;
      const capHeight = ascent;

      if (!(fontSize > 0) || !(ascent > 0)) return;
      setFit({ fontSize, ascent, emAscent, capHeight, leftBearing });
    };

    let cancelled = false;
    const run = () => {
      if (cancelled) return;
      compute();
    };

    void document.fonts.ready.then(run);
    run();

    const ro = new ResizeObserver(run);
    ro.observe(widthEl);
    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, []);

  const nudge = fit ? fit.capHeight * CROP_NUDGE : 0;
  const boxHeight = fit ? fit.ascent - nudge : undefined;
  const fontSize = fit ? `${fit.fontSize}px` : undefined;
  // Sharp text origin: ink left at content 0, baseline at ascent from box top
  // (nudge past the box bottom → footer crops only there).
  const textLeft = fit ? fit.leftBearing : 0;
  const textTop = fit ? fit.ascent - fit.emAscent : 0;

  return (
    <div
      ref={widthRef}
      className="relative w-full"
      style={{
        height: boxHeight ? `${boxHeight}px` : "clamp(5rem, 14vw, 9rem)",
        // Must stay visible so blur overlays can paint outside the text box.
        overflow: "visible",
      }}
    >
      <span
        ref={measureRef}
        className="pointer-events-none absolute top-0 left-0 font-display leading-none font-medium tracking-[-0.04em] whitespace-nowrap opacity-0"
      >
        {LABEL}
      </span>

      {/* Sharp layer — exact text bounds; mask/clip sized to the text itself. */}
      <p
        className="pointer-events-none absolute m-0 text-left font-display leading-none font-medium tracking-[-0.04em] whitespace-nowrap"
        style={{
          left: textLeft,
          top: textTop,
          fontSize,
          WebkitMaskImage: SHARP_MASK,
          maskImage: SHARP_MASK,
          ...textFillStyle,
        }}
        aria-hidden="true"
      >
        {LABEL}
      </p>

      {/*
        Blur overlays: same text origin, but the wrapper uses inset −N + padding N
        so the filter bloom has room. Mask + background-clip stay on the inner
        text-sized <p> (not the extended wrapper) so bands stay aligned and the
        extended box isn’t itself a clip edge. No overflow/clip on wrappers.
      */}
      {BLUR_LAYERS.map(({ blur, mask }) => (
        <div
          key={blur}
          className="pointer-events-none absolute"
          style={{
            left: textLeft - N,
            top: textTop - N,
            padding: N,
            overflow: "visible",
            filter: `blur(${blur}px)`,
          }}
          aria-hidden="true"
        >
          <p
            className="m-0 text-left font-display leading-none font-medium tracking-[-0.04em] whitespace-nowrap"
            style={{
              fontSize,
              WebkitMaskImage: mask,
              maskImage: mask,
              ...textFillStyle,
            }}
          >
            {LABEL}
          </p>
        </div>
      ))}
    </div>
  );
}
