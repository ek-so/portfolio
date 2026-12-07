import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowUpIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { askAiStore } from "@/lib/ask-ai-store";
import { cn } from "@/lib/utils";

const HERO_ANCHOR_ID = "ask-ai-hero";
const OVERLAY_INPUT_ID = "ask-ai-overlay";
const MORPH_MS = 500;
const MORPH_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

const prompts = [
  {
    label: "Work",
    text: "What kind of product work do you take on?",
    image: "/placeholders/project-1.jpg",
  },
  {
    label: "Process",
    text: "How do you approach a new product problem?",
    image: "/placeholders/project-2.jpg",
  },
  {
    label: "Experience",
    text: "What have you learned in 12+ years of design?",
    image: "/placeholders/project-3.jpg",
  },
] as const;

const PROMPT_CARD_WIDTH = 320; // w-80
const PROMPT_CARD_GAP = 8; // gap-2
const PROMPT_CARD_HEIGHT = 126;
const PROMPT_TRACK_WIDTH =
  PROMPT_CARD_WIDTH * 3 + PROMPT_CARD_GAP * 2;

function promptSeatLeft(index: number, count: number): number {
  const row =
    count * PROMPT_CARD_WIDTH + Math.max(0, count - 1) * PROMPT_CARD_GAP;
  const start = (PROMPT_TRACK_WIDTH - row) / 2;
  return start + index * (PROMPT_CARD_WIDTH + PROMPT_CARD_GAP);
}

/**
 * Transform-only fan-out (no gap/space-x swaps).
 * Idle = stacked; open = final seats. Same ease both directions.
 */
const cardClassIdle = [
  cn(
    "-translate-x-[calc(50%+2.5rem)] translate-y-3 -rotate-12",
    "group-hover/prompts:-translate-x-[calc(150%+0.5rem)] group-hover/prompts:translate-y-0 group-hover/prompts:rotate-0",
    "group-focus-within/prompts:-translate-x-[calc(150%+0.5rem)] group-focus-within/prompts:translate-y-0 group-focus-within/prompts:rotate-0",
  ),
  cn(
    "-translate-x-1/2 rotate-0",
    "group-hover/prompts:-translate-x-1/2 group-hover/prompts:rotate-0",
    "group-focus-within/prompts:-translate-x-1/2 group-focus-within/prompts:rotate-0",
  ),
  cn(
    "-translate-x-[calc(50%-2.5rem)] translate-y-4 rotate-12",
    "group-hover/prompts:translate-x-[calc(50%+0.5rem)] group-hover/prompts:translate-y-0 group-hover/prompts:rotate-0",
    "group-focus-within/prompts:translate-x-[calc(50%+0.5rem)] group-focus-within/prompts:translate-y-0 group-focus-within/prompts:rotate-0",
  ),
] as const;

type AskAiProps = {
  placeholder?: string;
  className?: string;
  /** Narrow form for the sticky header; shows once the hero chat scrolls away. */
  compact?: boolean;
};

function useAskAiStore(): { open: boolean; value: string } {
  const open = React.useSyncExternalStore(
    askAiStore.subscribe,
    askAiStore.getOpen,
    () => false,
  );
  const value = React.useSyncExternalStore(
    askAiStore.subscribe,
    askAiStore.getValue,
    () => "",
  );
  return { open, value };
}

function PromptCard({
  prompt,
  onPick,
  className,
}: {
  prompt: (typeof prompts)[number];
  onPick: (text: string) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onPick(prompt.text)}
      className={cn(
        "flex w-80 items-stretch overflow-hidden rounded-2xl border border-border/70 bg-surface text-left shadow-soft",
        "hover:border-foreground/20 hover:shadow-pill focus-visible:z-20 focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
    >
      <div className="shrink-0 self-center p-1.5 pr-0">
        <img
          src={prompt.image}
          alt=""
          className="size-28 rounded-[calc(var(--radius-2xl)-0.375rem)] object-cover"
        />
      </div>
      <div className="flex min-w-0 flex-1 items-center px-4 py-4">
        <span className="line-clamp-3 text-sm leading-snug text-foreground">
          {prompt.text}
        </span>
      </div>
    </button>
  );
}

function PromptFan({
  onPick,
  className,
  expanded = false,
  value = "",
}: {
  onPick: (text: string) => void;
  className?: string;
  expanded?: boolean;
  value?: string;
}) {
  const used = expanded ? value.trim() : "";
  const seatLeftRef = React.useRef<Record<string, number>>({});

  if (expanded) {
    const visible = prompts.filter((prompt) => prompt.text !== used);

    return (
      <div className={cn("mx-auto w-full max-w-full", className)}>
        <p className="sr-only">Suggested prompts.</p>
        <div
          className="relative mx-auto max-w-full"
          style={{
            width: PROMPT_TRACK_WIDTH,
            height: PROMPT_CARD_HEIGHT,
          }}
        >
          {prompts.map((prompt) => {
            const hidden = prompt.text === used;
            const visibleIndex = visible.findIndex(
              (item) => item.label === prompt.label,
            );
            const left = hidden
              ? (seatLeftRef.current[prompt.label] ??
                promptSeatLeft(0, visible.length || 1))
              : promptSeatLeft(visibleIndex, visible.length);

            if (!hidden) {
              seatLeftRef.current[prompt.label] = left;
            }

            return (
              <div
                key={prompt.label}
                className={cn(
                  "absolute top-0 transition-[left,opacity] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
                  hidden && "pointer-events-none",
                )}
                style={{
                  left,
                  width: PROMPT_CARD_WIDTH,
                  opacity: hidden ? 0 : 1,
                }}
              >
                <PromptCard
                  prompt={prompt}
                  onPick={onPick}
                  className="w-full"
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group/prompts relative mx-auto h-40 w-[26rem] max-w-full",
        className,
      )}
    >
      <p className="sr-only">Suggested prompts. Hover or focus to expand.</p>
      {prompts.map((prompt, index) => (
        <PromptCard
          key={prompt.label}
          prompt={prompt}
          onPick={onPick}
          className={cn(
            "absolute top-0 left-1/2 transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
            cardClassIdle[index],
            index === 1 && "z-10",
          )}
        />
      ))}
    </div>
  );
}

function AskAiOverlay({
  placeholder,
}: {
  placeholder: string;
}) {
  const { open, value } = useAskAiStore();
  const [note, setNote] = React.useState<string | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const [entered, setEntered] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);
  const shellRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useLayoutEffect(() => {
    if (!open) {
      setEntered(false);
      return;
    }

    const form = formRef.current;
    const source = askAiStore.getSourceRect();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (form && source && !reduceMotion) {
      const dest = form.getBoundingClientRect();
      const shell = shellRef.current;
      if (shell) shell.style.minHeight = `${dest.height}px`;

      form.style.transition = "none";
      form.style.position = "fixed";
      form.style.zIndex = "20";
      form.style.margin = "0";
      form.style.maxWidth = "none";
      form.style.left = `${source.left}px`;
      form.style.top = `${source.top}px`;
      form.style.width = `${source.width}px`;

      function clearMorph() {
        form.style.transition = "";
        form.style.position = "";
        form.style.zIndex = "";
        form.style.margin = "";
        form.style.maxWidth = "";
        form.style.left = "";
        form.style.top = "";
        form.style.width = "";
        if (shell) shell.style.minHeight = "";
      }

      const start = window.requestAnimationFrame(() => {
        const run = window.requestAnimationFrame(() => {
          form.style.transition = `left ${MORPH_MS}ms ${MORPH_EASE}, top ${MORPH_MS}ms ${MORPH_EASE}, width ${MORPH_MS}ms ${MORPH_EASE}`;
          form.style.left = `${dest.left}px`;
          form.style.top = `${dest.top}px`;
          form.style.width = `${dest.width}px`;
          setEntered(true);
        });
        form.dataset.morphFrame = String(run);
      });

      function onEnd(event: TransitionEvent) {
        if (event.target !== form || event.propertyName !== "width") return;
        clearMorph();
      }

      form.addEventListener("transitionend", onEnd);

      return () => {
        window.cancelAnimationFrame(start);
        const nested = Number(form.dataset.morphFrame);
        if (nested) window.cancelAnimationFrame(nested);
        form.removeEventListener("transitionend", onEnd);
        clearMorph();
      };
    }

    const frame = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  React.useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, reduceMotionDelay());

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") askAiStore.setOpen(false);
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function onSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = value.trim();
    if (!question) return;

    setNote("AI assistant is coming soon — your question is noted.");
    askAiStore.setValue("");
  }

  function usePrompt(text: string) {
    askAiStore.setValue(text);
    setNote(null);
    inputRef.current?.focus();
  }

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center px-6 py-10"
      role="dialog"
      aria-modal="true"
      aria-label="Ask AI about Kate"
    >
      <div
        className={cn(
          "absolute inset-0 bg-background/90 backdrop-blur-xl transition-opacity duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
          entered ? "opacity-100" : "opacity-0",
        )}
        aria-hidden="true"
        onMouseDown={() => {
          if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur();
          }
        }}
      />

      <Button
        type="button"
        variant="outline"
        size="icon"
        className={cn(
          "absolute top-6 right-6 z-20 transition-opacity duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
          entered ? "opacity-100" : "opacity-0",
        )}
        aria-label="Close ask AI"
        onClick={() => askAiStore.setOpen(false)}
      >
        <XIcon />
      </Button>

      <div className="relative z-10 flex w-fit max-w-full flex-col items-center">
        <div
          ref={shellRef}
          className="mx-auto w-full max-w-[calc(20rem*2+0.5rem)]"
        >
        <form
          ref={formRef}
          onSubmit={onSubmit}
          className="mx-auto flex w-full items-center gap-2 rounded-pill border-[1.5px] border-border/80 bg-surface p-2 shadow-pill transition-colors duration-200 has-[:focus]:border-foreground/80"
        >
          <label className="sr-only" htmlFor={OVERLAY_INPUT_ID}>
            Ask AI about Kate
          </label>
          <input
            ref={inputRef}
            id={OVERLAY_INPUT_ID}
            type="text"
            value={value}
            onChange={(event) => {
              askAiStore.setValue(event.target.value);
              if (note) setNote(null);
            }}
            placeholder={placeholder}
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            autoComplete="off"
          />
          <div className="flex shrink-0 items-center gap-0.5">
            {value.trim() && (
              <Button
                type="button"
                variant="menu"
                size="icon"
                aria-label="Clear input"
                onClick={() => {
                  askAiStore.setValue("");
                  setNote(null);
                  inputRef.current?.focus();
                }}
              >
                <XIcon />
              </Button>
            )}
            <Button
              type="submit"
              size="icon"
              disabled={!value.trim()}
              aria-label="Ask"
            >
              <ArrowUpIcon />
            </Button>
          </div>
        </form>
        </div>

        <PromptFan
          className={cn(
            "mt-8 transition-opacity duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
            entered ? "opacity-100 delay-100" : "opacity-0",
          )}
          expanded
          value={value}
          onPick={usePrompt}
        />

        {note && (
          <p className="mt-4 text-center text-sm text-muted-foreground">
            {note}
          </p>
        )}
      </div>
    </div>,
    document.body,
  );
}

function reduceMotionDelay(): number {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : MORPH_MS * 0.35;
}

function openAskAiFrom(element: HTMLElement | null): void {
  if (element) {
    askAiStore.openFrom(element);
    return;
  }
  askAiStore.setOpen(true);
}

export function AskAi({
  placeholder = "Ask anything about my work…",
  className,
  compact = false,
}: AskAiProps) {
  const { open, value } = useAskAiStore();
  const [docked, setDocked] = React.useState(false);
  const [clipping, setClipping] = React.useState(false);
  const [compactWidth, setCompactWidth] = React.useState<number | null>(null);
  const measureRef = React.useRef<HTMLSpanElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);
  const inputId = compact ? "ask-ai-compact" : "ask-ai";
  const compactPlaceholder = "Ask about my work…";
  const shownPlaceholder = compact ? compactPlaceholder : placeholder;
  const measureText = shownPlaceholder;

  React.useEffect(() => {
    if (!compact) return;

    const hero = document.getElementById(HERO_ANCHOR_ID);
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setDocked(!entry.isIntersecting);
      },
      {
        rootMargin: "-96px 0px 0px 0px",
        threshold: 0,
      },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, [compact]);

  React.useLayoutEffect(() => {
    if (!compact) return;
    const width = measureRef.current?.offsetWidth;
    if (width != null) setCompactWidth(width);
  }, [compact, measureText]);

  React.useEffect(() => {
    if (!compact) return;
    if (!docked) {
      setClipping(true);
      return;
    }
    const id = window.setTimeout(() => setClipping(false), 500);
    return () => window.clearTimeout(id);
  }, [compact, docked]);

  function openOverlay(
    event?: React.SyntheticEvent<HTMLInputElement | HTMLButtonElement>,
  ) {
    event?.preventDefault();
    if ("blur" in (event?.currentTarget ?? {})) {
      (event?.currentTarget as HTMLInputElement | undefined)?.blur();
    }
    openAskAiFrom(formRef.current);
  }

  function onSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    openAskAiFrom(formRef.current);
  }

  function usePrompt(text: string) {
    askAiStore.setValue(text);
    openAskAiFrom(
      formRef.current ?? document.getElementById(HERO_ANCHOR_ID),
    );
  }

  return (
    <div
      className={cn(
        compact
          ? cn(
              "grid shrink-0 transition-[grid-template-columns,opacity,margin] duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
              docked
                ? "ml-0 grid-cols-[1fr] opacity-100"
                : "pointer-events-none -ml-2 grid-cols-[0fr] opacity-0",
            )
          : "mx-auto w-full max-w-5xl",
        className,
      )}
      aria-hidden={compact && !docked ? true : undefined}
    >
      <div
        className={cn(
          compact && "min-w-0",
          compact && clipping && "overflow-hidden",
        )}
      >
        <form
          ref={formRef}
          id={compact ? undefined : HERO_ANCHOR_ID}
          onSubmit={onSubmit}
          className={cn(
            "relative flex items-center gap-2 rounded-pill border border-border/80 bg-surface p-2 shadow-pill",
            compact &&
              "w-fit translate-x-0 transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
            compact && !docked && "-translate-x-2",
            !compact && "mx-auto max-w-2xl",
            open && "opacity-0",
          )}
        >
          <label className="sr-only" htmlFor={inputId}>
            Ask AI about Kate
          </label>
          {compact && (
            <span
              ref={measureRef}
              aria-hidden="true"
              className="invisible absolute top-0 left-0 px-3 text-sm whitespace-pre"
            >
              {measureText}
            </span>
          )}
          <input
            id={inputId}
            type="text"
            value={value}
            readOnly
            onMouseDown={(event) => {
              event.preventDefault();
              openOverlay();
            }}
            onFocus={openOverlay}
            placeholder={shownPlaceholder}
            tabIndex={compact && !docked ? -1 : undefined}
            style={
              compact && compactWidth != null
                ? { width: compactWidth }
                : undefined
            }
            className={cn(
              "cursor-text bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground",
              compact
                ? "min-w-0 overflow-hidden text-ellipsis whitespace-nowrap"
                : "min-w-0 flex-1",
            )}
            autoComplete="off"
          />
          <Button
            type="button"
            size="icon"
            tabIndex={compact && !docked ? -1 : undefined}
            aria-label="Ask"
            onClick={() => openOverlay()}
          >
            <ArrowUpIcon />
          </Button>
        </form>
      </div>

      {!compact && (
        <>
          <PromptFan className="mt-8" onPick={usePrompt} />
          <AskAiOverlay placeholder={placeholder} />
        </>
      )}
    </div>
  );
}
