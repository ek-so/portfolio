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

function ThemeIcon({ theme }: { theme: ThemePreference }) {
  const props = { className: "size-4", strokeWidth: 2.25, "aria-hidden": true as const };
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

/**
 * Appearance (System → Light → Dark) + Sound on/off for the SocialProof strip.
 * Theme is also applied by an inline head script to avoid a flash on load.
 */
export function SiteSettings({ className }: { className?: string }) {
  const [theme, setTheme] = React.useState<ThemePreference>("system");
  const [sound, setSound] = React.useState<SoundPreference>("on");
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    const nextTheme = readThemePreference();
    const nextSound = readSoundPreference();
    setTheme(nextTheme);
    setSound(nextSound);
    applyThemePreference(nextTheme);
    setReady(true);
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
  };

  const onSoundClick = () => {
    const next: SoundPreference = sound === "on" ? "off" : "on";
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    setSound(next);
  };

  const soundLabel =
    sound === "on"
      ? "Sound: On (click to mute)"
      : "Sound: Off (click to unmute)";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
        aria-label={themeLabel(theme)}
        title={themeLabel(theme)}
        onClick={onThemeClick}
      >
        <ThemeIcon theme={theme} />
      </Button>
      <Button
        type="button"
        variant="outline"
        size="icon-sm"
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
