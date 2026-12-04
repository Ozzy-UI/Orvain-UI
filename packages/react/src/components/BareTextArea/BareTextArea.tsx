import {
  forwardRef,
  useCallback,
  useId,
  useRef,
  type ChangeEvent,
  type CSSProperties,
  type MutableRefObject,
  type ReactNode,
  type TextareaHTMLAttributes,
  type UIEvent,
} from 'react';
import { clsx } from 'clsx';
import { inpLimitTier } from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import { useIsomorphicLayoutEffect } from '../../internal/useIsomorphicLayoutEffect';
import { FieldHintText } from '../FieldHintText';
import styles from '@orvain/styles/components/BareTextArea/BareTextArea.module.css';

export interface BareTextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'defaultValue' | 'rows'> {
  /** Controlled text (pair with `onValueChange`). */
  value?: string;
  /** Initial text while uncontrolled. */
  defaultValue?: string;
  /** Fires with the new text on every edit. */
  onValueChange?: (value: string) => void;
  /** Lines the box holds while empty. Default 2. */
  minRows?: number;
  /** Lines it grows to before it scrolls. Default 6. */
  maxRows?: number;
  /** Soft limit of the counter (it never blocks typing; past it the counter turns red and the
   *  field is `aria-invalid`). Use the native `maxLength` for a hard cap, which also sets it. */
  limit?: number;
  /** Shows the "n / limit" counter under the text. Needs `limit` or `maxLength`. */
  counter?: boolean;
  /** Share of the limit at which the counter appears (0 to 1). Default 0: always shown. */
  counterFrom?: number;
  /** Takes the colour of the host instead of the primary text colour. The placeholder is a softer step of it; a host can set `--bta-placeholder` for another. */
  inheritColor?: boolean;
  /** Takes the font, size and spacing of the host (set `--bta-lh` on the host to match its line height). */
  inheritFont?: boolean;
  /** Tints every `@Name` in the text (the textarea blocks' mention tint). A mirrored backdrop
   *  draws the text behind a transparent-text textarea, so the caret and selection stay native;
   *  the backdrop is hidden from screen readers. Default `false`. */
  highlightMentions?: boolean;
  /** What counts as a mention when `highlightMentions` is on. Default: `@` and a name, at the
   *  start of the text or after a space (`@Ada`, `@ada_l`). The `g` flag is added when missing. */
  mentionPattern?: RegExp;
}

/** `@` and a name, at the start or after whitespace (so `a@b.com` is not a mention). */
const DEFAULT_MENTION_PATTERN = /(?<=^|\s)@[\p{L}\p{N}_-]+/gu;

/** Splits the text into plain runs and mention runs (empty matches are skipped). */
function splitMentions(text: string, pattern: RegExp = DEFAULT_MENTION_PATTERN): { text: string; mention: boolean }[] {
  const re = new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : `${pattern.flags}g`);
  const out: { text: string; mention: boolean }[] = [];
  let last = 0;
  for (const m of text.matchAll(re)) {
    const at = m.index ?? 0;
    if (!m[0]) continue;
    if (at > last) out.push({ text: text.slice(last, at), mention: false });
    out.push({ text: m[0], mention: true });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), mention: false });
  return out;
}

/**
 * BareTextArea — the multi-line text box that lives inside something else: a composer
 * card, a note under a rating, a reply tray. It has no border, background or ring of its own,
 * so the host draws the box and its focus ring (it can use `:focus-within`). It grows with its
 * text between `minRows` and `maxRows`, then scrolls, and can show a character counter.
 * Give it an accessible name with `aria-label` or `aria-labelledby`.
 */
export const BareTextArea = forwardRef<HTMLTextAreaElement, BareTextAreaProps>(
  (
    {
      value: valueProp,
      defaultValue,
      onValueChange,
      onChange,
      minRows = 2,
      maxRows = 6,
      limit: limitProp,
      maxLength,
      counter = false,
      counterFrom = 0,
      inheritColor = false,
      inheritFont = false,
      highlightMentions = false,
      mentionPattern,
      onScroll,
      className,
      style,
      'aria-describedby': describedByProp,
      ...rest
    },
    ref,
  ) => {
    const counterId = useId();
    const inner = useRef<HTMLTextAreaElement | null>(null);
    const setRefs = useCallback(
      (node: HTMLTextAreaElement | null) => {
        inner.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) (ref as MutableRefObject<HTMLTextAreaElement | null>).current = node;
      },
      [ref],
    );
    const [value, setValue] = useControllableState<string>({
      value: valueProp,
      defaultValue: defaultValue ?? '',
      onChange: onValueChange,
      name: 'BareTextArea value',
    });
    const limit = limitProp ?? maxLength;
    const count = [...value].length;
    const tier = limit ? inpLimitTier(count, limit) : 'ok';
    const showCounter = counter && limit != null;

    const grow = useCallback(() => {
      const el = inner.current;
      if (!el) return;
      el.style.height = 'auto';
      const max = parseFloat(getComputedStyle(el).maxHeight);
      const full = el.scrollHeight;
      const over = Number.isFinite(max) && full > max;
      el.style.height = `${over ? max : full}px`;
      el.style.overflowY = over ? 'auto' : 'hidden';
    }, []);
    useIsomorphicLayoutEffect(grow, [grow, value, minRows, maxRows]);

    const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
      setValue(event.target.value);
      onChange?.(event);
    };
    const backdrop = useRef<HTMLDivElement | null>(null);
    const handleScroll = (event: UIEvent<HTMLTextAreaElement>) => {
      if (backdrop.current) backdrop.current.scrollTop = event.currentTarget.scrollTop;
      onScroll?.(event);
    };
    const rootStyle = { '--bta-min': minRows, '--bta-max': maxRows, ...style } as CSSProperties;

    const area = (
      <textarea
        {...rest}
        ref={setRefs}
        rows={minRows}
        maxLength={maxLength}
        className={styles.area}
        value={value}
        onChange={handleChange}
        onScroll={highlightMentions ? handleScroll : onScroll}
        aria-invalid={tier === 'over' ? true : rest['aria-invalid']}
        aria-describedby={[describedByProp, showCounter ? counterId : null].filter(Boolean).join(' ') || undefined}
      />
    );

    return (
      <div className={clsx(styles.root, inheritColor && styles.inheritColor, inheritFont && styles.inheritFont, className)} style={rootStyle}>
        {highlightMentions ? (
          <div className={styles.mirror}>
            {/* The visible text: the same words as the textarea, mentions tinted. */}
            <div ref={backdrop} className={styles.backdrop} aria-hidden="true">
              {splitMentions(value, mentionPattern).map((part, i): ReactNode =>
                part.mention ? (
                  <mark key={i} className={styles.mention}>
                    {part.text}
                  </mark>
                ) : (
                  part.text
                ),
              )}
              {/* keeps a last empty line as tall as the textarea's */}
              {'\u200b'}
            </div>
            {area}
          </div>
        ) : (
          area
        )}
        {showCounter && (
          <FieldHintText
            className={styles.counter}
            announce={false}
            count={count}
            countMax={limit}
            countFrom={counterFrom}
            countId={counterId}
            data-tier={tier}
          />
        )}
      </div>
    );
  },
);

BareTextArea.displayName = 'BareTextArea';
