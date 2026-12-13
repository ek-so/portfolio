export const THEME_STORAGE_KEY = "theme";
export const SOUND_STORAGE_KEY = "sound";

export type ThemePreference = "system" | "light" | "dark";
export type SoundPreference = "on" | "off";

export function isThemePreference(value: string | null): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

export function isSoundPreference(value: string | null): value is SoundPreference {
  return value === "on" || value === "off";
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
    return isSoundPreference(raw) ? raw : "on";
  } catch {
    return "on";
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
