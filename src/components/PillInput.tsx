import * as React from "react";
import { ArrowUpIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PillInputProps = {
  id?: string;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  /** Compact shell for tight chrome (e.g. header). */
  compact?: boolean;
  className?: string;
  inputClassName?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit?: (event: React.SyntheticEvent<HTMLFormElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onMouseDown?: (event: React.MouseEvent<HTMLInputElement>) => void;
  /** When true, shows clear control if value is non-empty. */
  clearable?: boolean;
  onClear?: () => void;
  submitLabel?: string;
  formRef?: React.RefObject<HTMLFormElement | null>;
  inputRef?: React.RefObject<HTMLInputElement | null>;
};

/**
 * Reusable pill input shell — the Ask AI look, without agent behavior.
 * Use for search, filters, or future chat.
 */
export function PillInput({
  id = "pill-input",
  value = "",
  placeholder = "Type something…",
  disabled = false,
  readOnly = false,
  compact = false,
  className,
  inputClassName,
  onChange,
  onSubmit,
  onFocus,
  onMouseDown,
  clearable = false,
  onClear,
  submitLabel = "Submit",
  formRef,
  inputRef,
}: PillInputProps) {
  function handleSubmit(event: React.SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit?.(event);
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className={cn(
        "relative flex items-center rounded-pill border border-border/80 bg-surface shadow-pill",
        compact ? "w-fit gap-1 p-1" : "w-full gap-2 p-2",
        "transition-colors duration-200 has-[:focus]:border-accent-foreground",
        className,
      )}
    >
      <label className="sr-only" htmlFor={id}>
        {placeholder}
      </label>
      <input
        ref={inputRef}
        id={id}
        type="text"
        value={value}
        readOnly={readOnly}
        disabled={disabled}
        onChange={onChange}
        onFocus={onFocus}
        onMouseDown={onMouseDown}
        placeholder={placeholder}
        className={cn(
          "min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-60",
          compact ? "px-2.5 py-1" : "px-3 py-2",
          inputClassName,
        )}
        autoComplete="off"
      />
      <div className="flex shrink-0 items-center gap-0.5">
        {clearable && value.trim() && !disabled && (
          <Button
            type="button"
            variant="menu"
            size={compact ? "icon-sm" : "icon"}
            aria-label="Clear input"
            onClick={onClear}
          >
            <XIcon className="size-4" strokeWidth={2.25} />
          </Button>
        )}
        <Button
          type="submit"
          size={compact ? "icon-sm" : "icon"}
          disabled={disabled || !value.trim()}
          aria-label={submitLabel}
        >
          <ArrowUpIcon className="size-[18px]" strokeWidth={2.25} />
        </Button>
      </div>
    </form>
  );
}
