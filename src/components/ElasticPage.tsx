import * as React from "react";
import { setPagePull } from "@/lib/page-pull";

const MAX_PULL = 100;
const GAIN = 0.55;
const RETURN_MS = 55;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

function wheelDeltaY(event: WheelEvent): number {
  let dy = event.deltaY;
  if (event.deltaMode === 1) dy *= 16;
  if (event.deltaMode === 2) dy *= window.innerHeight;
  return dy;
}

/**
 * Pull stretches the page; return starts immediately (no pause).
 */
export function ElasticPage() {
  React.useEffect(() => {
    const root = document.getElementById("page-elastic");
    if (!root) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overscrollBehaviorY;
    const prevBody = body.style.overscrollBehaviorY;
    html.style.overscrollBehaviorY = "none";
    body.style.overscrollBehaviorY = "none";

    let offset = 0;
    let touchStartY = 0;
    let returnFrame = 0;
    let returning = false;

    function apply(value: number) {
      offset = value;
      root!.style.transform =
        offset > 0.4 ? `translate3d(0, ${offset.toFixed(2)}px, 0)` : "";
      setPagePull(clamp(offset / MAX_PULL, 0, 1));
    }

    function startReturn() {
      cancelAnimationFrame(returnFrame);
      if (offset <= 0.4) {
        returning = false;
        apply(0);
        return;
      }
      returning = true;
      const from = offset;
      const t0 = performance.now();

      const step = (now: number) => {
        if (!returning) return;
        const t = clamp((now - t0) / RETURN_MS, 0, 1);
        apply(from * (1 - easeOutCubic(t)));
        if (t < 1) {
          returnFrame = requestAnimationFrame(step);
        } else {
          returning = false;
          apply(0);
        }
      };
      returnFrame = requestAnimationFrame(step);
    }

    function stretch(force: number) {
      if (force <= 0) return;
      returning = false;
      cancelAnimationFrame(returnFrame);
      const resist = Math.max(0.12, (1 - offset / MAX_PULL) ** 2);
      apply(clamp(offset + force * resist, 0, MAX_PULL));
      startReturn();
    }

    function onWheel(event: WheelEvent) {
      if (window.scrollY > 2) {
        if (offset > 0) {
          returning = false;
          cancelAnimationFrame(returnFrame);
          apply(0);
        }
        return;
      }
      const dy = wheelDeltaY(event);
      if (dy < 0) stretch(-dy * GAIN);
      else if (offset > 0) startReturn();
    }

    function onTouchStart(event: TouchEvent) {
      touchStartY = event.touches[0]?.clientY ?? 0;
      returning = false;
      cancelAnimationFrame(returnFrame);
    }

    function onTouchMove(event: TouchEvent) {
      if (window.scrollY > 2) return;
      const y = event.touches[0]?.clientY ?? 0;
      const delta = y - touchStartY;
      touchStartY = y;
      if (delta > 0) stretch(delta * GAIN);
    }

    function onTouchEnd() {
      startReturn();
    }

    window.addEventListener("wheel", onWheel, { passive: true, capture: true });
    window.addEventListener("touchstart", onTouchStart, {
      passive: true,
      capture: true,
    });
    window.addEventListener("touchmove", onTouchMove, {
      passive: true,
      capture: true,
    });
    window.addEventListener("touchend", onTouchEnd, {
      passive: true,
      capture: true,
    });
    window.addEventListener("touchcancel", onTouchEnd, {
      passive: true,
      capture: true,
    });

    return () => {
      returning = false;
      cancelAnimationFrame(returnFrame);
      window.removeEventListener("wheel", onWheel, true);
      window.removeEventListener("touchstart", onTouchStart, true);
      window.removeEventListener("touchmove", onTouchMove, true);
      window.removeEventListener("touchend", onTouchEnd, true);
      window.removeEventListener("touchcancel", onTouchEnd, true);
      root.style.transform = "";
      setPagePull(0);
      html.style.overscrollBehaviorY = prevHtml;
      body.style.overscrollBehaviorY = prevBody;
    };
  }, []);

  return null;
}
