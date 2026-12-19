import { computed, shallowRef, toValue, type ComputedRef, type MaybeRefOrGetter, type Ref } from 'vue';
import { useControllableState } from '../../internal/useControllableState';
import { useMediaClock } from '../../internal/useMediaClock';

export interface UsePlaybackOptions {
  /** Length, in seconds. */
  duration: MaybeRefOrGetter<number>;
  /** Controlled: playing now (a getter, usually `() => props.playing`). Leave it returning undefined to let the composable own it. */
  playing?: (() => boolean | undefined) | undefined;
  defaultPlaying?: boolean | undefined;
  onPlayingChange?: ((playing: boolean) => void) | undefined;
  /** Controlled: where playback is, in seconds. */
  time?: (() => number | undefined) | undefined;
  defaultTime?: number | undefined;
  onTimeChange?: ((time: number) => void) | undefined;
  /** Controlled: playback rate. */
  rate?: (() => number | undefined) | undefined;
  defaultRate?: number | undefined;
  onRateChange?: ((rate: number) => void) | undefined;
  /** The hidden <audio> or <video> that follows the state (its time is read back while it plays). */
  element?: Ref<HTMLMediaElement | null | undefined> | undefined;
  /** Playback reached the end. */
  onEnded?: (() => void) | undefined;
  /** Component name for the controlled / uncontrolled warning. */
  name?: string | undefined;
}

export interface UsePlaybackResult {
  playing: Ref<boolean>;
  time: Ref<number>;
  rate: Ref<number>;
  /** Not playing, and the time is at the end. */
  ended: ComputedRef<boolean>;
  setPlaying: (playing: boolean) => void;
  setTime: (time: number) => void;
  setRate: (rate: number) => void;
  /** Moves to `time`, kept inside the media (the last tenth of a second stays, so the end is not reached by a press). */
  seek: (time: number) => void;
  /** Pauses; or plays, from the start when it had ended. */
  toggle: () => void;
}

/**
 * usePlayback — the state every media player shares: playing, time and rate
 * (each controlled or left to the composable), a clamped `seek`, a `toggle`
 * that restarts from the end, and the clock that moves the time while it plays
 * and keeps a hidden media element in step.
 */
export function usePlayback(o: UsePlaybackOptions): UsePlaybackResult {
  const name = o.name ?? 'usePlayback';
  const [playing, setPlaying] = useControllableState<boolean>({ value: () => o.playing?.(), defaultValue: o.defaultPlaying ?? false, onChange: o.onPlayingChange, name: `${name} playing` });
  const [time, setTime] = useControllableState<number>({ value: () => o.time?.(), defaultValue: o.defaultTime ?? 0, onChange: o.onTimeChange, name: `${name} time` });
  const [rate, setRate] = useControllableState<number>({ value: () => o.rate?.(), defaultValue: o.defaultRate ?? 1, onChange: o.onRateChange, name: `${name} rate` });
  const d = () => Math.max(0, toValue(o.duration));

  useMediaClock(
    () => ({ playing: playing.value, time: time.value, duration: d(), rate: rate.value }),
    setTime,
    () => {
      setPlaying(false);
      o.onEnded?.();
    },
    o.element ?? shallowRef(null),
  );

  const seek = (v: number) => setTime(Math.min(Math.max(0, d() - 0.1), Math.max(0, v)));
  const toggle = () => {
    if (playing.value) return setPlaying(false);
    if (time.value >= d() - 0.1) setTime(0);
    setPlaying(true);
  };
  const ended = computed(() => !playing.value && d() > 0 && time.value >= d() - 0.1);
  return { playing, time, rate, ended, setPlaying, setTime, setRate, seek, toggle };
}
