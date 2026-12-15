import type { SoundTrack } from "@/lib/preferences";

const BERLIN = { lat: 52.52, lon: 13.405 } as const;
const OPEN_METEO = `https://api.open-meteo.com/v1/forecast?latitude=${BERLIN.lat}&longitude=${BERLIN.lon}&current=temperature_2m,weather_code,is_day`;

export type WeatherKind =
  | "sun"
  | "partly"
  | "cloud"
  | "rain"
  | "heavy-rain"
  | "sleet"
  | "snow"
  | "storm"
  | "fog";

export type BerlinWeather = {
  tempC: number;
  kind: WeatherKind;
  isDay: boolean;
};

/** WMO Weather interpretation codes → simple kinds. */
function kindFromWeatherCode(code: number): WeatherKind {
  if (code === 0) return "sun";
  if (code === 1 || code === 2) return "partly";
  if (code === 3) return "cloud";
  if (code === 45 || code === 48) return "fog";
  if (code === 56 || code === 57 || code === 66 || code === 67) return "sleet";
  if (code === 65 || code === 82) return "heavy-rain";
  if ((code >= 51 && code <= 63) || code === 80 || code === 81) return "rain";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
  if (code >= 95 && code <= 99) return "storm";
  return "cloud";
}

async function load(): Promise<BerlinWeather> {
  const res = await fetch(OPEN_METEO);
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
  const data: unknown = await res.json();
  if (
    typeof data !== "object" ||
    data === null ||
    !("current" in data) ||
    typeof data.current !== "object" ||
    data.current === null
  ) {
    throw new Error("Open-Meteo: missing current");
  }
  const current = data.current as Record<string, unknown>;
  const temp = current.temperature_2m;
  const code = current.weather_code;
  if (typeof temp !== "number" || typeof code !== "number") {
    throw new Error("Open-Meteo: bad fields");
  }
  return { tempC: temp, kind: kindFromWeatherCode(code), isDay: current.is_day !== 0 };
}

let pending: Promise<BerlinWeather> | null = null;

/** Current Berlin weather; one request per page load, shared by all callers. */
export function fetchBerlinWeather(): Promise<BerlinWeather> {
  pending ??= load().catch((error: unknown) => {
    pending = null;
    throw error;
  });
  return pending;
}

type Season = "spring" | "summer" | "autumn" | "winter";

/** Berlin month (1–12) and hour (0–23) right now. */
function berlinNow(): { month: number; hour: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Berlin",
    month: "numeric",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const read = (type: "month" | "hour") =>
    Number(parts.find((part) => part.type === type)?.value ?? 0);
  return { month: read("month"), hour: read("hour") };
}

function seasonOf(month: number): Season {
  if (month >= 3 && month <= 5) return "spring";
  if (month >= 6 && month <= 8) return "summer";
  if (month >= 9 && month <= 11) return "autumn";
  return "winter";
}

/** Fair-weather loop: birds only in spring/summer days; crickets on warm nights. */
function fairTrack(season: Season, isDay: boolean): SoundTrack {
  switch (season) {
    case "spring":
      return isDay ? "birds" : "wind";
    case "summer":
      return isDay ? "birds" : "crickets";
    case "autumn":
      return isDay ? "leaves" : "wind";
    case "winter":
      return isDay ? "winter" : "fireplace";
    default: {
      const _exhaustive: never = season;
      return _exhaustive;
    }
  }
}

function trackForWeather(kind: WeatherKind, isDay: boolean): SoundTrack {
  const season = seasonOf(berlinNow().month);
  switch (kind) {
    case "sun":
      return isDay ? fairTrack(season, true) : "stars";
    case "partly":
      return fairTrack(season, isDay);
    case "cloud":
    case "fog":
      return season === "autumn" ? "leaves" : "wind";
    case "snow":
      return isDay ? "winter" : "fireplace";
    case "rain":
    case "heavy-rain":
    case "sleet":
      return "rain";
    case "storm":
      return "thunderstorm";
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

/** No weather data: fair-weather loop for the season, day = 7–19 Berlin time. */
function fallbackTrack(): SoundTrack {
  const { month, hour } = berlinNow();
  return fairTrack(seasonOf(month), hour >= 7 && hour < 19);
}

/** Track the "Berlin weather" option resolves to right now. */
export function weatherTrack(): Promise<SoundTrack> {
  return fetchBerlinWeather().then(
    (weather) => trackForWeather(weather.kind, weather.isDay),
    () => fallbackTrack(),
  );
}
