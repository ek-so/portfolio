import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowUpIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { askAiStore } from "@/lib/ask-ai-store";
import type { AskAiChatMessage } from "@/lib/ask-ai-store";
import { cn } from "@/lib/utils";

const HERO_ANCHOR_ID = "ask-ai-hero";
const OVERLAY_INPUT_ID = "ask-ai-overlay";
const MORPH_MS = 500;
const MORPH_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
const OVERLAY_COLUMN = "w-full max-w-[calc(20rem*2+0.5rem)]";

const prompts = [
  {
    label: "Work",
    text: "What kind of product work do you take on?",
    image: "/placeholders/project-1.jpg",
    reply:
      "I take on product design end to end — discovery, UX, UI, and design systems. Most often that means turning fuzzy goals into clear flows, then shipping interfaces that feel inevitable once you use them.",
  },
  {
    label: "Process",
    text: "How do you approach a new product problem?",
    image: "/placeholders/project-2.jpg",
    reply:
      "I start with the outcome, not the screen. I map who is stuck, what success looks like, and the constraints we have to honor. Then I prototype the smallest path that proves the idea before we polish anything.",
  },
  {
    label: "Experience",
    text: "What have you learned in 12+ years of design?",
    image: "/placeholders/project-3.jpg",
    reply:
      "Pretty interfaces are easy. Useful ones take judgment — knowing what to cut, when to slow down, and how to keep teams aligned while the product is still changing. The details matter, but only after the problem is right.",
  },
] as const;

const FALLBACK_REPLY =
  "Great question. In short: I design product experiences that are clear, useful, and built to ship — from strategy through the interface. Ask about my work, process, or experience and I can go deeper.";

function replyFor(question: string): string {
  const match = prompts.find((prompt) => prompt.text === question);
  return match?.reply ?? FALLBACK_REPLY;
}

function newMessageId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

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

function useAskAiStore(): {
  open: boolean;
  value: string;
  messages: AskAiChatMessage[];
} {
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
  const messages = React.useSyncExternalStore(
    askAiStore.subscribe,
    askAiStore.getMessages,
    () => [],
  );
  return { open, value, messages };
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

function TypingDots() {
  return (
    <div
      className="flex items-center gap-1 px-1 py-2"
      aria-label="Kate is typing"
    >
      {[0, 1, 2].map((dot) => (
        <span
          key={dot}
          className="size-1.5 animate-pulse rounded-full bg-ink-subtle"
          style={{ animationDelay: `${dot * 160}ms` }}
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
  const { open, value, messages } = useAskAiStore();
  const [mounted, setMounted] = React.useState(false);
  const [entered, setEntered] = React.useState(false);
  const [answering, setAnswering] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);
  const shellRef = React.useRef<HTMLDivElement>(null);
  const threadRef = React.useRef<HTMLDivElement>(null);
  const answerTimerRef = React.useRef<number | null>(null);
  const chatting = messages.length > 0;

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (open) return;
    setAnswering(false);
    if (answerTimerRef.current != null) {
      window.clearTimeout(answerTimerRef.current);
      answerTimerRef.current = null;
    }
  }, [open]);

  React.useEffect(() => {
    const thread = threadRef.current;
    if (!thread) return;
    thread.scrollTop = thread.scrollHeight;
  }, [messages, answering]);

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

  function streamReply(question: string) {
    const full = replyFor(question);
    const id = newMessageId();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    setAnswering(true);
    askAiStore.setMessages((current) => [
      ...current,
      { id, role: "assistant", content: reduceMotion ? full : "" },
    ]);

    if (reduceMotion) {
      setAnswering(false);
      return;
    }

    let index = 0;

    function tick() {
      index += 1;
      askAiStore.setMessages((current) =>
        current.map((message) =>
          message.id === id
            ? { ...message, content: full.slice(0, index) }
            : message,
        ),
      );

      if (index < full.length) {
        answerTimerRef.current = window.setTimeout(tick, 16);
        return;
      }

      answerTimerRef.current = null;
      setAnswering(false);
    }

    answerTimerRef.current = window.setTimeout(tick, 420);
  }

  function onSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = value.trim();
    if (!question || answering) return;

    askAiStore.setMessages((current) => [
      ...current,
      { id: newMessageId(), role: "user", content: question },
    ]);
    askAiStore.setValue("");
    streamReply(question);
  }

  function usePrompt(text: string) {
    if (answering) return;
    askAiStore.setValue(text);
    inputRef.current?.focus();
  }

  if (!mounted || !open) return null;

  return createPortal(
    <div
      className={cn(
        "fixed inset-0 z-[100] flex",
        chatting
          ? "flex-col"
          : "items-center justify-center px-6 py-10",
      )}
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

      {chatting ? (
        <div className="relative z-10 min-h-0 flex-1">
          <header
            className={cn(
              "absolute inset-x-0 top-0 z-20 border-b border-border bg-background/90 backdrop-blur-md transition-opacity duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
              entered ? "opacity-100" : "opacity-0",
            )}
          >
            <div className="relative flex items-center justify-center px-6 py-6">
              <h2 className="font-display text-2xl font-medium tracking-tight text-foreground">
                Ask about my work
              </h2>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="absolute top-1/2 right-6 -translate-y-1/2"
                aria-label="Close ask AI"
                onClick={() => askAiStore.setOpen(false)}
              >
                <XIcon />
              </Button>
            </div>
          </header>

          <div
            ref={threadRef}
            className={cn(
              "absolute inset-0 overflow-y-auto px-6 pt-28 pb-36 transition-opacity duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
              entered ? "opacity-100" : "opacity-0",
            )}
          >
            <div className={cn("mx-auto flex flex-col gap-5", OVERLAY_COLUMN)}>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "max-w-[85%] text-sm leading-relaxed",
                    message.role === "user"
                      ? "self-end rounded-3xl bg-primary px-4 py-3 text-primary-foreground"
                      : "self-start text-foreground",
                  )}
                >
                  {message.content || (answering ? <TypingDots /> : null)}
                </div>
              ))}
            </div>
          </div>

          <footer
            className={cn(
              "absolute inset-x-0 bottom-0 z-20 border-t border-border bg-background/90 backdrop-blur-md transition-opacity duration-300 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
              entered ? "opacity-100" : "opacity-0",
            )}
          >
            <div className="flex justify-center px-6 py-6">
              <div ref={shellRef} className={OVERLAY_COLUMN}>
                <AskAiForm
                  formRef={formRef}
                  inputRef={inputRef}
                  value={value}
                  placeholder={placeholder}
                  answering={answering}
                  onSubmit={onSubmit}
                />
              </div>
            </div>
          </footer>
        </div>
      ) : (
        <>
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
            <div ref={shellRef} className={cn("mx-auto", OVERLAY_COLUMN)}>
              <AskAiForm
                formRef={formRef}
                inputRef={inputRef}
                value={value}
                placeholder={placeholder}
                answering={answering}
                onSubmit={onSubmit}
              />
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
          </div>
        </>
      )}
    </div>,
    document.body,
  );
}

function AskAiForm({
  formRef,
  inputRef,
  value,
  placeholder,
  answering,
  onSubmit,
}: {
  formRef: React.RefObject<HTMLFormElement | null>;
  inputRef: React.RefObject<HTMLInputElement | null>;
  value: string;
  placeholder: string;
  answering: boolean;
  onSubmit: (event: React.SyntheticEvent<HTMLFormElement>) => void;
}) {
  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      className="mx-auto flex w-full items-center gap-2 rounded-pill border-[1.5px] border-border/80 bg-surface p-2 shadow-pill transition-colors duration-200 has-[:focus]:border-accent-foreground"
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
        }}
        placeholder={placeholder}
        disabled={answering}
        className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-60"
        autoComplete="off"
      />
      <div className="flex shrink-0 items-center gap-0.5">
        {value.trim() && !answering && (
          <Button
            type="button"
            variant="menu"
            size="icon"
            aria-label="Clear input"
            onClick={() => {
              askAiStore.setValue("");
              inputRef.current?.focus();
            }}
          >
            <XIcon />
          </Button>
        )}
        <Button
          type="submit"
          size="icon"
          disabled={!value.trim() || answering}
          aria-label="Ask"
        >
          <ArrowUpIcon />
        </Button>
      </div>
    </form>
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
              "pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
              docked
                ? "pointer-events-auto opacity-100"
                : "opacity-0",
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
            "relative flex items-center",
            compact
              ? "w-fit max-w-[min(100vw-2rem,24rem)] gap-1 rounded-pill border border-border/80 bg-surface p-1 shadow-pill"
              : "mx-auto max-w-2xl gap-2 rounded-pill border border-border/80 bg-surface p-2 shadow-pill",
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
              className="invisible absolute top-0 left-0 px-2.5 text-sm whitespace-pre"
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
              "cursor-text bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground",
              compact
                ? "min-w-0 overflow-hidden px-2.5 py-1 text-ellipsis whitespace-nowrap"
                : "min-w-0 flex-1 px-3 py-2",
            )}
            autoComplete="off"
          />
          <div className="flex shrink-0 items-center gap-0.5">
            {value.trim() && (
              <Button
                type="button"
                variant="menu"
                size={compact ? "icon-sm" : "icon"}
                tabIndex={compact && !docked ? -1 : undefined}
                aria-label="Clear input"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  askAiStore.setValue("");
                }}
              >
                <XIcon />
              </Button>
            )}
            <Button
              type="button"
              size={compact ? "icon-sm" : "icon"}
              disabled={!value.trim()}
              tabIndex={compact && !docked ? -1 : undefined}
              aria-label="Ask"
              onClick={() => openOverlay()}
            >
              <ArrowUpIcon />
            </Button>
          </div>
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
