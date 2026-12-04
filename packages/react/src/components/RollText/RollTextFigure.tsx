import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { clsx } from 'clsx';
import { rollTextChars, rollTextDigits, rollTextDirection, rollTextShape, type RollTextChar } from '@orvain/utils';
import styles from '@orvain/styles/components/RollText/RollText.module.css';
import { VisuallyHidden } from '../VisuallyHidden';
import type { RollTextDirection, RollTextLook } from './RollText';

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
/** A place that turns again within this many ms swaps in place: a roll that never finishes is unreadable. */
const TURN_MS = 420;

const reducedMotion = (): boolean => {
  try {
    return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};

const dirOf = (direction: RollTextDirection, prev: string | null, next: string): 1 | -1 =>
  direction === 'up' ? 1 : direction === 'down' ? -1 : rollTextDirection(prev, next);

/** The whole value rolls up (or down) when it changes. */
function Whole({ text, direction, className, style }: { text: string; direction: RollTextDirection; className?: string | undefined; style?: CSSProperties | undefined }) {
  const el = useRef<HTMLSpanElement>(null);
  const prev = useRef(text);
  useEffect(() => {
    if (prev.current === text) return;
    const before = prev.current;
    prev.current = text;
    const node = el.current;
    if (!node) return;
    const isDown = dirOf(direction, before, text) < 0;
    node.classList.toggle(styles.down as string, isDown);
    node.classList.remove(styles.play as string);
    void node.offsetWidth;
    node.classList.add(styles.play as string);
  }, [text, direction]);
  return (
    <span ref={el} className={className} style={style}>
      {text}
    </span>
  );
}

/** An odometer: digits are strips that slide to their value. */
function Digits({ text, label, decorative, quick, instant, rollOnMount, className, style }: { text: string; label?: string | undefined; decorative?: boolean | undefined; quick?: boolean | undefined; instant?: boolean | undefined; rollOnMount?: boolean | undefined; className?: string | undefined; style?: CSSProperties | undefined }) {
  // `rolled` is the last text whose digits may show; a new shape shows zeros first, then rolls up.
  const [rolled, setRolled] = useState<string | null>(rollOnMount ? null : text);
  const still = instant || reducedMotion();
  const fromZero = !still && rolled !== text && (rolled === null || rollTextShape(rolled) !== rollTextShape(text));
  const shown = fromZero ? rollTextShape(text) : text;
  useEffect(() => {
    if (rolled === text) return;
    if (!fromZero) {
      setRolled(text);
      return;
    }
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setRolled(text)));
    return () => cancelAnimationFrame(id);
  }, [text, rolled, fromZero]);
  const shape = rollTextShape(text);
  const cells = rollTextDigits(shown);
  const turned = useRef(new Map<string, { digit: number; at: number }>());
  const now = typeof performance === 'undefined' ? 0 : performance.now();
  const fast = new Set<string>();
  cells.forEach((c) => {
    if (c.digit == null) return;
    const key = `${shape}-${c.key}`;
    const was = turned.current.get(key);
    if (was && was.digit !== c.digit && now - was.at < TURN_MS) fast.add(key);
    if (!was || was.digit !== c.digit) turned.current.set(key, { digit: c.digit, at: now });
  });
  return (
    <span className={clsx(styles.digits, quick && styles.quick, still && styles.instant, className)} style={style} data-value={text}>
      <span className={styles.track} aria-hidden="true">
        {cells.map((c) => {
          const key = `${shape}-${c.key}`;
          return c.digit == null ? (
            <span key={key} className={styles.ch}>
              {c.char}
            </span>
          ) : (
            <span key={key} className={styles.dg}>
              <span className={styles.strip} style={{ transform: `translateY(-${c.digit * 10}%)`, ...(fast.has(key) ? { transitionDuration: '0s' } : null) }}>
                {DIGITS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
      {decorative ? null : <VisuallyHidden>{label ?? text}</VisuallyHidden>}
    </span>
  );
}

/** Only the characters that changed roll in. */
function Chars({ text, direction, label, decorative, className, style }: { text: string; direction: RollTextDirection; label?: string | undefined; decorative?: boolean | undefined; className?: string | undefined; style?: CSSProperties | undefined }) {
  const cache = useRef<{ text: string; cells: RollTextChar[] } | null>(null);
  if (!cache.current || cache.current.text !== text) {
    const before = cache.current?.text ?? null;
    cache.current = { text, cells: rollTextChars(before, text, dirOf(direction, before, text), !reducedMotion()) };
  }
  return (
    <span className={clsx(styles.chars, className)} style={style}>
      {cache.current.cells.map((c, i) => (
        <span key={`${i}:${c.ch}`} className={c.move === 'up' ? styles.up : c.move === 'down' ? styles.dn : undefined} aria-hidden="true">
          {c.ch}
        </span>
      ))}
      {decorative ? null : <VisuallyHidden>{label ?? text}</VisuallyHidden>}
    </span>
  );
}

/** RollText's props without the sentence: the figure alone. */
export interface RollTextFigureProps {
  value: number | string;
  look?: RollTextLook | undefined;
  direction?: RollTextDirection | undefined;
  label?: string | undefined;
  decorative?: boolean | undefined;
  quick?: boolean | undefined;
  instant?: boolean | undefined;
  rollOnMount?: boolean | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

/** The figure alone, in its look. RollText wraps it in a sentence when it has one. Internal to RollText. */
export function RollTextFigure({ value, look = 'roll', direction = 'auto', label, decorative, quick, instant, rollOnMount, className, style }: RollTextFigureProps) {
  const text = String(value);
  if (look === 'settle') {
    // a new span for each value, so its entrance plays again.
    return (
      <span key={text} className={clsx(styles.settle, className)} style={style}>
        {text}
      </span>
    );
  }
  if (look === 'digits') return <Digits text={text} label={label} decorative={decorative} quick={quick} instant={instant} rollOnMount={rollOnMount} className={className} style={style} />;
  if (look === 'chars') return <Chars text={text} direction={direction} label={label} decorative={decorative} className={className} style={style} />;
  return <Whole text={text} direction={direction} className={className} style={style} />;
}
