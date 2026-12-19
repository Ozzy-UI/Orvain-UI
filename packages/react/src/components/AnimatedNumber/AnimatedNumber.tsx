import { forwardRef, useCallback, useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { motionEaseFn, motionMs, prefersReducedMotion } from '@orvain/utils';
import styles from '@orvain/styles/components/AnimatedNumber/AnimatedNumber.module.css';

export interface AnimatedNumberProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  value: number;
  /** Turns the number into text (`formatCost`, `n => n.toFixed(1) + 's'`). Default whole numbers, grouped by locale (9,412). */
  format?: (value: number) => string;
  /** How long a change counts, in ms. Default: the `slowest` motion step. With reduced motion it jumps. */
  duration?: number;
}

// one rule: whole numbers, grouped by the reader's locale (9,412)
const whole = (n: number) => new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(n);

/**
 * AnimatedNumber — a figure that counts from its last value to the new one,
 * easing out. Digits are tabular, so text beside it does not move, and
 * assistive tech hears only the final value.
 */
export const AnimatedNumber = forwardRef<HTMLSpanElement, AnimatedNumberProps>(
  ({ value, format = whole, duration, className, ...rest }, ref) => {
    const node = useRef<HTMLSpanElement | null>(null);
    const setRef = useCallback(
      (el: HTMLSpanElement | null) => {
        node.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
      },
      [ref],
    );
    const [shown, setShown] = useState(value);
    const from = useRef(value);
    const current = useRef(value);
    useEffect(() => {
      if (value === current.current) return undefined;
      const span = duration ?? motionMs(node.current, 'slowest');
      if (prefersReducedMotion() || span <= 0) {
        current.current = value;
        setShown(value);
        return undefined;
      }
      from.current = current.current;
      const ease = motionEaseFn(node.current);
      const start = performance.now();
      let raf = requestAnimationFrame(function tick(now) {
        const p = Math.min(1, (now - start) / span);
        const v = from.current + (value - from.current) * ease(p);
        current.current = v;
        setShown(v);
        if (p < 1) raf = requestAnimationFrame(tick);
        else current.current = value;
      });
      return () => cancelAnimationFrame(raf);
    }, [value, duration]);
    return (
      <span ref={setRef} className={clsx(styles.root, className)} {...rest}>
        <span aria-hidden="true">{format(shown)}</span>
        <span className={styles.srOnly}>{format(value)}</span>
      </span>
    );
  },
);
AnimatedNumber.displayName = 'AnimatedNumber';
