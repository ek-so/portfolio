import * as React from "react";

/** Ignore sub-pixel / anchoring jitter; a real scroll moves further. */
const SCROLL_TOLERANCE_PX = 8;

/** While `open`, call `close` once the page scrolls (popovers, review cards). */
export function useCloseOnScroll(open: boolean, close: () => void): void {
  const onClose = React.useEffectEvent(close);

  React.useEffect(() => {
    if (!open) return;
    const startY = window.scrollY;
    const onScroll = () => {
      if (Math.abs(window.scrollY - startY) > SCROLL_TOLERANCE_PX) onClose();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);
}
