import * as React from "react";
import { TegakiRenderer, type TegakiRendererHandle } from "tegaki/react";

import caveat from "@/assets/tegaki/caveat-latin-extended/bundle";
import { wobblePlugin } from "@/lib/tegaki-wobble";
import { cn } from "@/lib/utils";

type HandwritingProps = {
  text: string;
  as?: "p" | "h2" | "div";
  className?: string;
};

/** Starts paused; the observer below writes it out each time it enters view. */
const TIME = { mode: "uncontrolled", playing: false, delay: 0.1, speed: 2.8 } as const;

/** Matches Tegaki Studio Style → Effects / Rendering (seed, wobble, clip, segment). */
const SEED = 130;
const PLUGINS = [
  wobblePlugin({ amplitude: 3, frequency: 10, mode: "noise" }),
] as const;
const QUALITY = {
  clipText: 1,
  segmentSize: 2,
  smoothing: false,
} as const;

/**
 * Text written by hand, stroke by stroke (Tegaki, Caveat Latin Extended), over
 * real selectable text. Studio Style settings: wobble noise, seed 130, clip ×1,
 * no pressure/taper/glow; lh 0.8 / tracking −1px. Rewrites on scroll-in.
 */
export function Handwriting({ text, as = "p", className }: HandwritingProps) {
  const ref = React.useRef<TegakiRendererHandle>(null);

  React.useEffect(() => {
    const el = ref.current?.element;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      const engine = ref.current?.engine;
      if (!engine || !entry) return;
      if (entry.isIntersecting) {
        engine.restart();
      } else {
        engine.pause();
        engine.seek(0);
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <TegakiRenderer
      ref={ref}
      as={as}
      font={caveat}
      time={TIME}
      seed={SEED}
      plugins={PLUGINS}
      quality={QUALITY}
      pressure={0}
      reducedMotion="user"
      className={cn("leading-[0.8] tracking-[-1px]", className)}
    >
      {text}
    </TegakiRenderer>
  );
}
