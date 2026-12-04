/**
 * The voice waveform of the text-area blocks: a live trace of mirrored 2px rounded
 * bars that glides left while recording, and a static clip with a playhead for the
 * review and the voice-note tile. Drawn on a canvas in the element's text colour.
 * Browser-only. A simulated speech envelope stands in for the microphone.
 */
const W = 2;
const GAP = 3;
const STEP = W + GAP;

function fit(cv: HTMLCanvasElement) {
  const r = cv.getBoundingClientRect();
  const d = Math.min(2, (typeof devicePixelRatio === 'number' && devicePixelRatio) || 1);
  const width = Math.max(1, Math.round(r.width));
  const height = Math.max(1, Math.round(r.height));
  if (cv.width !== width * d || cv.height !== height * d) {
    cv.width = width * d;
    cv.height = height * d;
  }
  const g = cv.getContext('2d');
  if (!g) return null;
  g.setTransform(d, 0, 0, d, 0, 0);
  return { g, width, height, col: getComputedStyle(cv).color };
}

function bar(g: CanvasRenderingContext2D, x: number, cy: number, h: number) {
  if (h <= 2.5) {
    g.beginPath();
    g.arc(x, cy, W / 2, 0, Math.PI * 2);
    g.fillStyle = g.strokeStyle as string;
    g.fill();
    return;
  }
  g.beginPath();
  g.moveTo(x, cy - h / 2 + 1);
  g.lineTo(x, cy + h / 2 - 1);
  g.stroke();
}

/** A smoothed, speech-like envelope: syllable bursts and short pauses, eased toward each target. */
function taEnvelope() {
  let a = 0.05;
  let tgt = 0.6;
  let until = 0;
  let n = 0;
  return (now: number, dt: number) => {
    if (now > until) {
      n++;
      const pause = n % 7 === 0 || n % 11 === 0;
      tgt = pause ? 0.04 : 0.32 + 0.62 * Math.abs(Math.sin(n * 2.399) * Math.cos(n * 0.77));
      until = now + (pause ? 260 + 180 * Math.abs(Math.sin(n)) : 120 + 110 * Math.abs(Math.cos(n * 1.3)));
    }
    a += (tgt - a) * Math.min(1, dt / 90);
    return a;
  };
}

/** A believable clip for a voice note that was not recorded here. */
export function taFakeAmps(n = 60): number[] {
  const e = taEnvelope();
  const out: number[] = [];
  for (let i = 0; i < n; i++) out.push(Math.max(0.05, e(i * 80, 80)));
  return out;
}

export interface TaLiveWave {
  stop(): void;
  /** The levels recorded so far (0–1). */
  amps(): number[];
}

/** Draws the live trace: bars enter at the right and glide left; the newest are full, older ones fade. */
export function taLiveWave(cv: HTMLCanvasElement, reduced = false): TaLiveWave {
  const speed = 42;
  const amps: { a: number; d: number; pre?: boolean }[] = [];
  const env = taEnvelope();
  let raf = 0;
  let last = performance.now();
  const t0 = last;
  let dist = 0;
  let nextAt = 0;
  let lastSec = -1;
  for (let d = -Math.ceil(1400 / STEP) * STEP; d < 0; d += STEP) amps.push({ a: 0, d, pre: true });
  const draw = () => {
    const f = fit(cv);
    if (!f) return;
    const { g, width, height, col } = f;
    const cy = height / 2;
    const maxH = height * 0.9;
    g.clearRect(0, 0, width, height);
    g.strokeStyle = col;
    g.lineWidth = W;
    g.lineCap = 'round';
    const right = width - 2;
    for (let i = amps.length - 1; i >= 0; i--) {
      const x = right - (dist - amps[i]!.d);
      if (x < -2) break;
      const fromRight = right - x;
      const newest = fromRight <= STEP * 6;
      let al = newest ? 1 : Math.max(0.45, 1 - ((fromRight - STEP * 6) / Math.max(1, width - STEP * 6)) * 0.55);
      al *= Math.min(1, Math.max(0, x / 28));
      g.globalAlpha = al;
      bar(g, x, cy, amps[i]!.a * maxH);
    }
    g.globalAlpha = 1;
  };
  const tick = (now: number) => {
    const dt = Math.min(64, now - last);
    last = now;
    const a = env(now, dt);
    if (reduced) {
      const s = Math.floor((now - t0) / 1000);
      if (s !== lastSec) {
        lastSec = s;
        while (nextAt <= (s + 1) * STEP * 8) {
          amps.push({ a: Math.max(0.05, env(now + amps.length * 140, 140)), d: nextAt });
          nextAt += STEP;
        }
        dist = nextAt - STEP;
        draw();
      }
    } else {
      dist += (speed * dt) / 1000;
      while (nextAt <= dist) {
        amps.push({ a: Math.max(0.05, a * (0.82 + 0.18 * Math.sin(amps.length * 1.9))), d: nextAt });
        nextAt += STEP;
      }
      draw();
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return { stop: () => cancelAnimationFrame(raf), amps: () => amps.filter((x) => !x.pre).map((x) => x.a) };
}

/** The stopped clip: played bars full, the rest 40%, a 2px playhead. `p` is 0–1. */
export function taClipWave(cv: HTMLCanvasElement, amps: readonly number[], p: number, maxScale = 0.86) {
  const f = fit(cv);
  if (!f) return;
  const { g, width, height, col } = f;
  const cy = height / 2;
  const n = Math.max(1, Math.floor((width - 2) / STEP));
  g.clearRect(0, 0, width, height);
  g.strokeStyle = col;
  g.lineWidth = W;
  g.lineCap = 'round';
  const src = amps.length ? amps : [0.3];
  for (let i = 0; i < n; i++) {
    const a0 = Math.floor((i / n) * src.length);
    const a1 = Math.max(a0 + 1, Math.floor(((i + 1) / n) * src.length));
    let m = 0;
    for (let k = a0; k < a1 && k < src.length; k++) m = Math.max(m, src[k]!);
    const x = 1 + i * STEP;
    g.globalAlpha = x <= p * width ? 1 : 0.4;
    bar(g, x, cy, m * height * maxScale);
  }
  if (p > 0 && p < 1) {
    g.globalAlpha = 1;
    g.lineWidth = 2;
    const x = Math.max(1, Math.min(width - 1, p * width));
    g.beginPath();
    g.moveTo(x, 2);
    g.lineTo(x, height - 2);
    g.stroke();
  }
  g.globalAlpha = 1;
}

/** "0:07". */
export const taClock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
