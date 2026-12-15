import * as React from "react";
import clearNight from "@/assets/weather/clear-night.png";
import cloudy from "@/assets/weather/cloudy.png";
import heavyRain from "@/assets/weather/heavy-rain.png";
import partlyCloudyDay from "@/assets/weather/partly-cloudy-day.png";
import partlyCloudyNight from "@/assets/weather/partly-cloudy-night.png";
import rainAndSnow from "@/assets/weather/rain-and-snow.png";
import rain from "@/assets/weather/rain.png";
import snowDay from "@/assets/weather/snow-day.png";
import snowNight from "@/assets/weather/snow-night.png";
import sunny from "@/assets/weather/sunny.png";
import thunderstorm from "@/assets/weather/thunderstorm.png";
import { BerlinClock } from "@/components/BerlinClock";
import { SpinningGlobe } from "@/components/SpinningGlobe";
import { site } from "@/config/site";
import {
  fetchBerlinWeather,
  type BerlinWeather,
  type WeatherKind,
} from "@/lib/berlin-weather";
import { cn } from "@/lib/utils";

/** 3D weather icon; day/night variants where the set has them (no fog icon → cloudy). */
function weatherIcon(kind: WeatherKind, isDay: boolean): ImageMetadata {
  switch (kind) {
    case "sun":
      return isDay ? sunny : clearNight;
    case "partly":
      return isDay ? partlyCloudyDay : partlyCloudyNight;
    case "cloud":
    case "fog":
      return cloudy;
    case "rain":
      return rain;
    case "heavy-rain":
      return heavyRain;
    case "sleet":
      return rainAndSnow;
    case "snow":
      return isDay ? snowDay : snowNight;
    case "storm":
      return thunderstorm;
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

/** Short condition word shown after the temperature. */
function weatherLabel(kind: WeatherKind, isDay: boolean): string {
  switch (kind) {
    case "sun":
      return isDay ? "Sunny" : "Clear";
    case "partly":
      return "Partly cloudy";
    case "cloud":
      return "Cloudy";
    case "rain":
      return "Rainy";
    case "heavy-rain":
      return "Heavy rain";
    case "sleet":
      return "Sleet";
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
              <img
                src={weatherIcon(weather.kind, weather.isDay).src}
                alt=""
                aria-hidden="true"
                className="h-auto w-(--weather-icon-size)"
              />
              {`${Math.round(weather.tempC)}° · ${weatherLabel(weather.kind, weather.isDay)}`}
            </>
          ) : null}
        </span>
      </span>
    </div>
  );
}
