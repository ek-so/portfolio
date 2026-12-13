import * as React from "react";
import {
  CloudFogIcon,
  CloudIcon,
  CloudLightningIcon,
  CloudRainIcon,
  CloudSnowIcon,
  CloudSunIcon,
  SunIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const BERLIN = { lat: 52.52, lon: 13.405 } as const;
const OPEN_METEO = `https://api.open-meteo.com/v1/forecast?latitude=${BERLIN.lat}&longitude=${BERLIN.lon}&current=temperature_2m,weather_code`;

type WeatherKind =
  | "sun"
  | "partly"
  | "cloud"
  | "rain"
  | "snow"
  | "storm"
  | "fog";

type WeatherState = {
  tempC: number;
  kind: WeatherKind;
};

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

/** WMO Weather interpretation codes → simple icon kinds. */
function kindFromWeatherCode(code: number): WeatherKind {
  if (code === 0) return "sun";
  if (code === 1 || code === 2) return "partly";
  if (code === 3) return "cloud";
  if (code === 45 || code === 48) return "fog";
  if (
    (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82)
  ) {
    return "rain";
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return "snow";
  }
  if (code >= 95 && code <= 99) return "storm";
  return "cloud";
}

function WeatherIcon({
  kind,
  className,
}: {
  kind: WeatherKind;
  className?: string;
}) {
  const props = { className, strokeWidth: 2.25, "aria-hidden": true as const };
  switch (kind) {
    case "sun":
      return <SunIcon {...props} />;
    case "partly":
      return <CloudSunIcon {...props} />;
    case "cloud":
      return <CloudIcon {...props} />;
    case "rain":
      return <CloudRainIcon {...props} />;
    case "snow":
      return <CloudSnowIcon {...props} />;
    case "storm":
      return <CloudLightningIcon {...props} />;
    case "fog":
      return <CloudFogIcon {...props} />;
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

const Dot = () => (
  <span className="text-border" aria-hidden="true">
    {" "}
    ·{" "}
  </span>
);

/**
 * Live Berlin clock + Open-Meteo weather for the SocialProof strip.
 * Time always shows; weather reserves space and hides content on fetch failure.
 */
export function BerlinStatus({ className }: { className?: string }) {
  const [time, setTime] = React.useState(formatBerlinTime);
  const [weather, setWeather] = React.useState<WeatherState | null>(null);

  React.useEffect(() => {
    let timeoutId = 0;
    let intervalId = 0;

    const tick = () => setTime(formatBerlinTime());

    timeoutId = window.setTimeout(() => {
      tick();
      intervalId = window.setInterval(tick, 60_000);
    }, msUntilNextMinute());

    return () => {
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
    };
  }, []);

  React.useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const res = await fetch(OPEN_METEO);
        if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
        const data: unknown = await res.json();
        if (
          typeof data !== "object" ||
          data === null ||
          !("current" in data) ||
          typeof (data as { current: unknown }).current !== "object" ||
          (data as { current: unknown }).current === null
        ) {
          throw new Error("Open-Meteo: missing current");
        }
        const current = (data as { current: Record<string, unknown> }).current;
        const temp = current.temperature_2m;
        const code = current.weather_code;
        if (typeof temp !== "number" || typeof code !== "number") {
          throw new Error("Open-Meteo: bad fields");
        }
        if (!cancelled) {
          setWeather({ tempC: temp, kind: kindFromWeatherCode(code) });
        }
      } catch {
        if (!cancelled) setWeather(null);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <span
      className={cn(
        "text-description-accent inline-flex items-center text-foreground",
        className,
      )}
    >
      {/* Reserved weather slot — keeps width even when fetch fails */}
      <span className="inline-flex items-center">
        <Dot />
        <span
          className="inline-flex h-4 min-w-[3.75rem] items-center gap-1.5"
          aria-live="polite"
        >
          {weather ? (
            <>
              <WeatherIcon kind={weather.kind} className="size-4 shrink-0" />
              <span>{`${Math.round(weather.tempC)}°`}</span>
            </>
          ) : null}
        </span>
      </span>
      <Dot />
      <time dateTime={`T${time}`}>{time}</time>
    </span>
  );
}
