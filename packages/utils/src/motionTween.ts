import { motionEasing, type MotionEasing } from './motion';

/**
 * A motion easing token as a function `p (0..1) -> eased (0..1)`, for the
 * tweens that run in `requestAnimationFrame` (a counting figure, a camera
 * move) and cannot use Web Animations. It reads the same `--orvain-motion-easing-*`
 * token as the CSS recipes (`cubic-bezier(x1, y1, x2, y2)`), so a tween and a
 * transition on the same curve always match. Falls back to ease-out cubic when
 * the token is not a cubic-bezier.
 */
export function motionEaseFn(
  el: Element | null | undefined,
  curve: MotionEasing = 'standard',
): (p: number) => number {
  const m = /cubic-bezier\(\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\)/.exec(
    motionEasing(el, curve),
  );
  if (!m) return (p) => 1 - (1 - Math.max(0, Math.min(1, p))) ** 3;
  const [x1, y1, x2, y2] = [+m[1]!, +m[2]!, +m[3]!, +m[4]!];
  const axis = (a: number, b: number, t: number) =>
    3 * a * (1 - t) * (1 - t) * t + 3 * b * (1 - t) * t * t + t * t * t;
  return (p) => {
    const x = Math.max(0, Math.min(1, p));
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 24; i += 1) {
      t = (lo + hi) / 2;
      if (axis(x1, x2, t) < x) lo = t;
      else hi = t;
    }
    return axis(y1, y2, t);
  };
}
