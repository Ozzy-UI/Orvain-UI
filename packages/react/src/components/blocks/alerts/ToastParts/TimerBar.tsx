import { ProgressBar } from '../../../ProgressBar';
import styles from '@orvain/styles/components/blocks/alerts/ToastBlocks/ToastBlocks.module.css';

export interface TimerBarProps {
  /** The line's own class (default: the toast blocks' bottom countdown line). */
  className?: string | undefined;
  /** The custom property the block's clock drives (`--p` on a toast, `--f` on an alert). */
  valueVar?: string;
  /** Line height; the toast blocks draw 2, the alert's bar 3. */
  size?: '2' | '3';
  /** `span` where the line sits inside inline content. */
  as?: 'div' | 'span';
  /** A timer the browser runs by itself (the base Toast): the bar empties over this many ms. */
  duration?: number | undefined;
}

/** The countdown line of a toast or alert: a thin Progress Bar emptied by the block's clock (or by a CSS duration). */
export function TimerBar({ className = styles.tb, valueVar = '--p', size = '2', as = 'div', duration }: TimerBarProps) {
  const Wrap = as;
  return (
    <Wrap className={className} aria-hidden="true">
      {duration != null ? (
        <ProgressBar as={as} size={size} value={0} duration={duration} aria-hidden="true" />
      ) : (
        <ProgressBar as={as} size={size} value={100} valueVar={valueVar} aria-hidden="true" />
      )}
    </Wrap>
  );
}
