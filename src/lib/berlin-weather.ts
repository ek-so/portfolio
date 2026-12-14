import type { SoundTrack } from "@/lib/preferences";

const BERLIN = { lat: 52.52, lon: 13.405 } as const;
const OPEN_METEO = `https://api.open-meteo.com/v1/forecast?latitude=${BERLIN.lat}&longitude=${BERLIN.lon}&current=temperature_2m,weather_code,is_day`;

export type WeatherKind =
  | "sun"
  | "partly"
  | "cloud"
  | "rain"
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
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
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

function trackForWeather(kind: WeatherKind, isDay: boolean): SoundTrack {
  switch (kind) {
    case "sun":
    case "partly":
      return isDay ? "birds" : "wind";
    case "cloud":
    case "fog":
    case "snow":
      return "wind";
    case "rain":
    case "storm":
      return "rain";
    default: {
      const _exhaustive: never = kind;
      return _exhaustive;
    }
  }
}

function fallbackTrack(): SoundTrack {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Berlin",
      hour: "2-digit",
      hour12: false,
    }).format(new Date()),
  );
  return hour >= 7 && hour < 19 ? "birds" : "wind";
}

/** Track the "Berlin weather" option resolves to right now. */
export function weatherTrack(): Promise<SoundTrack> {
  return fetchBerlinWeather().then(
    (weather) => trackForWeather(weather.kind, weather.isDay),
    () => fallbackTrack(),
  );
}
