import * as React from "react";

/** Wheel ticks closer than this belong to the same gesture (incl. inertia). */
const GESTURE_GAP_MS = 200;
/** Consecutive non-growing ticks that mark trackpad inertia. */
const FADING_MIN_TICKS = 4;
/** During inertia, a tick this much stronger than the tail is a fresh swipe. */
const SURGE_RATIO = 2;
const SURGE_MIN_DELTA = 8;
/** A swipe ramps up over its first ticks; don't read that as another swipe. */
const SURGE_MIN_INTERVAL_MS = 250;

function atPageTop(): boolean {
  return window.scrollY <= 1;
}

function atPageBottom(): boolean {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  return window.scrollY >= max - 1;
}

/**
 * Overscroll at the top: scrolling up past the top plays one CSS bounce
 * (`.is-bounce` in globals.css) — content dips, hero cards squeeze.
 * At the bottom, `.is-bounce-footer` lifts `.footer-lift`; the wordmark blur stays put.
 * Every scroll gesture → exactly one bounce.
 */
export function ElasticPage() {
  React.useEffect(() => {
    const el = document.getElementById("page-elastic");
    if (!el) return;
    const root: HTMLElement = el;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let firedThisGesture = false;
    let firedAt = 0;
    let lastWheelAt = 0;
    let lastDelta = 0;
    let fadingTicks = 0;
    /** Weakest |delta| of the current inertia tail; null when not in a tail. */
    let tail: number | null = null;
    let touchY = 0;

    function restartBounce(className: "is-bounce" | "is-bounce-footer"): void {
      if (root.classList.contains(className)) {
        root.classList.remove(className);
        void root.offsetWidth;
      }
      root.classList.add(className);
    }

    function bounceTop(): void {
      if (firedThisGesture) return;
      firedThisGesture = true;
      firedAt = performance.now();
      root.classList.remove("is-bounce-footer");
      restartBounce("is-bounce");
    }

    function bounceFooter(): void {
      if (firedThisGesture) return;
      firedThisGesture = true;
      firedAt = performance.now();
      root.classList.remove("is-bounce");
      restartBounce("is-bounce-footer");
    }

    function onAnimationEnd(event: AnimationEvent): void {
      if (event.animationName === "page-bounce") root.classList.remove("is-bounce");
      if (event.animationName === "footer-lift") root.classList.remove("is-bounce-footer");
    }

    function startGesture(): void {
      firedThisGesture = false;
      fadingTicks = 0;
      tail = null;
    }

    function onWheel(event: WheelEvent): void {
      const now = performance.now();
      const delta = event.deltaY;
      const size = Math.abs(delta);

      const gap = now - lastWheelAt > GESTURE_GAP_MS;
      const flipped = Math.sign(delta) !== Math.sign(lastDelta);
      const surged =
        tail !== null &&
        size >= SURGE_MIN_DELTA &&
        size >= tail * SURGE_RATIO &&
        now - firedAt > SURGE_MIN_INTERVAL_MS;

      if (gap || flipped || surged) {
        startGesture();
      } else if (size <= Math.abs(lastDelta)) {
        fadingTicks += 1;
        if (fadingTicks >= FADING_MIN_TICKS) tail = Math.min(tail ?? size, size);
      } else {
        fadingTicks = 0;
      }

      lastWheelAt = now;
      lastDelta = delta;
      if (delta < 0 && atPageTop()) bounceTop();
      if (delta > 0 && atPageBottom()) bounceFooter();
    }

    function onTouchStart(event: TouchEvent): void {
      startGesture();
      touchY = event.touches[0]?.clientY ?? 0;
    }

    function onTouchMove(event: TouchEvent): void {
      const y = event.touches[0]?.clientY ?? 0;
      const pullingDown = y > touchY;
      const pullingUp = y < touchY;
      touchY = y;
      if (pullingDown && atPageTop()) bounceTop();
      if (pullingUp && atPageBottom()) bounceFooter();
    }

    root.addEventListener("animationend", onAnimationEnd);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    return () => {
      root.classList.remove("is-bounce");
      root.classList.remove("is-bounce-footer");
      root.removeEventListener("animationend", onAnimationEnd);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
    };
  }, []);

  return null;
}
