import * as React from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { getPagePull, subscribePagePull } from "@/lib/page-pull";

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
const SETTLE_AT = 0.82;
/** After this fly progress, hero hover/click hands off. */
const INTERACTIVE_UNTIL = 0.18;

/** Rest cluster — overlapping, left/right tucked in toward center. */
const SCATTER = [
  { x: -56, y: 18, rotate: -10, z: 1 },
  { x: 4, y: 0, rotate: 3, z: 3 },
  { x: 62, y: 22, rotate: 9, z: 2 },
] as const;

/** Overscroll squeezes the cluster tighter. */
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

const PAD_START = 4;
const PAD_END = 4;
const REST_RADIUS = 16;

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function writeGatherVars(
  card: HTMLAnchorElement,
  index: number,
  gather: number,
) {
  const scatter = SCATTER[index] ?? SCATTER[0];
  const gathered = SCATTER_GATHER[index] ?? SCATTER_GATHER[0];
  card.style.setProperty(
    "--gather-x",
    `${(gathered.x - scatter.x) * gather}px`,
  );
  card.style.setProperty(
    "--gather-y",
    `${(gathered.y - scatter.y) * gather - gather * 16}px`,
  );
  card.style.setProperty(
    "--gather-r",
    `${(gathered.rotate - scatter.rotate) * gather}deg`,
  );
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

    function scrollTop() {
      // Safari overscroll can report negative scrollY; treat as 0.
      return Math.max(0, window.scrollY);
    }

    function measure() {
      const origin = document.querySelector(originSelector);
      const slots = Array.from(
        document.querySelectorAll<HTMLElement>(slotSelector),
      ).slice(0, items.length);

      if (!origin || slots.length < items.length) return;

      const originRect = origin.getBoundingClientRect();
      const firstSlot = slots[0].getBoundingClientRect();
      const viewportH = window.innerHeight;
      const y = scrollTop();

      // Slot-based fly. At the true page top, always rest (t = 0): the grid
      // can already sit inside the old window, so slot math never reached 0
      // and fast flicks looked stuck mid-fan.
      const slotT = clamp(
        (viewportH * 1.05 - firstSlot.top) / (viewportH * 0.45),
      );
      const release = clamp(y / Math.max(48, viewportH * 0.12));
      const t = reduceMotion ? 1 : slotT * release;

      const settled = t >= SETTLE_AT;
      const interactive = !settled && t < INTERACTIVE_UNTIL;
      setProgress(t);
      setReady(true);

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

        const left = lerp(originX + scatter.x - SQUARE / 2, slotRect.left, t);
        const top = lerp(originY + scatter.y - SQUARE / 2, slotRect.top, t);
        const width = lerp(SQUARE, slotRect.width, t);
        const height = lerp(SQUARE, slotRect.height, t);
        const rotate = lerp(scatter.rotate, 0, t);
        const radius = REST_RADIUS;
        const pad = lerp(PAD_START, PAD_END, t);
        const innerRadius = Math.max(0, radius - pad);

        card.style.setProperty("--hover-x", `${(hover.x - scatter.x) * spread}px`);
        card.style.setProperty("--hover-y", `${(hover.y - scatter.y) * spread}px`);
        card.style.setProperty("--hover-r", `${(hover.rotate - scatter.rotate) * spread}deg`);
        card.style.setProperty("--fly-rotate", `${rotate}deg`);
        writeGatherVars(card, index, getPagePull());

        card.style.left = `${left - parentLeft}px`;
        card.style.top = `${top - parentTop}px`;
        card.style.width = `${width}px`;
        card.style.height = `${height}px`;
        card.style.transform =
          "translate3d(calc(var(--hover-x, 0px) + var(--gather-x, 0px)), calc(var(--hover-y, 0px) + var(--gather-y, 0px)), 0) rotate(calc(var(--fly-rotate, 0deg) + var(--hover-r, 0deg) + var(--gather-r, 0deg)))";
        card.style.borderRadius = `${radius}px`;
        card.style.padding = `${pad}px`;
        card.style.zIndex = settled ? "0" : String(20 + scatter.z);
        card.style.boxShadow = "var(--shadow-card)";
        card.style.opacity = settled ? "0" : "1";
        card.style.pointerEvents = interactive ? "auto" : "none";
        card.style.cursor = interactive ? "pointer" : "default";
        card.setAttribute("aria-hidden", settled ? "true" : "false");

        const media = card.querySelector<HTMLElement>("[data-scatter-media]");
        if (media) media.style.borderRadius = `${innerRadius}px`;

        const real = slot.querySelector<HTMLElement>("a");
        if (real) {
          real.style.opacity = settled ? "1" : "0";
          real.style.pointerEvents = settled ? "auto" : "none";
        }
      });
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

    const unsubscribePull = subscribePagePull(() => {
      const gather = getPagePull();
      items.forEach((_, index) => {
        const card = cardRefs.current[index];
        if (card) writeGatherVars(card, index, gather);
      });
    });

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(hoverFrame.current);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("scrollend", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.visualViewport?.removeEventListener("scroll", onScrollOrResize);
      window.visualViewport?.removeEventListener("resize", onScrollOrResize);
      observer?.disconnect();
      unsubscribePull();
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
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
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
              "fixed overflow-hidden rounded-card bg-fill-basic shadow-card",
              !ready && "invisible",
            )}
            style={{
              willChange: "left, top, width, height, transform, padding, box-shadow",
            }}
          >
            <div
              data-scatter-media
              className="relative size-full min-h-0 overflow-hidden"
            >
              {project.image ? (
                <img
                  src={project.image}
                  alt={project.title}
                  className="absolute inset-0 size-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-fill-soft" />
              )}
            </div>
          </a>
        );
      })}
    </div>,
    portalRoot,
  );
}
