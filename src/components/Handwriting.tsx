import * as React from "react";
import caveat from "tegaki/fonts/caveat";
import { TegakiRenderer, type TegakiRendererHandle } from "tegaki/react";

import { cn } from "@/lib/utils";

type HandwritingProps = {
  text: string;
  as?: "p" | "h2" | "div";
  className?: string;
};

/** Starts paused; the observer below writes it out each time it enters view. */
const TIME = { mode: "uncontrolled", playing: false, delay: 0.2, speed: 1.6 } as const;

/**
 * Text written by hand, stroke by stroke (Tegaki, Caveat), over real selectable
 * text. Rewrites every time it scrolls into view and wipes once out of view.
 * Ink follows the text colour; set the size with a font-size class.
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
      reducedMotion="user"
      className={cn("leading-none tracking-normal", className)}
    >
      {text}
    </TegakiRenderer>
  );
}
