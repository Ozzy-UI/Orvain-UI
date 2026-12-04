import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { Text } from '../Text';
import styles from '@orvain/styles/components/IndexNumber/IndexNumber.module.css';

/** Type size: `sm` 12, `md` 14, `lg` 16, `xl` 18. */
export type IndexNumberSize = 'sm' | 'md' | 'lg' | 'xl';
/** The ink at rest. */
export type IndexNumberTone = 'muted' | 'faint' | 'primary';

export interface IndexNumberProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The position: a number is padded with zeros ("01"); text is shown as typed. */
  value: number | string;
  /** How many digits a number is padded to. Default 2. */
  pad?: number | undefined;
  /** Default `sm`. */
  size?: IndexNumberSize | undefined;
  /** Default `muted`. */
  tone?: IndexNumberTone | undefined;
  /** Default `medium`. */
  weight?: 'regular' | 'medium' | 'semiBold' | undefined;
  /** Its row is open or current: the number takes the primary ink. */
  active?: boolean | undefined;
  /** Hides the number from screen readers when the list already numbers its rows. */
  decorative?: boolean | undefined;
}

const SIZE = { sm: 12, md: 14, lg: 16, xl: 18 } as const;

/** The text of an index number: a number padded with zeros, or text as typed. */
function indexText(value: number | string, pad: number): string {
  return typeof value === 'number' ? String(value).padStart(pad, '0') : value;
}

/**
 * IndexNumber: the quiet "01, 02" in front of a row. Tabular figures so a column of them
 * lines up; `active` darkens it with its row.
 */
export const IndexNumber = forwardRef<HTMLSpanElement, IndexNumberProps>(function IndexNumber(
  { value, pad = 2, size = 'sm', tone = 'muted', weight = 'medium', active = false, decorative = false, className, ...rest },
  ref,
) {
  const s = styles as Record<string, string | undefined>;
  return (
    <Text
      {...rest}
      ref={ref}
      as="span"
      size={SIZE[size]}
      weight={weight}
      tone="inherit"
      leading="inherit"
      numeric
      className={clsx(styles.root, s[`tone-${tone}`], active && styles.active, className)}
      aria-hidden={decorative ? true : undefined}
    >
      {indexText(value, pad)}
    </Text>
  );
});
