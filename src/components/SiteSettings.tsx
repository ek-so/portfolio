import * as React from "react";
import {
  CheckIcon,
  ChevronDownIcon,
  MonitorIcon,
  MoonIcon,
  SunIcon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  applyThemePreference,
  cycleTheme,
  PREFERENCES_EVENT,
  readSoundPreference,
  readThemePreference,
  AMBIENT_SOUNDS,
  SOUND_STORAGE_KEY,
  THEME_STORAGE_KEY,
  type SoundPreference,
  type SoundTrack,
  type ThemePreference,
} from "@/lib/preferences";
import { weatherTrack } from "@/lib/berlin-weather";
import { useCloseOnScroll } from "@/lib/use-close-on-scroll";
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

function soundName(sound: SoundPreference): string {
  switch (sound) {
    case "off":
      return "Sound off";
    case "weather":
      return "Berlin weather";
    case "birds":
      return "Birds";
    case "waterfall":
      return "Waterfall";
    case "ocean":
      return "Ocean";
    case "melody":
      return "Melody";
    default: {
      const _exhaustive: never = sound;
      return _exhaustive;
    }
  }
}

/** What the Weather option is playing right now. */
function trackName(track: SoundTrack): string {
  switch (track) {
    case "rain":
      return "Rain";
    case "wind":
      return "Wind";
    case "birds":
      return "Birds";
    case "waterfall":
      return "Waterfall";
    case "ocean":
      return "Ocean";
    case "melody":
      return "Melody";
    case "thunderstorm":
      return "Thunderstorm";
    case "fireplace":
      return "Fireplace";
    case "winter":
      return "Winter air";
    case "crickets":
      return "Crickets";
    case "leaves":
      return "Leaves";
    case "stars":
      return "Stars";
    default: {
      const _exhaustive: never = track;
      return _exhaustive;
    }
  }
}

/** Shared Appearance + Sound preference state (localStorage + sync event). */
export function useSitePreferences() {
  const [theme, setTheme] = React.useState<ThemePreference>("system");
  const [sound, setSound] = React.useState<SoundPreference>("off");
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

  const chooseSound = (next: SoundPreference) => {
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    setSound(next);
    notifyPreferences();
  };

  return { theme, sound, ready, onThemeClick, chooseSound };
}

type SoundMenuProps = {
  sound: SoundPreference;
  onChoose: (next: SoundPreference) => void;
  /** `label` — strip button with current sound name; `icon` — header icon button. */
  trigger: "label" | "icon";
};

/** Sound picker: Berlin weather, then fixed loops; "Sound off" pinned at the bottom while playing. */
function SoundMenu({ sound, onChoose, trigger }: SoundMenuProps) {
  const [open, setOpen] = React.useState(false);
  const [weatherNow, setWeatherNow] = React.useState<SoundTrack | null>(null);
  const label = `Sound: ${soundName(sound)}`;
  useCloseOnScroll(open, () => setOpen(false));

  React.useEffect(() => {
    if (!open) return;
    let cancelled = false;
    void weatherTrack().then((track) => {
      if (!cancelled) setWeatherNow(track);
    });
    return () => {
      cancelled = true;
    };
  }, [open]);

  const renderOption = (option: SoundPreference) => {
    const selected = sound === option;
    return (
      <Button
        key={option}
        type="button"
        role="menuitemradio"
        aria-checked={selected}
        variant="menu"
        size="default"
        className={cn(
          "text-description-accent w-full justify-start rounded-md px-3",
          selected && "text-primary",
        )}
        onClick={() => onChoose(option)}
      >
        {soundName(option)}
        {option === "weather" && weatherNow ? (
          <span className="text-muted">· {trackName(weatherNow)}</span>
        ) : null}
        {selected ? (
          <CheckIcon className="ml-auto size-4" strokeWidth={2.25} aria-hidden />
        ) : null}
      </Button>
    );
  };

  const icon =
    sound === "off" ? (
      <VolumeXIcon className="size-4" strokeWidth={2.25} aria-hidden />
    ) : (
      <Volume2Icon className="size-4" strokeWidth={2.25} aria-hidden />
    );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {trigger === "icon" ? (
          <Button type="button" variant="menu" size="icon" aria-label={label} title={label}>
            {icon}
          </Button>
        ) : (
          <Button
            type="button"
            variant="menu"
            size="default"
            aria-label={label}
            className="text-description-accent"
          >
            {icon}
            {soundName(sound)}
            <ChevronDownIcon
              className={cn("size-4 transition-transform duration-200", open && "rotate-180")}
              strokeWidth={2.25}
              aria-hidden
            />
          </Button>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="start"
        collisionPadding={16}
        className="flex w-56 flex-col p-2"
      >
        <div role="menu" aria-label="Sound" className="flex flex-col">
          {renderOption("weather")}
          {AMBIENT_SOUNDS.map(renderOption)}
        </div>
        {sound !== "off" ? (
          <div className="mt-2 border-t border-outline pt-2">
            <Button
              type="button"
              variant="menu"
              size="default"
              className="text-description-accent w-full justify-start rounded-md px-3"
              onClick={() => {
                onChoose("off");
                setOpen(false);
              }}
            >
              <VolumeXIcon className="size-4" strokeWidth={2.25} aria-hidden />
              Sound off
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  );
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
 * Appearance (System → Light → Dark) + Sound menu.
 * Theme is also applied by an inline head script to avoid a flash on load.
 */
export function SiteSettings({
  className,
  variant = "strip",
}: SiteSettingsProps) {
  const { theme, sound, onThemeClick, chooseSound } = useSitePreferences();

  if (variant === "icons") {
    return (
      <div className={cn("flex items-center gap-1", className)}>
        <SoundMenu sound={sound} onChoose={chooseSound} trigger="icon" />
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
      </div>
    );
  }

  return (
    <div className={cn("flex items-center", className)}>
      <SoundMenu sound={sound} onChoose={chooseSound} trigger="label" />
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
    </div>
  );
}
