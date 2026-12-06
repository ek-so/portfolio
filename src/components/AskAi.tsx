import * as React from "react";
import { ArrowUpIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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

/**
 * Transform-only fan-out (no gap/space-x swaps).
 * Idle = stacked; open = final seats. Same ease both directions.
 */
const cardClass = [
  cn(
    "-translate-x-[calc(50%+2.5rem)] -rotate-12",
    "group-hover/prompts:-translate-x-[calc(150%+1rem)] group-hover/prompts:rotate-0",
    "group-focus-within/prompts:-translate-x-[calc(150%+1rem)] group-focus-within/prompts:rotate-0",
  ),
  cn(
    "-translate-x-1/2 rotate-0",
    "group-hover/prompts:-translate-x-1/2 group-hover/prompts:rotate-0",
    "group-focus-within/prompts:-translate-x-1/2 group-focus-within/prompts:rotate-0",
  ),
  cn(
    "-translate-x-[calc(50%-2.5rem)] translate-y-4 rotate-12",
    "group-hover/prompts:translate-x-[calc(50%+1rem)] group-hover/prompts:translate-y-0 group-hover/prompts:rotate-0",
    "group-focus-within/prompts:translate-x-[calc(50%+1rem)] group-focus-within/prompts:translate-y-0 group-focus-within/prompts:rotate-0",
  ),
] as const;

type AskAiProps = {
  placeholder?: string;
  className?: string;
};

export function AskAi({
  placeholder = "Ask anything about my work…",
  className,
}: AskAiProps) {
  const [value, setValue] = React.useState("");
  const [note, setNote] = React.useState<string | null>(null);

  function onSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = value.trim();
    if (!question) return;

    // UI is ready; the Vercel AI SDK assistant will plug in here later.
    setNote("AI assistant is coming soon — your question is noted.");
    setValue("");
  }

  function usePrompt(text: string) {
    setValue(text);
    setNote(null);
    document.getElementById("ask-ai")?.focus();
  }

  return (
    <div className={cn("mx-auto w-full max-w-5xl", className)}>
      <form
        onSubmit={onSubmit}
        className="mx-auto flex max-w-2xl items-center gap-2 rounded-pill border border-border/80 bg-surface p-2 shadow-pill"
      >
        <label className="sr-only" htmlFor="ask-ai">
          Ask AI about Kate
        </label>
        <input
          id="ask-ai"
          type="text"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            if (note) setNote(null);
          }}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          autoComplete="off"
        />
        <Button
          type="submit"
          size="icon"
          disabled={!value.trim()}
          aria-label="Ask"
        >
          <ArrowUpIcon />
        </Button>
      </form>

      {/* Hit area sized to the stacked fan; expanded cards still keep :hover via descendants. */}
      <div className="group/prompts relative mx-auto mt-14 h-40 w-[26rem] max-w-full">
        <p className="sr-only">Suggested prompts. Hover or focus to expand.</p>
        {prompts.map((prompt, index) => (
          <button
            key={prompt.label}
            type="button"
            onClick={() => usePrompt(prompt.text)}
            className={cn(
              "absolute top-0 left-1/2 flex w-80 items-stretch overflow-hidden rounded-2xl border border-border/70 bg-surface text-left shadow-soft",
              "transition-transform duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
              "hover:border-foreground/20 hover:shadow-pill focus-visible:z-20 focus-visible:ring-[3px] focus-visible:ring-ring/50",
              cardClass[index],
              index === 1 && "z-10",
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
        ))}
      </div>

      {note && (
        <p className="mt-4 text-center text-sm text-muted-foreground">{note}</p>
      )}
    </div>
  );
}
