/**
 * The upload progress line, as motion maths only. A stroke along the bottom of
 * its host rides `lift` px above the edge, taut, while it runs. Pause lets go:
 * the right end drops first, the line bows deepest near its right end and
 * springs flat at `rest` px in a muted tone (about 600 ms). Resume re-tensions
 * it: straight, a small overshoot, back to brand. An error kinks it where the
 * transfer broke; finishing contracts it into the start. The motion builds path
 * data and tells the view which tone it is in; the view draws the <svg>.
 * Reduced motion: no movement, tone only.
 */

export type UploadLineTone = 'brand' | 'muted' | 'err' | 'ok' | 'gone';

export interface UploadLineOptions {
  lift?: number | undefined;
  rest?: number | undefined;
  sag?: number | undefined;
  /** Stroke width. */
  sw?: number | undefined;
  /** Inset of the line from the host's ends: the stroke starts and ends this far outside the host. */
  inset?: number | undefined;
  /** Diameter of the comet head (0 for none). */
  head?: number | undefined;
  streak?: boolean | undefined;
  reducedMotion?: (() => boolean) | undefined;
}

export interface UploadLineFrame {
  width: number;
  height: number;
  /** Path data of the line up to the head (before a kink). */
  main: string;
  /** Path data after the kink (drawn in the error tone). */
  err: string;
  /** The same path, for the travelling streak. */
  streak: string;
  /** Where the comet head sits, or null. */
  head: { x: number; y: number } | null;
  /** True while there is nothing to draw yet. */
  headHidden: boolean;
}

export interface UploadLineStatus {
  tone: UploadLineTone;
  slack: boolean;
  kinked: boolean;
  healing: boolean;
}

const spring = (x: number): number => (x >= 1 ? 1 : 1 - Math.exp(-6 * x) * Math.cos(10 * x));
const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;

export class UploadLineMotion {
  private o: { lift: number; rest: number; sag: number; sw: number; inset: number; head: number; streak: boolean };
  private rm: () => boolean;
  private H: number;
  private RUN: number;
  private REST: number;
  private W = 1;
  private pct = 0;
  private yL: number;
  private yR: number;
  private bow = 0;
  private rip = 0;
  private ripPh = 0;
  private raf = 0;
  private tt: ReturnType<typeof setTimeout> | undefined;
  private slack = false;
  private kx: number | null = null;
  private kd = 0;
  private x0 = 0;
  private status: UploadLineStatus = { tone: 'brand', slack: false, kinked: false, healing: false };

  constructor(
    options: UploadLineOptions,
    private onFrame: (frame: UploadLineFrame) => void,
    private onStatus: (status: UploadLineStatus) => void,
  ) {
    this.o = { lift: options.lift ?? 7, rest: options.rest ?? 3, sag: options.sag ?? 6, sw: options.sw ?? 2, inset: options.inset ?? 0, head: options.head ?? 0, streak: options.streak ?? false };
    this.rm = options.reducedMotion ?? (() => false);
    this.H = this.o.lift + 4 + (this.o.head ? this.o.head / 2 : 0);
    this.RUN = this.H - this.o.lift;
    this.REST = this.H - this.o.rest;
    this.yL = this.yR = this.RUN;
    this.draw();
  }

  get height(): number {
    return this.H;
  }
  /** The x the line has reached, in host pixels. */
  get x(): number {
    return Math.max(0, Math.min(this.W, ((this.W + this.o.inset * 2) * this.pct) / 100 - this.o.inset));
  }
  get width(): number {
    return this.W;
  }

  setWidth(w: number): void {
    this.W = w || 1;
    this.draw();
  }
  set(pct: number): void {
    this.pct = pct;
    this.draw();
  }
  destroy(): void {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.tt);
  }

  private setStatus(p: Partial<UploadLineStatus>): void {
    this.status = { ...this.status, ...p };
    this.onStatus(this.status);
  }
  tone(t: UploadLineTone): void {
    this.setStatus({ tone: t });
  }

  private yAt(s: number): number {
    const { sw } = this.o;
    let y = lerp(this.yL, this.yR, s) + this.bow * Math.pow(s, 1.4) * (1 - s) * 4.2 * (s > 0.02 ? 1 : 0);
    if (this.rip) y += this.rip * Math.sin(2 * Math.PI * (s * 2.2 - this.ripPh)) * Math.exp(-Math.pow((s - this.ripPh / 2.2) * 2.4, 2));
    return Math.min(this.H - sw / 2, Math.max(sw / 2, y));
  }

  private draw(): void {
    const { sw, head } = this.o;
    const W = this.W;
    const x = this.x;
    const a = sw / 2;
    const xs = Math.max(a, this.x0);
    const frame: UploadLineFrame = { width: W, height: this.H, main: '', err: '', streak: '', head: null, headHidden: false };
    if (x - xs < 1) {
      frame.headHidden = !(this.x0 > 0);
      if (head) frame.head = { x: Math.max(x, a), y: this.yR };
      this.onFrame(frame);
      return;
    }
    const N = Math.max(8, Math.min(48, Math.round((x - xs) / 8)));
    const pts: [number, number][] = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      const px = xs + (x - a - xs) * s;
      let y = this.yAt(s);
      if (this.kx != null && this.kd) y += this.kd * Math.max(0, 1 - Math.abs(px - this.kx) / 5);
      pts.push([px, y]);
    }
    const d = (ps: [number, number][]): string => (ps.length ? 'M' + ps.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(2)).join('L') : '');
    if (this.kx != null && this.kx < x) {
      const kx = this.kx;
      const i = pts.findIndex((p) => p[0] >= kx);
      frame.main = d(pts.slice(0, i + 1));
      frame.err = d(pts.slice(i));
    } else {
      frame.main = d(pts);
    }
    frame.streak = d(pts);
    const last = pts[pts.length - 1] as [number, number];
    if (head) frame.head = { x: last[0], y: last[1] };
    this.onFrame(frame);
  }

  private run(dur: number, f: (p: number) => void): void {
    cancelAnimationFrame(this.raf);
    const t0 = performance.now();
    const step = (t: number): void => {
      const p = Math.min(1, (t - t0) / dur);
      f(p);
      this.draw();
      if (p < 1) this.raf = requestAnimationFrame(step);
    };
    this.raf = requestAnimationFrame(step);
  }

  /** Lets go: slack, muted. `animate` false jumps straight to the end state. */
  pause(animate = true): void {
    this.slack = true;
    clearTimeout(this.tt);
    this.setStatus({ slack: true });
    if (!animate || this.rm()) {
      this.tone('muted');
      cancelAnimationFrame(this.raf);
      this.yL = this.yR = this.REST;
      this.bow = this.rip = 0;
      this.draw();
      return;
    }
    this.tt = setTimeout(() => {
      if (this.slack && this.status.tone !== 'err') this.tone('muted');
    }, 260);
    const fL = this.yL;
    const fR = this.yR;
    const { sag } = this.o;
    this.run(640, (p) => {
      this.yR = lerp(fR, this.REST, spring(p * 1.35));
      this.yL = lerp(fL, this.REST, spring(Math.max(0, p * 1.35 - 0.35)));
      this.bow = sag * Math.sin(Math.PI * Math.min(1, p * 1.15)) * (1 - p) * 1.6;
      this.rip = 0;
      if (p === 1) {
        this.yL = this.yR = this.REST;
        this.bow = 0;
      }
    });
  }

  /** Re-tensions: straight, a small overshoot, back to brand. */
  resume(tone: UploadLineTone = 'brand', ripple = true): void {
    if (!this.slack && !ripple) {
      this.tone(tone);
      return;
    }
    this.slack = false;
    clearTimeout(this.tt);
    this.setStatus({ slack: false, tone });
    if (this.rm()) {
      cancelAnimationFrame(this.raf);
      this.yL = this.yR = this.RUN;
      this.bow = this.rip = 0;
      this.draw();
      return;
    }
    const fL = this.yL;
    const fR = this.yR;
    this.run(760, (p) => {
      const k = spring(Math.min(1, p * 1.5));
      this.yL = lerp(fL, this.RUN, k);
      this.yR = lerp(fR, this.RUN, k);
      this.bow = 0;
      this.rip = ripple ? 1.6 * (1 - p) : 0;
      this.ripPh = p * 2.6;
      if (p === 1) {
        this.yL = this.yR = this.RUN;
        this.rip = 0;
      }
    });
  }

  /** A kink where the transfer broke (on), or healed again (off). */
  kink(on: boolean): void {
    if (on) {
      this.kx = this.x;
      this.setStatus({ tone: this.status.tone === 'muted' ? 'muted' : 'brand', kinked: true });
      if (this.rm()) {
        this.kd = 3;
        this.draw();
        return;
      }
      this.run(420, (p) => {
        this.kd = 3 * spring(p);
      });
    } else {
      this.setStatus({ kinked: false });
      if (this.rm()) {
        this.kd = 0;
        this.kx = null;
        this.draw();
        return;
      }
      this.setStatus({ healing: true });
      this.run(520, (p) => {
        this.kd = 3 * (1 - spring(p));
        if (p === 1) {
          this.kx = null;
          this.kd = 0;
          this.setStatus({ healing: false });
        }
      });
    }
  }

  /** The finish: the line contracts into its start, then `done` runs (a check takes its place). */
  contract(done?: () => void): void {
    if (this.rm()) {
      this.x0 = this.W;
      this.draw();
      done?.();
      return;
    }
    const x = this.x;
    this.run(420, (p) => {
      this.x0 = x * (1 - Math.pow(1 - p, 3));
    });
    setTimeout(() => done?.(), 430);
  }

  reset(): void {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.tt);
    this.x0 = 0;
    this.kx = null;
    this.kd = 0;
    this.yL = this.yR = this.RUN;
    this.bow = this.rip = 0;
    this.slack = false;
    this.setStatus({ slack: false, kinked: false, healing: false, tone: 'brand' });
    this.draw();
  }
}
