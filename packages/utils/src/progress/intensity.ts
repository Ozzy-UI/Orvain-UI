import { clamp } from '../helpers';
import { createProgressClock, createProgressStore, type ProgressStore } from './core';

/* Intensity: a setting with a name, a scale and a sentence (Refined), and Auto that follows the room. State and maths only. */

export type IntensityZone = 'low' | 'medium' | 'high';

export const intensityZone = (v: number): IntensityZone => (v <= 32 ? 'low' : v <= 67 ? 'medium' : 'high');

/** Eleven ticks every 10%, a major one at 0, 50 and 100. */
export const INTENSITY_TICKS = Array.from({ length: 11 }, (_, i) => ({ major: i % 5 === 0, left: `calc(16px + (100% - 32px) * ${i / 10})` }));

/** Auto's twenty segments: the lit ones, the edge one and the one that carries the focus ring. */
export function intensitySegments(value: number) {
  const n = Math.round(value / 5);
  return Array.from({ length: 20 }, (_, i) => ({ index: i, on: i < n - 1, edge: i === n - 1, focus: i === Math.max(n - 1, 0) }));
}

/** The three bands under Auto's segments: first and last segment of each, as pixel offsets for a track of this width. */
export function intensityBands(trackWidth: number) {
  const W = trackWidth - 8;
  const gap = 4;
  const w = (W - gap * 19) / 20;
  const x = (k: number) => 4 + k * (w + gap);
  return ([['low', 0, 5], ['medium', 6, 12], ['high', 13, 19]] as const).map(([zone, a, b]) => ({ zone, left: x(a), width: x(b) + w - x(a) }));
}

/** Noise in dB to the intensity Auto picks (5% steps, 10 to 90). */
const intensityFromNoise = (noise: number) => clamp(Math.round((((noise + 56) / 30) * 100) / 5) * 5, 10, 90);

/** The room meter's fill, as a fraction of its track. */
export const intensityRoomFill = (noise: number) => clamp((noise + 62) / 40, 0.04, 1);

export interface AutoState {
  value: number;
  auto: boolean;
  /** Room noise in dB, eased toward its target. */
  noise: number;
}

export interface AutoEvents {
  onValueChange?: ((value: number) => void) | undefined;
  onAutoChange?: ((auto: boolean) => void) | undefined;
  /** Said to the live region. */
  onSay?: ((key: 'autoOn' | 'autoOff' | 'autoOffSet', value: number) => void) | undefined;
}

export interface AutoMachine {
  store: ProgressStore<AutoState>;
  /** The latest callbacks; call on every render. */
  listen: (events: AutoEvents) => void;
  /** The slider was used: Auto lets go. */
  setValue: (value: number) => void;
  toggle: () => void;
  start: () => void;
  destroy: () => void;
}

/** Intensity, auto: the room drifts; while Auto is on the slider follows it, touching the slider takes over. */
export function createAutoMachine(defaultValue = 40, defaultAuto = true, random: () => number = Math.random): AutoMachine {
  const noise0 = -41;
  const store = createProgressStore<AutoState>({ value: defaultAuto ? intensityFromNoise(noise0) : clamp(defaultValue, 0, 100), auto: defaultAuto, noise: noise0 });
  let target = noise0;
  let acc = 0;
  let events: AutoEvents = {};
  const machine: AutoMachine = {
    store,
    listen: (next) => {
      events = next;
    },
    setValue: (value) => {
      const s = store.get();
      if (value !== s.value || s.auto) {
        store.set({ value, auto: false });
        events.onValueChange?.(value);
      }
      if (s.auto) {
        events.onSay?.('autoOffSet', value);
        events.onAutoChange?.(false);
      }
    },
    toggle: () => {
      const s = store.get();
      const auto = !s.auto;
      const value = auto ? intensityFromNoise(s.noise) : s.value;
      store.set({ auto, value });
      events.onSay?.(auto ? 'autoOn' : 'autoOff', value);
      events.onAutoChange?.(auto);
      events.onValueChange?.(value);
    },
    start: () => clock.start(),
    destroy: () => clock.stop(),
  };
  const clock = createProgressClock((dt) => {
    acc += dt;
    const s = store.get();
    const noise = s.noise + (target - s.noise) * Math.min(1, dt / 600);
    let value = s.value;
    if (acc > 1400) {
      acc = 0;
      target = clamp(target + (random() - 0.5) * 12, -54, -28);
      if (s.auto) {
        const next = intensityFromNoise(noise);
        if (next !== value) {
          value = next;
          events.onValueChange?.(value);
        }
      }
    }
    store.set({ noise, value });
  });
  return machine;
}
