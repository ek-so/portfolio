import * as React from "react";
import { setPagePull } from "@/lib/page-pull";

/** Card pull / gather range (px). */
const MAX_PULL = 96;
/** Page content shift — clearly visible 60–80px. */
const PAGE_SHIFT = 80;
/** Trackpad deltas accumulate to the cap on a normal swipe. */
const GAIN = 0.85;
const STIFFNESS = 350;
const DAMPING = 30;
const REST_PX = 0.45;
const REST_VEL = 14;
/** Finger-up / wheel-idle: spring home without waiting for inertia to die. */
const RELEASE_IDLE_MS = 90;
/** Consecutive decaying ticks after a real peak → trackpad inertia, not pull. */
const DECAY_STREAK = 4;
const GESTURE_GAP_MS = 140;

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
 *
 * Stretch while the user is still pulling (negative wheel at scrollY 0, or
 * touch down). Spring only on release — not on the first wheel tick, and not
 * on noisy intra-gesture magnitude dips. `overscroll-behavior-y: none` on
 * html/body (CSS + here) so native rubber-band does not swallow the gesture.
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
    let decayStreak = 0;
    let releaseTimer = 0;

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

    function clearReleaseTimer() {
      window.clearTimeout(releaseTimer);
      releaseTimer = 0;
    }

    function startSpring() {
      clearReleaseTimer();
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

    function armRelease() {
      clearReleaseTimer();
      releaseTimer = window.setTimeout(() => {
        if (offset > 0) startSpring();
      }, RELEASE_IDLE_MS);
    }

    function stretch(force: number) {
      if (force <= 0) return;
      stopSpring();
      velocity = 0;
      const t = offset / MAX_PULL;
      const resist = Math.max(0.18, (1 - t) ** 1.6);
      apply(clamp(offset + force * GAIN * resist, 0, MAX_PULL));
    }

    function snapPullIfScrolled() {
      if (!atPageTop() && offset > 0) {
        stopSpring();
        velocity = 0;
        decayStreak = 0;
        apply(0);
      }
    }

    function onWheel(event: WheelEvent) {
      snapPullIfScrolled();
      const dy = wheelDeltaY(event);

      if (!atPageTop()) {
        if (offset > 0) startSpring();
        return;
      }

      if (dy >= 0) {
        lastTs = performance.now();
        lastMag = 0;
        peakMag = 0;
        decayStreak = 0;
        if (offset > 0) startSpring();
        return;
      }

      // Two-finger swipe down / wheel up at the top — take the gesture
      // from Safari/Chrome native bounce.
      event.preventDefault();

      const mag = -dy;
      const now = performance.now();
      const dt = lastTs === 0 ? GESTURE_GAP_MS + 1 : now - lastTs;
      lastTs = now;

      const fresh = dt > GESTURE_GAP_MS || lastMag === 0;
      if (fresh) {
        decayStreak = 0;
        peakMag = mag;
        lastMag = mag;
        stretch(mag);
        armRelease();
        return;
      }

      peakMag = Math.max(peakMag, mag);
      if (mag < lastMag * 0.92) decayStreak += 1;
      else decayStreak = 0;
      lastMag = mag;

      // Inertia after a real pull: several decaying ticks well below peak.
      const inertia =
        offset > 12 &&
        decayStreak >= DECAY_STREAK &&
        mag < peakMag * 0.5;
      if (inertia) {
        startSpring();
        return;
      }

      stretch(mag);
      armRelease();
    }

    function onTouchStart(event: TouchEvent) {
      touchStartY = event.touches[0]?.clientY ?? 0;
      stopSpring();
      velocity = 0;
      decayStreak = 0;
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
      if (delta > 0) {
        stretch(delta);
        clearReleaseTimer();
      }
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
      clearReleaseTimer();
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
