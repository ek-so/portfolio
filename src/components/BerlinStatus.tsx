import * as React from "react";
import { BerlinClock } from "@/components/BerlinClock";
import { SpinningGlobe } from "@/components/SpinningGlobe";
import { site } from "@/config/site";
import {
  fetchBerlinWeather,
  type BerlinWeather,
  type WeatherKind,
} from "@/lib/berlin-weather";
import { cn } from "@/lib/utils";

function weatherEmoji(kind: WeatherKind): string {
  switch (kind) {
    case "sun":
      return "☀️";
    case "partly":
      return "🌤️";
    case "cloud":
      return "☁️";
    case "rain":
      return "🌧️";
    case "snow":
      return "🌨️";
    case "storm":
      return "⛈️";
    case "fog":
      return "🌫️";
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

/** Short condition word shown after the temperature. */
function weatherLabel(kind: WeatherKind): string {
  switch (kind) {
    case "sun":
      return "Sunny";
    case "partly":
      return "Partly cloudy";
    case "cloud":
      return "Cloudy";
    case "rain":
      return "Rainy";
    case "snow":
      return "Snowy";
    case "storm":
      return "Stormy";
    case "fog":
      return "Foggy";
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

/** Display-only status entry — menu text look, no button padding. */
const chipClass =
  "inline-flex h-10 items-center gap-2 whitespace-nowrap text-description-accent text-subtle";

type BerlinStatusProps = {
  className?: string;
  locationLabel?: string;
};

/**
 * Berlin location + live clock + Open-Meteo weather as menu-styled chips.
 * Weather hides on fetch failure.
 */
export function BerlinStatus({
  className,
  locationLabel = site.locationLabel,
}: BerlinStatusProps) {
  const [weather, setWeather] = React.useState<BerlinWeather | null>(null);

  React.useEffect(() => {
    let cancelled = false;

    fetchBerlinWeather().then(
      (next) => {
        if (!cancelled) setWeather(next);
      },
      () => {
        if (!cancelled) setWeather(null);
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className={cn("flex items-center gap-6", className)}>
      <span className={chipClass}>
        <SpinningGlobe />
        {locationLabel}
      </span>
      <BerlinClock />
      <span className={chipClass} aria-live="polite">
        <span className="inline-flex items-center gap-2">
          {weather ? (
            <>
              <span className="status-emoji" aria-hidden="true">
                {weatherEmoji(weather.kind)}
              </span>
              {`${Math.round(weather.tempC)}° · ${weatherLabel(weather.kind)}`}
            </>
          ) : null}
        </span>
      </span>
    </div>
  );
}
