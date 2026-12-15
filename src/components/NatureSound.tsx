import * as React from "react";
import { weatherTrack } from "@/lib/berlin-weather";
import {
  PREFERENCES_EVENT,
  readSoundPreference,
  type SoundTrack,
} from "@/lib/preferences";

/** Overall loudness (1 = each loop at its matched level). */
const VOLUME = 1;
/** Per-loop gain so every loop sits around −22 dB RMS without clipping. */
const LEVEL: Record<SoundTrack, number> = {
  rain: 1.8,
  wind: 1.45,
  birds: 1.15,
  waterfall: 0.95,
  ocean: 1.08,
  /** Music sits a touch under the nature loops. */
  melody: 1.3,
  /** Spiky loops (thunder, pops, crow calls) stay a little under so peaks don't clip. */
  thunderstorm: 1.4,
  fireplace: 2.4,
  winter: 2.2,
  crickets: 3.9,
  leaves: 3.8,
  /** Chime peaks already reach 0 dB. */
  stars: 1,
};
const FADE_IN_S = 1.6;
const FADE_OUT_S = 0.6;

type Voice = { track: SoundTrack; source: AudioBufferSourceNode; gain: GainNode };

/**
 * Ambient loop for the Sound menu: a chosen loop (CC0 recordings from
 * freesound.org in `public/sounds/`) or one picked from live Berlin weather.
 * Web Audio loops gaplessly; browsers only start audio after a user gesture,
 * so a stored choice waits for the first click or key.
 */
export function NatureSound() {
  React.useEffect(() => {
    let ctx: AudioContext | null = null;
    let voice: Voice | null = null;
    /** Track that should be playing; null = silent. */
    let wanted: SoundTrack | null = null;
    let request = 0;
    const buffers = new Map<SoundTrack, Promise<AudioBuffer>>();

    function ensureContext(): AudioContext {
      ctx ??= new AudioContext();
      if (ctx.state === "suspended") void ctx.resume();
      return ctx;
    }

    function loadBuffer(context: AudioContext, track: SoundTrack): Promise<AudioBuffer> {
      let pending = buffers.get(track);
      if (!pending) {
        pending = fetch(`/sounds/${track}.mp3`)
          .then((res) => res.arrayBuffer())
          .then((data) => context.decodeAudioData(data));
        pending.catch(() => buffers.delete(track));
        buffers.set(track, pending);
      }
      return pending;
    }

    function fadeOut(old: Voice) {
      if (!ctx) return;
      const now = ctx.currentTime;
      old.gain.gain.cancelScheduledValues(now);
      old.gain.gain.setValueAtTime(old.gain.gain.value, now);
      old.gain.gain.linearRampToValueAtTime(0, now + FADE_OUT_S);
      old.source.stop(now + FADE_OUT_S);
    }

    async function play(track: SoundTrack) {
      if (voice?.track === track) return;
      const id = ++request;
      const context = ensureContext();
      try {
        const audio = await loadBuffer(context, track);
        if (id !== request || wanted !== track) return;
        if (voice) fadeOut(voice);
        const gain = context.createGain();
        gain.gain.value = 0;
        gain.connect(context.destination);
        const source = context.createBufferSource();
        source.buffer = audio;
        source.loop = true;
        source.connect(gain);
        source.start();
        const now = context.currentTime;
        gain.gain.linearRampToValueAtTime(VOLUME * LEVEL[track], now + FADE_IN_S);
        voice = { track, source, gain };
      } catch {
        /* network / decode failure — stay silent */
      }
    }

    function silence() {
      request++;
      if (voice) fadeOut(voice);
      voice = null;
    }

    async function sync() {
      const preference = readSoundPreference();
      if (preference === "off") {
        wanted = null;
        silence();
        return;
      }
      // Create/resume the context inside the click that changed the choice.
      if (ctx || navigator.userActivation?.isActive) ensureContext();
      wanted = preference === "weather" ? await weatherTrack() : preference;
      if (readSoundPreference() === preference && wanted) void play(wanted);
    }

    function onGesture() {
      if (!wanted) return;
      ensureContext();
      void play(wanted);
    }

    function onVisibility() {
      if (!ctx) return;
      if (document.hidden) void ctx.suspend();
      else if (wanted) void ctx.resume();
    }

    const onSync = () => void sync();
    void sync();
    window.addEventListener(PREFERENCES_EVENT, onSync);
    window.addEventListener("storage", onSync);
    window.addEventListener("pointerdown", onGesture);
    window.addEventListener("keydown", onGesture);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener(PREFERENCES_EVENT, onSync);
      window.removeEventListener("storage", onSync);
      window.removeEventListener("pointerdown", onGesture);
      window.removeEventListener("keydown", onGesture);
      document.removeEventListener("visibilitychange", onVisibility);
      voice?.source.stop();
      void ctx?.close();
    };
  }, []);

  return null;
}
