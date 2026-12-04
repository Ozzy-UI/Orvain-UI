import { clamp } from '../helpers';
import { createProgressStore, prefersReducedMotion, type ProgressStore, type ProgressTranslate } from './core';

/* Gauge: the ink dial (Refined), the horizon arc with a vehicle, the level bar with peak hold. State and maths only. */

export interface GaugeScale {
  /** The end of the scale, in degrees either side. Default 35. */
  max: number;
  /** From here the reading is a warning. Default 25. */
  warn: number;
}

export const gaugeScale = (max = 35, warn = 25): GaugeScale => ({ max, warn });

const gaugeDirKey = (a: number) => (a === 0 ? 'level' : a < 0 ? 'left' : 'right');

/** The words of a reading: its direction and the sentence a screen reader gets. */
export function gaugeWords(t: ProgressTranslate, scale: GaugeScale) {
  const dir = (a: number) => t(`data.progress.gauge.${gaugeDirKey(a)}`);
  const text = (a: number) =>
    a === 0 ? t('data.progress.gauge.levelText') : t('data.progress.gauge.degreesText', { n: Math.abs(a), dir: dir(a).toLowerCase() }) + (Math.abs(a) > scale.warn ? t('data.progress.gauge.nearLimitText', { max: scale.max }) : '');
  return { dir, text };
}

const f2 = (n: number) => Number(n.toFixed(2));
const f1 = (n: number) => Number(n.toFixed(1));

/* ── Refined: the ink dial ── */

/** One side of the dial is this many dashes. */
const GAUGE_SIDE = 14;
const DASHES = 40;

const dialPoint = (i: number, r: number) => {
  const th = ((i * 360) / DASHES) * (Math.PI / 180);
  return [120 + Math.sin(th) * r, 120 - Math.cos(th) * r] as const;
};

/** The forty dashes of the dial (240 view box) and the two limit marks. */
export function gaugeDial() {
  const dashes = Array.from({ length: DASHES }, (_, i) => {
    const [x1, y1] = dialPoint(i, 86);
    const [x2, y2] = dialPoint(i, 102);
    return { index: i, ref: i === 20, x1: f2(x1), y1: f2(y1), x2: f2(x2), y2: f2(y2) };
  });
  const limits = [20 - GAUGE_SIDE, 20 + GAUGE_SIDE].map((i) => {
    const [x1, y1] = dialPoint(i, 108);
    const [x2, y2] = dialPoint(i, 116);
    return { x1: f2(x1), y1: f2(y1), x2: f2(x2), y2: f2(y2) };
  });
  return { dashes, limits };
}

/** Which dashes are lit for a reading, and which of those are in the warning part. */
export function gaugeDialLit(a: number, scale: GaugeScale) {
  const k = a === 0 ? 0 : Math.max(1, Math.round((Math.abs(a) / scale.max) * GAUGE_SIDE));
  const warnFrom = Math.round((scale.warn / scale.max) * GAUGE_SIDE);
  return Array.from({ length: DASHES }, (_, i) => {
    const off = a < 0 ? i - 20 : 20 - i;
    const on = a !== 0 && off >= 1 && off <= k;
    return { on, warn: on && off > warnFrom };
  });
}

/** The reading under the pointer on the dial: the angle of the pointer from the centre. */
export const gaugeDialAngle = (dx: number, dy: number, scale: GaugeScale) => clamp(Math.round((((Math.atan2(dx, dy) * 180) / Math.PI) / (GAUGE_SIDE * 9)) * scale.max), -scale.max, scale.max);

/* ── Horizon: the car tilts on an arc ── */

const H_CX = 160;
const H_CY = 178;
const H_R = 128;
const H_SPAN = 70;

const hPoint = (deg: number, r = H_R) => {
  const q = (deg * Math.PI) / 180;
  return [H_CX + Math.sin(q) * r, H_CY - Math.cos(q) * r] as const;
};

/** An arc of the horizon between two angles, as path data. */
function hArc(a: number, b: number) {
  if (a === b) return '';
  const [x1, y1] = hPoint(Math.min(a, b));
  const [x2, y2] = hPoint(Math.max(a, b));
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${H_R} ${H_R} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/** The horizon's fixed drawing: track, warning zones, ticks, edge labels, the sweep shown while calibrating. */
export function gaugeHorizonFrame(scale: GaugeScale) {
  const th = (v: number) => (v / scale.max) * H_SPAN;
  const w = th(scale.warn);
  const ticks = [-30, -15, 0, 15, 30]
    .map((tk) => Math.round((tk * scale.max) / 35))
    .map((v) => {
      const [x1, y1] = hPoint(th(v), H_R - 13);
      const [x2, y2] = hPoint(th(v), H_R - 19);
      const [tx, ty] = hPoint(th(v), H_R - 33);
      return { value: v, x1: f1(x1), y1: f1(y1), x2: f1(x2), y2: f1(y2), tx: f1(tx), ty: f1(ty + 4) };
    });
  const [lx, ly] = hPoint(-H_SPAN);
  const [rx] = hPoint(H_SPAN);
  const arcLen = (H_R * (2 * H_SPAN) * Math.PI) / 180;
  return {
    track: hArc(-H_SPAN, H_SPAN),
    zones: [hArc(-H_SPAN, -w), hArc(w, H_SPAN)],
    ticks,
    edge: { y: f1(ly + 26), left: f1(lx), right: f1(rx) },
    sweepDash: `46 ${Math.ceil(arcLen)}`,
    sweepEnd: `-${Math.round(arcLen - 46)}px`,
  };
}

/** Where the knob, the filled arcs and the car are for a reading. */
export function gaugeHorizonAt(a: number, scale: GaugeScale) {
  const th = (v: number) => (v / scale.max) * H_SPAN;
  const w = th(scale.warn);
  const tt = th(a);
  const [kx, ky] = hPoint(tt);
  return {
    fill: a === 0 ? '' : hArc(0, clamp(tt, -w, w)),
    warn: Math.abs(a) > scale.warn ? hArc(Math.sign(a) * w, tt) : '',
    knobX: f2(kx),
    knobY: f2(ky),
  };
}

/** The reading under the pointer on the horizon arc (the svg is 320 wide in its view box). */
export function gaugeHorizonAngle(clientX: number, clientY: number, rect: { left: number; top: number; width: number }, scale: GaugeScale) {
  const k = 320 / rect.width;
  const x = (clientX - rect.left) * k - H_CX;
  const y = H_CY - (clientY - rect.top) * k;
  return clamp(Math.round((((Math.atan2(x, Math.max(y, 1)) * 180) / Math.PI) / H_SPAN) * scale.max), -scale.max, scale.max);
}

/* ── Level: a two-sided bar with peak hold ── */

const levelPos = (v: number, scale: GaugeScale) => 50 + (v / scale.max) * 50;

/** The bar's parts for a reading and its peaks, as percentages of the track. */
export function gaugeLevelAt(a: number, peakL: number, peakR: number, scale: GaugeScale) {
  const c = clamp(a, -scale.warn, scale.warn);
  const over = Math.abs(a) > scale.warn;
  const edge = Math.sign(a) * scale.warn;
  return {
    zoneWidth: ((scale.max - scale.warn) / (2 * scale.max)) * 100,
    main: { left: Math.min(levelPos(c, scale), 50), width: Math.abs(levelPos(c, scale) - 50), side: a < 0 ? 'l' : 'r' },
    warn: { show: over, left: Math.min(levelPos(a, scale), levelPos(edge, scale)), width: Math.abs(levelPos(a, scale) - levelPos(edge, scale)), side: a < 0 ? 'l' : 'r' },
    over,
    peakL: { left: levelPos(-peakL, scale), off: !peakL },
    peakR: { left: levelPos(peakR, scale), off: !peakR },
  };
}

/** The reading under the pointer on the level bar. */
export const gaugeLevelAngle = (clientX: number, rect: { left: number; width: number }, scale: GaugeScale) => clamp(Math.round((((clientX - rect.left) / rect.width) * 2 - 1) * scale.max), -scale.max, scale.max);

/* ── The machine of the three gauges: the reading, the Live feed, calibrating and the peaks ── */

export interface GaugeState {
  value: number;
  /** The Live feed is running. */
  live: boolean;
  /** The horizon is recalibrating. */
  busy: boolean;
  /** Set when a calibration finished, until the next change. */
  calibrated: boolean;
  peakL: number;
  peakR: number;
}

export interface GaugeEvents {
  onValueChange?: ((value: number) => void) | undefined;
}

export interface GaugeMachine {
  store: ProgressStore<GaugeState>;
  /** The latest callbacks; call on every render. */
  listen: (events: GaugeEvents) => void;
  /** The end of the scale, in degrees either side; read when a value is set. */
  configure: (config: { max: number }) => void;
  /** The reading was set by the person: the Live feed lets go. Ignored while calibrating. */
  user: (value: number) => void;
  toggleLive: () => void;
  calibrate: () => void;
  resetPeaks: () => void;
  destroy: () => void;
}

export function createGaugeMachine(config: { max: number; value?: number; peaks?: { left: number; right: number } }, random: () => number = Math.random): GaugeMachine {
  let max = config.max;
  const peaks = config.peaks ?? { left: 12, right: 7 };
  const store = createProgressStore<GaugeState>({ value: clamp(config.value ?? -4, -max, max), live: false, busy: false, calibrated: false, peakL: peaks.left, peakR: peaks.right });
  let events: GaugeEvents = {};
  let feed: ReturnType<typeof setInterval> | undefined;
  let calTimer: ReturnType<typeof setTimeout> | undefined;
  const stopFeed = () => {
    clearInterval(feed);
    feed = undefined;
    if (store.get().live) store.set({ live: false });
  };
  const apply = (value: number) => {
    const s = store.get();
    store.set({ value, calibrated: false, peakL: value < 0 ? Math.max(s.peakL, -value) : s.peakL, peakR: value > 0 ? Math.max(s.peakR, value) : s.peakR });
    events.onValueChange?.(value);
  };
  const machine: GaugeMachine = {
    store,
    listen: (next) => {
      events = next;
    },
    configure: (next) => {
      max = next.max;
    },
    user: (value) => {
      if (store.get().busy) return;
      stopFeed();
      apply(clamp(value, -max, max));
    },
    toggleLive: () => {
      if (store.get().live) {
        stopFeed();
        return;
      }
      store.set({ live: true });
      feed = setInterval(() => {
        const a = store.get().value;
        apply(clamp(Math.round(a + -a * 0.18 + (random() * 14 - 7)), -33, 33));
      }, 900);
    },
    calibrate: () => {
      if (store.get().busy) return;
      stopFeed();
      store.set({ busy: true, calibrated: false });
      calTimer = setTimeout(
        () => {
          store.set({ busy: false });
          apply(0);
          store.set({ calibrated: true });
        },
        prefersReducedMotion() ? 700 : 2000,
      );
    },
    resetPeaks: () => {
      const a = store.get().value;
      store.set({ peakL: a < 0 ? -a : 0, peakR: a > 0 ? a : 0 });
    },
    destroy: () => {
      clearInterval(feed);
      clearTimeout(calTimer);
    },
  };
  return machine;
}

