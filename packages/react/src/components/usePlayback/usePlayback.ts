import { useRef, type RefObject } from 'react';
import { useControllableState } from '../../internal/useControllableState';
import { useMediaClock } from '../../internal/useMediaClock';

export interface UsePlaybackOptions {
  /** Length, in seconds. */
  duration: number;
  /** Controlled: playing now. Leave undefined to let the hook own it. */
  playing?: boolean | undefined;
  defaultPlaying?: boolean | undefined;
  onPlayingChange?: ((playing: boolean) => void) | undefined;
  /** Controlled: where playback is, in seconds. */
  time?: number | undefined;
  defaultTime?: number | undefined;
  onTimeChange?: ((time: number) => void) | undefined;
  /** Controlled: playback rate. */
  rate?: number | undefined;
  defaultRate?: number | undefined;
  onRateChange?: ((rate: number) => void) | undefined;
  /** The hidden <audio> or <video> that follows the state (its time is read back while it plays). */
  element?: RefObject<HTMLMediaElement | null> | undefined;
  /** Playback reached the end. */
  onEnded?: (() => void) | undefined;
  /** Component name for the controlled / uncontrolled warning. */
  name?: string | undefined;
}

export interface UsePlaybackResult {
  playing: boolean;
  time: number;
  rate: number;
  /** Not playing, and the time is at the end. */
  ended: boolean;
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
 * (each controlled or left to the hook), a clamped `seek`, a `toggle` that
 * restarts from the end, and the clock that moves the time while it plays and
 * keeps a hidden media element in step.
 */
export function usePlayback({
  duration,
  playing: playingProp,
  defaultPlaying = false,
  onPlayingChange,
  time: timeProp,
  defaultTime = 0,
  onTimeChange,
  rate: rateProp,
  defaultRate = 1,
  onRateChange,
  element,
  onEnded,
  name = 'usePlayback',
}: UsePlaybackOptions): UsePlaybackResult {
  const [playing, setPlaying] = useControllableState({ value: playingProp, defaultValue: defaultPlaying, onChange: onPlayingChange, name: `${name} playing` });
  const [time, setTime] = useControllableState({ value: timeProp, defaultValue: defaultTime, onChange: onTimeChange, name: `${name} time` });
  const [rate, setRate] = useControllableState({ value: rateProp, defaultValue: defaultRate, onChange: onRateChange, name: `${name} rate` });
  const d = Math.max(0, duration);
  const fallback = useRef<HTMLMediaElement | null>(null);

  useMediaClock(
    { playing, time, duration: d, rate },
    setTime,
    () => {
      setPlaying(false);
      onEnded?.();
    },
    element ?? fallback,
  );

  const seek = (v: number) => setTime(Math.min(Math.max(0, d - 0.1), Math.max(0, v)));
  const toggle = () => {
    if (playing) return setPlaying(false);
    if (time >= d - 0.1) setTime(0);
    setPlaying(true);
  };
  const ended = !playing && d > 0 && time >= d - 0.1;
  return { playing, time, rate, ended, setPlaying, setTime, setRate, seek, toggle };
}
