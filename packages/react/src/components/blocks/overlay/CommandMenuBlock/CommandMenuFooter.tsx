import { type ReactNode } from 'react';
import { clsx } from 'clsx';
import { KbdKey, type KbdKeyArrow } from '../../../KbdKey';
import styles from '@orvain/styles/components/blocks/overlay/CommandMenuBlock/CommandMenuBlock.module.css';

export interface CommandMenuFooterHint {
  /** Key caps, in order. "ArrowLeft" / "ArrowRight" / "ArrowUp" / "ArrowDown"
   *  render an icon-only chevron cap; any other string is the cap label ("⌘", "Esc"). */
  keys: ReadonlyArray<string>;
  label: string;
  /** Renders the key caps as buttons that call `onKeyClick` (the website's
   *  ‹ › Navigate pair). */
  interactive?: boolean;
  /** Accessible names of the cap buttons, in key order. Defaults to
   *  "<label> back" / "<label> forward" for ← / → and "<key> <label>" otherwise. */
  keyLabels?: ReadonlyArray<string>;
}

export interface CommandMenuFooterProps {
  /** Keyboard hints — each keeps its key caps and label together when wrapping. */
  hints?: ReadonlyArray<CommandMenuFooterHint>;
  /** End of the bar — Figma layouts "Actions + Help link" (a LinkButton) and
   *  "Shortcut + Action button" (a FlatButton). */
  trailing?: ReactNode;
  className?: string;
  /** Click on a cap of an `interactive` hint. */
  onKeyClick?: (key: string, hint: CommandMenuFooterHint) => void;
}

const ARROWS: Record<string, { arrow: KbdKeyArrow; name: string }> = {
  ArrowLeft: { arrow: 'left', name: 'Left arrow' },
  ArrowRight: { arrow: 'right', name: 'Right arrow' },
  ArrowUp: { arrow: 'up', name: 'Up arrow' },
  ArrowDown: { arrow: 'down', name: 'Down arrow' },
};

const ARROW_WORDS: Record<string, string> = {
  ArrowLeft: 'back',
  ArrowRight: 'forward',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

const keyName = (hint: CommandMenuFooterHint, key: string, k: number) =>
  hint.keyLabels?.[k] ?? (ARROW_WORDS[key] ? `${hint.label} ${ARROW_WORDS[key]}` : `${key} ${hint.label}`);

/** Keyboard hints bar (Figma: #F2F2F2, 56px, 32px key caps). Hints are static
 *  unless marked `interactive`. */
export const CommandMenuFooter = ({
  hints = [],
  trailing,
  className,
  onKeyClick,
}: CommandMenuFooterProps) => {
  return (
    <div className={clsx(styles.footer, className)}>
      {hints.map((hint, i) => (
        <span key={`${hint.label}-${i}`} className={styles.hint}>
          {hint.keys.map((key, k) => {
            const arrow = ARROWS[key];
            if (hint.interactive) {
              return (
                <KbdKey
                  key={k}
                  interactive
                  {...(arrow ? { arrow: arrow.arrow, label: '' } : { label: key })}
                  aria-label={keyName(hint, key, k)}
                  onClick={() => onKeyClick?.(key, hint)}
                />
              );
            }
            return arrow ? (
              <KbdKey key={k} arrow={arrow.arrow} label="" aria-label={arrow.name} />
            ) : (
              <KbdKey key={k} label={key} />
            );
          })}
          <span className={styles.footerLabel}>{hint.label}</span>
        </span>
      ))}
      {trailing && <div className={styles.footerTrailing}>{trailing}</div>}
    </div>
  );
};

CommandMenuFooter.displayName = 'CommandMenuFooter';
