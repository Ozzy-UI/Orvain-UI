import { forwardRef, useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { easeOutCubic, prefersReducedMotion } from '@orvain/utils';
import styles from '@orvain/styles/components/AnimatedNumber/AnimatedNumber.module.css';

export interface AnimatedNumberProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  value: number;
  /** Turns the number into text (`formatCost`, `n => n.toFixed(1) + 's'`). Default whole numbers. */
  format?: (value: number) => string;
  /** How long a change counts, in ms. Default 900. With reduced motion it jumps. */
  duration?: number;
}

const whole = (n: number) => String(Math.round(n));

/**
 * AnimatedNumber — a figure that counts from its last value to the new one,
 * easing out. Digits are tabular, so text beside it does not move, and
 * assistive tech hears only the final value.
 */
export const AnimatedNumber = forwardRef<HTMLSpanElement, AnimatedNumberProps>(
  ({ value, format = whole, duration = 900, className, ...rest }, ref) => {
    const [shown, setShown] = useState(value);
    const from = useRef(value);
    const current = useRef(value);
    useEffect(() => {
      if (value === current.current) return undefined;
      if (prefersReducedMotion() || duration <= 0) {
        current.current = value;
        setShown(value);
        return undefined;
      }
      from.current = current.current;
      const start = performance.now();
      let raf = requestAnimationFrame(function tick(now) {
        const p = Math.min(1, (now - start) / duration);
        const v = from.current + (value - from.current) * easeOutCubic(p);
        current.current = v;
        setShown(v);
        if (p < 1) raf = requestAnimationFrame(tick);
        else current.current = value;
      });
      return () => cancelAnimationFrame(raf);
    }, [value, duration]);
    return (
      <span ref={ref} className={clsx(styles.root, className)} {...rest}>
        <span aria-hidden="true">{format(shown)}</span>
        <span className={styles.srOnly}>{format(value)}</span>
      </span>
    );
  },
);
AnimatedNumber.displayName = 'AnimatedNumber';
