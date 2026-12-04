// One playback clock for the media players (video, audio, voice note). The
// player's state owns the time; a real <video> / <audio> element follows it
// when there is one, and while that element plays the clock reads its time
// back. With no element, or before the media can play (autoplay refused, no
// source, a still in docs), the clock runs on its own, so the bar, the wave,
// the captions and the transcript always move together.

export interface MediaClockState {
  playing: boolean;
  /** Where playback is, in seconds. */
  time: number;
  /** Length, in seconds. */
  duration: number;
  /** Playback rate. */
  rate: number;
}

export interface MediaClockOptions {
  /** The player's state as it is now. */
  read: () => MediaClockState;
  /** The media element to drive, if any. */
  element?: () => HTMLMediaElement | null | undefined;
  /** The time moved (every frame while playing). */
  tick: (time: number) => void;
  /** Playback reached the end. */
  end: () => void;
}

/** Drives a player's time on animation frames while it plays; see the file note. */
export class MediaClock {
  private raf = 0;
  private last = 0;
  private alive = false;
  /** play() was refused (autoplay with sound): wait for the next press. */
  private refused = false;
  private asked = false;

  constructor(private readonly o: MediaClockOptions) {}

  /** Starts the frame loop (call once on mount). */
  start(): void {
    if (this.alive || typeof requestAnimationFrame !== 'function') return;
    this.alive = true;
    this.last = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const frame = (now: number) => {
      if (!this.alive) return;
      const dt = Math.min(0.1, Math.max(0, (now - this.last) / 1000));
      this.last = now;
      this.step(dt);
      this.raf = requestAnimationFrame(frame);
    };
    this.raf = requestAnimationFrame(frame);
  }

  /** Stops the loop and pauses the element (call on unmount). */
  stop(): void {
    this.alive = false;
    if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(this.raf);
    const el = this.o.element?.();
    if (el && !el.paused) el.pause();
  }

  /** One frame: move the time, and keep the element in step. Exposed for tests. */
  step(dt: number): void {
    const s = this.o.read();
    const el = this.o.element?.() ?? null;
    if (el) this.follow(el, s);
    if (!s.playing) return;
    const t =
      el && !el.paused && !el.seeking && el.readyState >= 3 && Math.abs(el.currentTime - s.time) < 0.4 ? el.currentTime : s.time + dt * s.rate;
    if (t >= s.duration - 0.05) {
      this.o.tick(s.duration);
      this.o.end();
      return;
    }
    this.o.tick(t);
  }

  private follow(el: HTMLMediaElement, s: MediaClockState): void {
    if (el.readyState < 1) {
      // Nothing loaded yet (preload="none"): play() starts the load, and a time set
      // now becomes where it starts.
      if (s.playing) {
        if (s.time > 0 && Math.abs(el.currentTime - s.time) > 0.05) {
          try {
            el.currentTime = s.time;
          } catch {
            /* applied once loaded */
          }
        }
        this.ask(el);
      }
      return;
    }
    if (!el.seeking && Math.abs(el.currentTime - s.time) > (s.playing ? 0.4 : 0.05)) {
      try {
        el.currentTime = Math.min(s.time, Math.max(0, s.duration - 0.05));
      } catch {
        /* not seekable yet */
      }
    }
    if (el.playbackRate !== s.rate) el.playbackRate = s.rate;
    if (!s.playing) {
      this.refused = false;
      if (!el.paused) el.pause();
      return;
    }
    this.ask(el);
  }

  /** Asks the element to play, once, unless it was refused. */
  private ask(el: HTMLMediaElement): void {
    if (el.paused && !this.refused && !this.asked) {
      this.asked = true;
      const p = el.play();
      const done = () => {
        this.asked = false;
      };
      if (p && typeof p.then === 'function')
        p.then(done, () => {
          this.refused = true;
          done();
        });
      else done();
    }
  }
}
