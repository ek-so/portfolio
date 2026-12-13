import * as React from "react";
import {
  MonitorIcon,
  MoonIcon,
  SunIcon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  applyThemePreference,
  cycleTheme,
  readSoundPreference,
  readThemePreference,
  SOUND_STORAGE_KEY,
  THEME_STORAGE_KEY,
  type SoundPreference,
  type ThemePreference,
} from "@/lib/preferences";
import { cn } from "@/lib/utils";

export const PREFERENCES_EVENT = "portfolio-preferences";

function themeLabel(theme: ThemePreference): string {
  switch (theme) {
    case "system":
      return "Appearance: System (click for Light)";
    case "light":
      return "Appearance: Light (click for Dark)";
    case "dark":
      return "Appearance: Dark (click for System)";
    default: {
      const _exhaustive: never = theme;
      return _exhaustive;
    }
  }
}

export function ThemeIcon({ theme }: { theme: ThemePreference }) {
  const props = {
    className: "size-4",
    strokeWidth: 2.25,
    "aria-hidden": true as const,
  };
  switch (theme) {
    case "system":
      return <MonitorIcon {...props} />;
    case "light":
      return <SunIcon {...props} />;
    case "dark":
      return <MoonIcon {...props} />;
    default: {
      const _exhaustive: never = theme;
      return _exhaustive;
    }
  }
}

function notifyPreferences() {
  window.dispatchEvent(new Event(PREFERENCES_EVENT));
}

/** Visible label for the current theme on the strip button. */
function themeText(theme: ThemePreference): string {
  switch (theme) {
    case "light":
      return "Light mode";
    case "dark":
      return "Dark mode";
    case "system":
      return "Device mode";
    default: {
      const _exhaustive: never = theme;
      return _exhaustive;
    }
  }
}

/** Shared Appearance + Sound preference state (localStorage + sync event). */
export function useSitePreferences() {
  const [theme, setTheme] = React.useState<ThemePreference>("system");
  const [sound, setSound] = React.useState<SoundPreference>("on");
  const [ready, setReady] = React.useState(false);

  const syncFromStorage = React.useEffectEvent(() => {
    const nextTheme = readThemePreference();
    const nextSound = readSoundPreference();
    setTheme(nextTheme);
    setSound(nextSound);
    applyThemePreference(nextTheme);
  });

  React.useEffect(() => {
    syncFromStorage();
    setReady(true);
    const onSync = () => syncFromStorage();
    window.addEventListener(PREFERENCES_EVENT, onSync);
    window.addEventListener("storage", onSync);
    return () => {
      window.removeEventListener(PREFERENCES_EVENT, onSync);
      window.removeEventListener("storage", onSync);
    };
  }, []);

  React.useEffect(() => {
    if (!ready || theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyThemePreference("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [ready, theme]);

  const onThemeClick = () => {
    const next = cycleTheme(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* ignore quota / private mode */
    }
    setTheme(next);
    applyThemePreference(next);
    notifyPreferences();
  };

  const onSoundClick = () => {
    const next: SoundPreference = sound === "on" ? "off" : "on";
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    setSound(next);
    notifyPreferences();
  };

  const soundLabel =
    sound === "on"
      ? "Sound: On (click to mute)"
      : "Sound: Off (click to unmute)";

  return { theme, sound, ready, onThemeClick, onSoundClick, soundLabel };
}

type SiteSettingsProps = {
  className?: string;
  /**
   * `strip` — menu buttons labelled with the current mode / sound state (Berlin band).
   * `icons` — icon-only menu buttons (header settings cluster).
   */
  variant?: "strip" | "icons";
};

/**
 * Appearance (System → Light → Dark) + Sound on/off.
 * Theme is also applied by an inline head script to avoid a flash on load.
 */
export function SiteSettings({
  className,
  variant = "strip",
}: SiteSettingsProps) {
  const { theme, sound, onThemeClick, onSoundClick, soundLabel } =
    useSitePreferences();

  if (variant === "icons") {
    return (
      <div className={cn("flex items-center gap-1", className)}>
        <Button
          type="button"
          variant="menu"
          size="icon"
          aria-label={themeLabel(theme)}
          title={themeLabel(theme)}
          onClick={onThemeClick}
        >
          <ThemeIcon theme={theme} />
        </Button>
        <Button
          type="button"
          variant="menu"
          size="icon"
          aria-label={soundLabel}
          title={soundLabel}
          aria-pressed={sound === "on"}
          onClick={onSoundClick}
        >
          {sound === "on" ? (
            <Volume2Icon className="size-4" strokeWidth={2.25} aria-hidden />
          ) : (
            <VolumeXIcon className="size-4" strokeWidth={2.25} aria-hidden />
          )}
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <Button
        type="button"
        variant="menu"
        size="default"
        aria-label={themeLabel(theme)}
        title={themeLabel(theme)}
        className="text-description-accent"
        onClick={onThemeClick}
      >
        <ThemeIcon theme={theme} />
        {themeText(theme)}
      </Button>
      <Button
        type="button"
        variant="menu"
        size="default"
        aria-label={soundLabel}
        title={soundLabel}
        aria-pressed={sound === "on"}
        className="text-description-accent"
        onClick={onSoundClick}
      >
        {sound === "on" ? (
          <Volume2Icon className="size-4" strokeWidth={2.25} aria-hidden />
        ) : (
          <VolumeXIcon className="size-4" strokeWidth={2.25} aria-hidden />
        )}
        {sound === "on" ? "Sound on" : "Sound off"}
      </Button>
    </div>
  );
}
