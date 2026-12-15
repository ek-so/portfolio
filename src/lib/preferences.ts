export const THEME_STORAGE_KEY = "theme";
export const SOUND_STORAGE_KEY = "sound";
/** Fired on window when theme / sound preferences change in this tab. */
export const PREFERENCES_EVENT = "portfolio-preferences";

export type ThemePreference = "system" | "light" | "dark";
/** Loops in `public/sounds/<name>.mp3`. */
export type SoundTrack =
  | "rain"
  | "wind"
  | "birds"
  | "waterfall"
  | "ocean"
  | "melody"
  | "thunderstorm"
  | "fireplace"
  | "winter"
  | "crickets"
  | "leaves"
  | "stars";
/** Menu choices not tied to the weather. */
export type AmbientSound = "birds" | "waterfall" | "ocean" | "melody";
/** `weather` picks a loop from live Berlin weather, season and time of day. */
export type SoundPreference = "off" | "weather" | AmbientSound;

export const AMBIENT_SOUNDS: readonly AmbientSound[] = [
  "birds",
  "waterfall",
  "ocean",
  "melody",
];

export function isThemePreference(value: string | null): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

export function isSoundPreference(value: string | null): value is SoundPreference {
  return (
    value === "off" ||
    value === "weather" ||
    AMBIENT_SOUNDS.some((sound) => sound === value)
  );
}

export function readThemePreference(): ThemePreference {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(raw) ? raw : "system";
  } catch {
    return "system";
  }
}

export function readSoundPreference(): SoundPreference {
  try {
    const raw = localStorage.getItem(SOUND_STORAGE_KEY);
    // Older builds stored on/off, then rain / wind as direct picks.
    if (raw === "on" || raw === "rain" || raw === "wind") return "weather";
    return isSoundPreference(raw) ? raw : "off";
  } catch {
    return "off";
  }
}

export function systemPrefersDark(): boolean {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/** Apply resolved theme to <html> from a stored preference. */
export function applyThemePreference(preference: ThemePreference): void {
  const dark =
    preference === "dark" ||
    (preference === "system" && systemPrefersDark());
  document.documentElement.classList.toggle("dark", dark);
}

export function cycleTheme(current: ThemePreference): ThemePreference {
  switch (current) {
    case "system":
      return "light";
    case "light":
      return "dark";
    case "dark":
      return "system";
    default: {
      const _exhaustive: never = current;
      return _exhaustive;
    }
  }
}
