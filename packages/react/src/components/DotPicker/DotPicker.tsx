import {
  forwardRef,
  useRef,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
} from 'react';
import { clsx } from 'clsx';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/DotPicker/DotPicker.module.css';

export interface DotPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'onSelect'> {
  /** The accessible name of each dot ("Slide 1: Villa Anaya"), one per dot. */
  labels: readonly string[];
  /** Index of the first dot in view. `-1` marks none. */
  value: number;
  /** How many dots are in view, from `value` (a carousel showing three slides). Default 1. */
  span?: number;
  /** Fires with the index of the dot picked, by click, Enter or Space. Not needed with `readOnly`. */
  onPick?: (index: number) => void;
  /** `horizontal` (default) or `vertical`. */
  orientation?: 'horizontal' | 'vertical';
  /** `dot` (default): 6px dots, with a soft capsule sliding over the ones in view. `bar`: the thin
   *  segments of a story reel; a segment in `seen` is full, and the current one fills to `progress`.
   *  `pill`: step dots, the current one a 20px brand pill (a tour's "step 2 of 4"). */
  shape?: 'dot' | 'bar' | 'pill';
  /** Only shows where you are: the dots are not buttons and take no focus (`labels` then only sets
   *  how many there are). The group is an image; name it with `aria-label`. */
  readOnly?: boolean;
  /** `default`, or `onPhoto` for a picker laid over a picture (light marks, white focus ring). */
  tone?: 'default' | 'onPhoto';
  /** `shape="bar"`: the indexes already seen. */
  seen?: readonly number[];
  /** `shape="bar"`: how far the current segment has filled, 0 to 1. */
  progress?: number;
  /** `shape="bar"`, horizontal: the segments share the full width (the scrub bar under a photo). */
  stretch?: boolean;
}

/**
 * A dot per slide, step or segment, as a group of buttons: the one in view is dark (`aria-current`),
 * and a soft capsule slides over the dots in view. Arrow keys, Home and End move focus between the
 * dots (every dot stays a tab stop); Enter or Space picks. Name the group with `aria-label`.
 */
export const DotPicker = forwardRef<HTMLDivElement, DotPickerProps>(
  (
    {
      labels,
      value,
      span = 1,
      onPick,
      orientation = 'horizontal',
      shape = 'dot',
      readOnly = false,
      tone = 'default',
      seen,
      progress = 0,
      stretch = false,
      className,
      onKeyDown,
      ...rest
    },
    ref,
  ) => {
    const root = useRef<HTMLDivElement | null>(null);
    const capsule = useRef<HTMLSpanElement>(null);
    const vertical = orientation === 'vertical';
    const last = value + Math.max(1, span) - 1;

    useIsomorphicLayoutEffect(() => {
      const dots = root.current?.querySelectorAll<HTMLElement>('button');
      const cap = capsule.current;
      if (!dots?.length || !cap || value < 0) return;
      const a = dots[value];
      const b = dots[Math.min(last, dots.length - 1)];
      if (!a || !b) return;
      if (vertical) {
        cap.style.transform = `translateY(${a.offsetTop}px)`;
        cap.style.height = `${b.offsetTop + b.offsetHeight - a.offsetTop}px`;
      } else {
        cap.style.transform = `translateX(${a.offsetLeft}px)`;
        cap.style.width = `${b.offsetLeft + b.offsetWidth - a.offsetLeft}px`;
      }
    }, [value, last, vertical, labels.length]);

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      const dots = Array.from(root.current?.querySelectorAll<HTMLElement>('button') ?? []);
      const at = dots.indexOf(event.target as HTMLElement);
      if (at < 0) return;
      const prev = vertical ? 'ArrowUp' : 'ArrowLeft';
      const next = vertical ? 'ArrowDown' : 'ArrowRight';
      let to = -1;
      if (event.key === prev) to = Math.max(0, at - 1);
      else if (event.key === next) to = Math.min(dots.length - 1, at + 1);
      else if (event.key === 'Home') to = 0;
      else if (event.key === 'End') to = dots.length - 1;
      if (to < 0) return;
      event.preventDefault();
      dots[to]?.focus();
    };

    return (
      <div
        ref={(el) => {
          root.current = el;
          if (typeof ref === 'function') ref(el);
          else if (ref) ref.current = el;
        }}
        role={readOnly ? 'img' : 'group'}
        className={clsx(
          styles.root,
          vertical ? styles.vertical : styles.horizontal,
          shape === 'bar' && styles.bar,
          shape === 'bar' && stretch && !vertical && styles.stretch,
          shape === 'pill' && styles.pill,
          readOnly && styles.readOnly,
          tone === 'onPhoto' && styles.onPhoto,
          className,
        )}
        onKeyDown={handleKeyDown}
        {...rest}
      >
        {shape === 'dot' && <span ref={capsule} className={styles.capsule} aria-hidden="true" />}
        {labels.map((label, index) => {
          const inView = index >= value && index <= last;
          const current = shape === 'bar' ? index === value : inView;
          if (readOnly) {
            return (
              <span key={index} className={styles.dot} data-current={current ? '' : undefined}>
                <span className={styles.mark} />
              </span>
            );
          }
          return (
            <button
              key={index}
              type="button"
              className={clsx(
                styles.dot,
                shape === 'bar' && seen?.includes(index) && index !== value && styles.seen,
                shape === 'bar' && index === value && styles.progress,
              )}
              style={shape === 'bar' && index === value ? ({ '--dp-progress': progress } as CSSProperties) : undefined}
              aria-label={label}
              aria-current={current}
              onClick={() => onPick?.(index)}
            >
              <span className={styles.mark}>{shape === 'bar' && <span className={styles.fill} />}</span>
            </button>
          );
        })}
      </div>
    );
  },
);

DotPicker.displayName = 'DotPicker';
