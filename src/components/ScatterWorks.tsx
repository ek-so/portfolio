import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

export type ScatterWorkItem = {
  title: string;
  meta: string;
  image?: string;
  href?: string;
};

type ScatterWorksProps = {
  projects: readonly ScatterWorkItem[];
  /** Element under the hero copy — scatter starts here, not over the title. */
  originSelector?: string;
  /** Slot nodes in the bento grid (first N projects). */
  slotSelector?: string;
  /** Scroll target on click while in the hero cluster. */
  workSelector?: string;
  className?: string;
};

const SQUARE = 148;
/** Scroll progress at which the flying cards land and real cards take over. */
const SETTLE_AT = 0.82;
/** After this fly progress, hero hover/click hands off. */
const INTERACTIVE_UNTIL = 0.18;
/** Per-frame share of the gap the displayed progress closes toward scroll. */
const FOLLOW = 0.2;
/** Click-to-works scroll length; native smooth scroll is too quick for the fly. */
const CLICK_SCROLL_MS = 1200;

/** Rest cluster — overlapping, left/right tucked in toward center. */
const SCATTER = [
  { x: -56, y: 18, rotate: -10, z: 1 },
  { x: 4, y: 0, rotate: 3, z: 3 },
  { x: 62, y: 22, rotate: 9, z: 2 },
] as const;

/** Overscroll squeeze — driven by `--page-pull` on `#page-elastic`. */
const SCATTER_GATHER = [
  { x: -18, y: 4, rotate: -3 },
  { x: 0, y: -12, rotate: 0 },
  { x: 18, y: 6, rotate: 3 },
] as const;

/** Hover: tiny bit further apart (same stack order). */
const SCATTER_HOVER = [
  { x: -86, y: 20, rotate: -11 },
  { x: 4, y: -2, rotate: 3 },
  { x: 92, y: 24, rotate: 10 },
] as const;

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function cssPx(styles: CSSStyleDeclaration, name: string, fallback: number): number {
  return Number.parseFloat(styles.getPropertyValue(name)) || fallback;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** Eased scroll to `el` (honours its scroll-margin-top); user input cancels it. */
function slowScrollTo(el: Element, duration: number) {
  const marginTop = Number.parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const from = window.scrollY;
  const to = from + el.getBoundingClientRect().top - marginTop;
  const start = performance.now();
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stop);
  };
  const step = (now: number) => {
    const t = clamp((now - start) / duration);
    window.scrollTo({ top: lerp(from, to, easeInOutCubic(t)), behavior: "instant" });
    if (t < 1) frame = requestAnimationFrame(step);
    else stop();
  };
  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("keydown", stop);
  frame = requestAnimationFrame(step);
}

/** Swap the real card's visibility instantly — its CSS opacity fade caused a blink. */
function setRealCardVisible(real: HTMLElement, visible: boolean) {
  const opacity = visible ? "1" : "0";
  real.style.pointerEvents = visible ? "auto" : "none";
  if (real.style.opacity === opacity) return;
  real.style.transition = "none";
  real.style.opacity = opacity;
  void real.offsetWidth;
  real.style.transition = "";
}

/**
 * First works fly as squares from the hero spacer into their bento slots.
 * In the hero: hover spreads them apart; click scrolls to Latest Projects.
 * Once settled, real ProjectCards take over.
 */
export function ScatterWorks({
  projects,
  originSelector = "#scatter-origin",
  slotSelector = "[data-scatter-slot]",
  workSelector = "#work",
  className,
}: ScatterWorksProps) {
  const items = React.useMemo(() => projects.slice(0, 3), [projects]);
  const cardRefs = React.useRef<(HTMLAnchorElement | null)[]>([]);
  const hoverTarget = React.useRef(0);
  const hoverAmount = React.useRef(0);
  const hoverFrame = React.useRef(0);
  const measureRef = React.useRef<() => void>(() => {});
  const [progress, setProgress] = React.useState(0);
  const [ready, setReady] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [portalRoot, setPortalRoot] = React.useState<HTMLElement | null>(null);

  React.useEffect(() => {
    setMounted(true);
    setPortalRoot(document.getElementById("page-elastic") ?? document.body);
  }, []);

  React.useEffect(() => {
    if (!mounted) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let frame = 0;
    let follow = 0;
    /** Progress the scroll position asks for. */
    let target = 0;
    /** Progress currently drawn; glides toward `target`. */
    let current = -1;

    function scrollTop() {
      // Safari overscroll can report negative scrollY; treat as 0.
      return Math.max(0, window.scrollY);
    }

    function readTarget(): number | null {
      const slots = document.querySelectorAll(slotSelector);
      const firstSlot = slots[0];
      if (!document.querySelector(originSelector) || slots.length < items.length || !firstSlot) {
        return null;
      }
      const viewportH = window.innerHeight;
      // Slot-based fly. At the true page top, always rest (t = 0): the grid
      // can already sit inside the old window, so slot math never reached 0
      // and fast flicks looked stuck mid-fan.
      const slotT = clamp(
        (viewportH * 1.05 - firstSlot.getBoundingClientRect().top) / (viewportH * 0.45),
      );
      const release = clamp(scrollTop() / Math.max(48, viewportH * 0.12));
      return reduceMotion ? 1 : slotT * release;
    }

    function apply(t: number) {
      const origin = document.querySelector(originSelector);
      const slots = Array.from(
        document.querySelectorAll<HTMLElement>(slotSelector),
      ).slice(0, items.length);
      if (!origin || slots.length < items.length) return;

      const settled = t >= SETTLE_AT;
      const interactive = !settled && t < INTERACTIVE_UNTIL;
      setProgress(t);
      setReady(true);

      // Geometry lands exactly on the slot at SETTLE_AT, so the swap to the
      // real card shows no jump.
      const g = smoothstep(clamp(t / SETTLE_AT));
      const rootStyles = getComputedStyle(document.documentElement);
      const radius = lerp(
        cssPx(rootStyles, "--radius-2xl", 20),
        cssPx(rootStyles, "--radius-5xl", 32),
        g,
      );
      const pad = cssPx(rootStyles, "--card-pad", 4);

      const originRect = origin.getBoundingClientRect();
      const originX = originRect.left + originRect.width / 2;
      const originY = originRect.top + originRect.height / 2;

      // Hover lives on CSS vars so pull/scroll measure cannot zero it.
      const spread = interactive ? hoverAmount.current : 0;

      items.forEach((_, index) => {
        const card = cardRefs.current[index];
        const slot = slots[index];
        if (!card || !slot) return;

        const scatter = SCATTER[index] ?? SCATTER[0];
        const hover = SCATTER_HOVER[index] ?? SCATTER_HOVER[0];
        const slotRect = slot.getBoundingClientRect();

        const parent = card.offsetParent as HTMLElement | null;
        const parentTop = parent?.getBoundingClientRect().top ?? 0;
        const parentLeft = parent?.getBoundingClientRect().left ?? 0;

        const left = lerp(originX + scatter.x - SQUARE / 2, slotRect.left, g);
        const top = lerp(originY + scatter.y - SQUARE / 2, slotRect.top, g);
        const width = lerp(SQUARE, slotRect.width, g);
        const height = lerp(SQUARE, slotRect.height, g);
        const rotate = lerp(scatter.rotate, 0, g);

        const gathered = SCATTER_GATHER[index] ?? SCATTER_GATHER[0];
        card.style.setProperty("--hover-x", `${(hover.x - scatter.x) * spread}px`);
        card.style.setProperty("--hover-y", `${(hover.y - scatter.y) * spread}px`);
        card.style.setProperty("--hover-r", `${(hover.rotate - scatter.rotate) * spread}deg`);
        card.style.setProperty("--fly-rotate", `${rotate}deg`);
        card.style.setProperty("--gather-dx", `${gathered.x - scatter.x}px`);
        card.style.setProperty("--gather-dy", `${gathered.y - scatter.y}px`);
        card.style.setProperty("--gather-dr", `${gathered.rotate - scatter.rotate}`);

        card.style.left = `${left - parentLeft}px`;
        card.style.top = `${top - parentTop}px`;
        card.style.width = `${width}px`;
        card.style.height = `${height}px`;
        card.style.borderRadius = `${radius}px`;
        const media = card.querySelector<HTMLElement>("[data-scatter-media]");
        if (media) media.style.borderRadius = `${Math.max(0, radius - pad)}px`;
        card.style.transform =
          "translate3d(calc(var(--hover-x, 0px) + var(--gather-dx, 0px) * var(--page-pull, 0)), calc(var(--hover-y, 0px) + var(--gather-dy, 0px) * var(--page-pull, 0)), 0) rotate(calc(var(--fly-rotate, 0deg) + var(--hover-r, 0deg) + var(--gather-dr, 0) * var(--page-pull, 0) * 1deg))";
        card.style.zIndex = settled ? "0" : String(20 + scatter.z);
        card.style.opacity = settled ? "0" : "1";
        card.style.pointerEvents = interactive ? "auto" : "none";
        card.style.cursor = interactive ? "pointer" : "default";
        card.setAttribute("aria-hidden", settled ? "true" : "false");

        const real = slot.querySelector<HTMLElement>("a");
        if (real) setRealCardVisible(real, settled);
      });
    }

    function glide() {
      const next = current + (target - current) * FOLLOW;
      current = Math.abs(target - next) < 0.001 ? target : next;
      apply(current);
      follow = current === target ? 0 : requestAnimationFrame(glide);
    }

    function measure() {
      // Bounce owns layout while `--page-pull` is animating — measuring
      // transformed rects made the cluster flicker and stick mid-fly.
      if (document.getElementById("page-elastic")?.classList.contains("is-bounce")) {
        return;
      }
      const next = readTarget();
      if (next === null) return;
      target = next;
      if (current < 0 || reduceMotion) current = target;
      // Re-place at the drawn progress every scroll (slots move with the page).
      apply(current);
      if (current !== target && !follow) follow = requestAnimationFrame(glide);
    }

    measureRef.current = measure;

    function onScrollOrResize() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        measure();
        // Second frame catches layout after bounce / elastic transform clear.
        frame = requestAnimationFrame(measure);
      });
    }

    measure();
    frame = requestAnimationFrame(() => {
      measure();
      frame = requestAnimationFrame(measure);
    });

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("scrollend", onScrollOrResize);
    window.addEventListener("resize", onScrollOrResize);
    window.visualViewport?.addEventListener("scroll", onScrollOrResize);
    window.visualViewport?.addEventListener("resize", onScrollOrResize);

    const slotsRoot = document.getElementById("work");
    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(onScrollOrResize)
        : null;
    if (slotsRoot) observer?.observe(slotsRoot);

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(follow);
      cancelAnimationFrame(hoverFrame.current);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("scrollend", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.visualViewport?.removeEventListener("scroll", onScrollOrResize);
      window.visualViewport?.removeEventListener("resize", onScrollOrResize);
      observer?.disconnect();
    };
  }, [mounted, items, originSelector, slotSelector]);

  function writeHoverVars(amount: number) {
    items.forEach((_, index) => {
      const card = cardRefs.current[index];
      if (!card) return;
      const scatter = SCATTER[index] ?? SCATTER[0];
      const hover = SCATTER_HOVER[index] ?? SCATTER_HOVER[0];
      card.style.setProperty("--hover-x", `${(hover.x - scatter.x) * amount}px`);
      card.style.setProperty("--hover-y", `${(hover.y - scatter.y) * amount}px`);
      card.style.setProperty("--hover-r", `${(hover.rotate - scatter.rotate) * amount}deg`);
    });
  }

  function animateHover() {
    cancelAnimationFrame(hoverFrame.current);
    const step = () => {
      const next =
        hoverAmount.current +
        (hoverTarget.current - hoverAmount.current) * 0.18;
      if (Math.abs(hoverTarget.current - next) < 0.01) {
        hoverAmount.current = hoverTarget.current;
        writeHoverVars(hoverAmount.current);
        return;
      }
      hoverAmount.current = next;
      writeHoverVars(hoverAmount.current);
      hoverFrame.current = requestAnimationFrame(step);
    };
    hoverFrame.current = requestAnimationFrame(step);
  }

  function onCardEnter() {
    hoverTarget.current = 1;
    animateHover();
  }

  function onCardLeave(event: React.PointerEvent<HTMLAnchorElement>) {
    const next = event.relatedTarget;
    if (
      next instanceof Node &&
      cardRefs.current.some((card) => card?.contains(next))
    ) {
      return;
    }
    hoverTarget.current = 0;
    animateHover();
  }

  function onCardClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (progress >= INTERACTIVE_UNTIL) return;
    event.preventDefault();
    const target = document.querySelector(workSelector);
    if (!target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      target.scrollIntoView({ block: "start" });
    } else {
      slowScrollTo(target, CLICK_SCROLL_MS);
    }
  }

  if (!mounted || !portalRoot) return null;

  const settled = progress >= SETTLE_AT;
  const interactive = !settled && progress < INTERACTIVE_UNTIL;

  return createPortal(
    <div className={cn(className)} aria-hidden={settled}>
      {items.map((project, index) => {
        return (
          <a
            key={project.title}
            ref={(node) => {
              cardRefs.current[index] = node;
            }}
            href={workSelector}
            tabIndex={settled ? -1 : undefined}
            onPointerEnter={interactive ? onCardEnter : undefined}
            onPointerLeave={interactive ? onCardLeave : undefined}
            onClick={onCardClick}
            className={cn(
              "absolute overflow-hidden rounded-(--radius-2xl) border border-basic bg-fill-basic p-(--card-pad) shadow-card transition-[border-color,box-shadow] duration-500 hover:border-dimmed hover:shadow-card-hover",
              !ready && "invisible",
            )}
            style={{
              willChange: "left, top, width, height, transform",
            }}
          >
            <div
              data-scatter-media
              className="relative size-full min-h-0 overflow-hidden rounded-[calc(var(--radius-2xl)-var(--card-pad))]"
            >
              {project.image ? (
                <img
                  src={project.image}
                  alt={project.title}
                  className="absolute inset-0 size-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-fill-dimmed" />
              )}
            </div>
          </a>
        );
      })}
    </div>,
    portalRoot,
  );
}
