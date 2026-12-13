import { cn } from "@/lib/utils";

/** Earth's face turning past a fixed viewer: Asia → Europe/Africa → Americas. */
const FRAMES = ["🌏", "🌍", "🌎"] as const;

/** Emoji globe that "spins" by stepping through the three globe emojis (CSS only). */
export function SpinningGlobe({ className }: { className?: string }) {
  return (
    <span className={cn("spinning-globe", className)} aria-hidden="true">
      {FRAMES.map((frame) => (
        <span key={frame} className="spinning-globe-frame">
          {frame}
        </span>
      ))}
    </span>
  );
}
