import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';
import { taClipWave, taReducedMotion } from '@orvain/utils';

/** Plays a recorded clip (simulated: a position that advances) on a canvas wave with a scrubbable slider. */
export function useClip(seconds: () => number, amps: () => readonly number[], maxScale?: number) {
  const cv = ref<HTMLCanvasElement | null>(null);
  const p = ref(0);
  const playing = ref(false);
  let t0 = 0;
  let p0 = 0;
  let raf: ReturnType<typeof setInterval> | number = 0;
  let ro: ResizeObserver | undefined;

  const paint = () => {
    if (cv.value) taClipWave(cv.value, amps(), p.value, maxScale);
  };
  watch([p, amps], paint, { flush: 'post' });
  onMounted(() => {
    paint();
    if (cv.value && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(paint);
      ro.observe(cv.value);
    }
  });
  const stopTimer = () => {
    if (taReducedMotion()) clearInterval(raf as ReturnType<typeof setInterval>);
    else cancelAnimationFrame(raf as number);
  };
  const pause = () => {
    stopTimer();
    playing.value = false;
  };
  onBeforeUnmount(() => {
    stopTimer();
    ro?.disconnect();
  });
  const play = () => {
    const start = p.value >= 1 ? 0 : p.value;
    t0 = performance.now();
    p0 = start;
    p.value = start;
    playing.value = true;
    const step = () => {
      const next = Math.min(1, p0 + (performance.now() - t0) / (seconds() * 1000));
      p.value = next;
      if (next >= 1) pause();
      else if (!taReducedMotion()) raf = requestAnimationFrame(step);
    };
    if (taReducedMotion()) raf = setInterval(step, 1000);
    else raf = requestAnimationFrame(step);
  };
  const seekTo = (frac: number) => {
    const next = Math.max(0, Math.min(1, frac));
    p.value = next;
    t0 = performance.now();
    p0 = next;
  };
  const onPointerdown = (e: PointerEvent) => {
    const el = e.currentTarget as HTMLCanvasElement;
    el.setPointerCapture(e.pointerId);
    const move = (ev: { clientX: number }) => {
      const r = el.getBoundingClientRect();
      seekTo((ev.clientX - r.left) / r.width);
    };
    move(e);
    el.onpointermove = move;
  };
  const onPointerup = (e: PointerEvent) => {
    (e.currentTarget as HTMLCanvasElement).onpointermove = null;
  };
  const onKeydown = (e: KeyboardEvent) => {
    const d = ({ ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 } as Record<string, number>)[e.key];
    if (d) {
      e.preventDefault();
      seekTo(p.value + d / seconds());
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault();
      seekTo(e.key === 'Home' ? 0 : 1);
    } else if (e.key === ' ') {
      e.preventDefault();
      if (playing.value) pause();
      else play();
    }
  };
  return { cv: cv as Ref<HTMLCanvasElement | null>, p, playing, toggle: () => (playing.value ? pause() : play()), pause, seek: seekTo, onPointerdown, onPointerup, onKeydown };
}
