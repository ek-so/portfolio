import * as React from "react";
import { setPagePull } from "@/lib/page-pull";

/** Card pull / gather range (px). */
const MAX_PULL = 96;
/** Page content shift is the same curve, lower cap. */
const PAGE_SHIFT = 72;
/** ~offset = pull * 0.5 with extra taper. */
const GAIN = 0.5;
const STIFFNESS = 350;
const DAMPING = 30;
const REST_PX = 0.45;
const REST_VEL = 14;
const GESTURE_GAP_MS = 70;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function wheelDeltaY(event: WheelEvent): number {
  let dy = event.deltaY;
  if (event.deltaMode === 1) dy *= 16;
  if (event.deltaMode === 2) dy *= window.innerHeight;
  return dy;
}

function atPageTop(): boolean {
  return Math.max(0, window.scrollY) <= 2;
}

/**
 * Pull-to-refresh motion at the top (no refresh): page content rubber-bands
 * down; scatter cards follow the same pull value. Header stays outside.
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
    root.style.overscrollBehaviorY = "none";

    let offset = 0;
    let velocity = 0;
    let touchStartY = 0;
    let springFrame = 0;
    let springing = false;
    let lastSpring = 0;
    let lastTs = 0;
    let lastMag = 0;
    let peakMag = 0;
    let coasting = false;

    function apply(value: number) {
      offset = Math.max(0, value);
      const pageY = offset * (PAGE_SHIFT / MAX_PULL);
      root!.style.transform =
        pageY > 0.4 ? `translate3d(0, ${pageY.toFixed(2)}px, 0)` : "";
      setPagePull(clamp(offset / MAX_PULL, 0, 1));
    }

    function stopSpring() {
      springing = false;
      cancelAnimationFrame(springFrame);
    }

    function startSpring() {
      if (springing) return;
      if (offset <= REST_PX && Math.abs(velocity) < REST_VEL) {
        velocity = 0;
        apply(0);
        return;
      }
      springing = true;
      lastSpring = performance.now();

      const step = (now: number) => {
        if (!springing) return;
        const dt = Math.min(0.032, (now - lastSpring) / 1000);
        lastSpring = now;
        const accel = -STIFFNESS * offset - DAMPING * velocity;
        velocity += accel * dt;
        let next = offset + velocity * dt;
        if (next <= 0) {
          next = 0;
          velocity = 0;
        }
        apply(next);
        if (offset <= REST_PX && Math.abs(velocity) < REST_VEL) {
          springing = false;
          velocity = 0;
          apply(0);
          return;
        }
        springFrame = requestAnimationFrame(step);
      };
      springFrame = requestAnimationFrame(step);
    }

    function stretch(force: number) {
      if (force <= 0) return;
      stopSpring();
      velocity = 0;
      const t = offset / MAX_PULL;
      const resist = Math.max(0.12, (1 - t) ** 2);
      apply(clamp(offset + force * GAIN * resist, 0, MAX_PULL));
    }

    function snapPullIfScrolled() {
      if (!atPageTop() && offset > 0) {
        stopSpring();
        velocity = 0;
        coasting = false;
        apply(0);
      }
    }

    function onWheel(event: WheelEvent) {
      snapPullIfScrolled();
      if (!atPageTop()) return;

      const dy = wheelDeltaY(event);
      // Block native rubber-band so it doesn't stack on our pull.
      if (dy < 0) event.preventDefault();

      const now = performance.now();
      const dt = lastTs === 0 ? 0 : now - lastTs;
      lastTs = now;

      if (dy >= 0) {
        coasting = false;
        peakMag = 0;
        lastMag = 0;
        if (offset > 0) startSpring();
        return;
      }

      const mag = -dy;
      const fresh = dt > GESTURE_GAP_MS || lastMag === 0;
      if (fresh) {
        coasting = false;
        peakMag = mag;
        lastMag = mag;
        stretch(mag);
        startSpring();
        return;
      }

      peakMag = Math.max(peakMag, mag);
      const slowing = mag < lastMag * 0.9 || mag < peakMag * 0.75;
      lastMag = mag;

      if (coasting || slowing) {
        coasting = true;
        if (offset > 0) startSpring();
        return;
      }

      stretch(mag);
    }

    function onTouchStart(event: TouchEvent) {
      touchStartY = event.touches[0]?.clientY ?? 0;
      stopSpring();
      velocity = 0;
      coasting = false;
      peakMag = 0;
      lastMag = 0;
    }

    function onTouchMove(event: TouchEvent) {
      if (!atPageTop()) return;
      const y = event.touches[0]?.clientY ?? 0;
      const delta = y - touchStartY;
      touchStartY = y;
      if (delta > 0 || offset > 0) {
        event.preventDefault();
      }
      if (delta > 0) stretch(delta);
    }

    function onTouchEnd() {
      startSpring();
    }

    window.addEventListener("scroll", snapPullIfScrolled, { passive: true });
    window.addEventListener("scrollend", snapPullIfScrolled);
    window.addEventListener("wheel", onWheel, {
      passive: false,
      capture: true,
    });
    window.addEventListener("touchstart", onTouchStart, {
      passive: true,
      capture: true,
    });
    window.addEventListener("touchmove", onTouchMove, {
      passive: false,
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
      stopSpring();
      window.removeEventListener("scroll", snapPullIfScrolled);
      window.removeEventListener("scrollend", snapPullIfScrolled);
      window.removeEventListener("wheel", onWheel, true);
      window.removeEventListener("touchstart", onTouchStart, true);
      window.removeEventListener("touchmove", onTouchMove, true);
      window.removeEventListener("touchend", onTouchEnd, true);
      window.removeEventListener("touchcancel", onTouchEnd, true);
      root.style.transform = "";
      root.style.overscrollBehaviorY = "";
      setPagePull(0);
      html.style.overscrollBehaviorY = prevHtml;
      body.style.overscrollBehaviorY = prevBody;
    };
  }, []);

  return null;
}
