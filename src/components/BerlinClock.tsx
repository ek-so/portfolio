import * as React from "react";
import { cn } from "@/lib/utils";

function formatBerlinTime(now = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
}

function msUntilNextMinute(now = new Date()): number {
  return 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds());
}

/** Clock-face emoji for "HH:MM", rounded to the nearest half hour (🕐…🕛, 🕜…🕧). */
function clockEmoji(time: string): string {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const halfHours = Math.round((hours * 60 + minutes) / 30);
  const hour12 = Math.floor(halfHours / 2) % 12 || 12;
  const base = halfHours % 2 === 0 ? 0x1f550 : 0x1f55c;
  return String.fromCodePoint(base + hour12 - 1);
}

/** Berlin "HH:MM", ticking on the minute; null until mounted (static build). */
export function useBerlinTime(): string | null {
  const [time, setTime] = React.useState<string | null>(null);

  React.useEffect(() => {
    let intervalId = 0;
    const tick = () => setTime(formatBerlinTime());
    tick();
    const timeoutId = window.setTimeout(() => {
      tick();
      intervalId = window.setInterval(tick, 60_000);
    }, msUntilNextMinute());
    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, []);

  return time;
}

/** Live Berlin time chip (emoji clock face + HH:MM). */
export function BerlinClock({ className }: { className?: string }) {
  const time = useBerlinTime();

  return (
    <time
      className={cn(
        "inline-flex h-10 items-center gap-2 whitespace-nowrap text-description-accent text-subtle",
        className,
      )}
      dateTime={time ? `T${time}` : undefined}
      title="Time in Berlin"
    >
      {time ? (
        <>
          <span className="status-emoji" aria-hidden="true">
            {clockEmoji(time)}
          </span>
          {time}
        </>
      ) : null}
    </time>
  );
}
