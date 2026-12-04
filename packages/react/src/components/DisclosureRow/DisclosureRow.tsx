import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconChevronDown, iconPlusMinus } from '@orvain/icons';
import { useControllableState } from '../../internal/useControllableState';
import { IconBase } from '../Icon/IconBase';
import { Text } from '../Text';
import styles from '@orvain/styles/components/DisclosureRow/DisclosureRow.module.css';

/** Row height and type: `xs` an inline line of small text, `sm` 36, `md` 40, `lg` 48, `xl` a 64 card header. */
export type DisclosureRowSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
/** The mark that shows open or closed: a `chevron` that turns, a `plus` that folds into a minus,
 *  `plusFilled` (the same on a round ink disc) or `none`. */
export type DisclosureRowMark = 'chevron' | 'plus' | 'plusFilled' | 'none';
/** `wash`: a soft tint on hover and press. `plain`: no tint, only the mark darkens. */
export type DisclosureRowLook = 'wash' | 'plain';

export interface DisclosureRowProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title' | 'children' | 'disabled'> {
  /** The words of the row. */
  title: ReactNode;
  /** A second, quieter line under the title. */
  description?: ReactNode;
  /** In front of the title: an icon, an avatar, a stack of faces, a step node. */
  leading?: ReactNode;
  /** Quiet text at the end, before the mark: a count, a time, a summary. */
  meta?: ReactNode;
  /** After the text, before the mark: a Badge, a Tag, a status. */
  trailing?: ReactNode;
  /** Controlled: open or closed. Pair it with `onOpenChange`. */
  open?: boolean | undefined;
  /** Open at the start. Default false. */
  defaultOpen?: boolean | undefined;
  /** Fires with the next state when the row is pressed. */
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** Id of the content the row opens (a Fold), for `aria-controls`. */
  controls?: string | undefined;
  /** Default `md`. */
  size?: DisclosureRowSize | undefined;
  /** Default `chevron`. */
  mark?: DisclosureRowMark | undefined;
  /** Where the mark sits. At the `start` a chevron points along the line while closed and down while open. Default `end`. */
  markPosition?: 'start' | 'end' | undefined;
  /** Default `wash`. */
  look?: DisclosureRowLook | undefined;
  /** `muted` draws the title in the secondary ink until hover ("Show 4 earlier"). Default `default`. */
  tone?: 'default' | 'muted' | undefined;
  /** Hugs its content instead of filling the line. */
  inline?: boolean | undefined;
  /** No side padding: the row lines up with the content around it. */
  flush?: boolean | undefined;
  /** Top-aligns the leading slot and the mark with the first line. Default `center`. */
  align?: 'center' | 'start' | undefined;
  /** Centres the content in the row ("Show 3 more"). Default `start`. */
  justify?: 'start' | 'center' | undefined;
  /** Keeps the title on one line, cut with an ellipsis. */
  truncate?: boolean | undefined;
  /** Stays closed and keeps its tab stop; say why in `description`. */
  disabled?: boolean | undefined;
}

const TITLE: Record<DisclosureRowSize, { size: 12 | 14 | 16; weight: 'medium' | 'semiBold' }> = {
  xs: { size: 12, weight: 'medium' },
  sm: { size: 14, weight: 'medium' },
  md: { size: 14, weight: 'semiBold' },
  lg: { size: 16, weight: 'semiBold' },
  xl: { size: 16, weight: 'semiBold' },
};

/**
 * DisclosureRow: the one button that opens and closes the content under it. A leading slot,
 * a title with an optional second line, quiet end text, a trailing slot and a mark that turns.
 * It carries `aria-expanded` and, with `controls`, points at the content (use Fold for it).
 * Sizes run from an inline line of small text to a tall card header.
 */
export const DisclosureRow = forwardRef<HTMLButtonElement, DisclosureRowProps>(function DisclosureRow(
  {
    title,
    description,
    leading,
    meta,
    trailing,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    controls,
    size = 'md',
    mark = 'chevron',
    markPosition = 'end',
    look = 'wash',
    tone = 'default',
    inline = false,
    flush = false,
    align = 'center',
    justify = 'start',
    truncate = false,
    disabled = false,
    className,
    onClick,
    ...rest
  },
  ref,
) {
  const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange, name: 'DisclosureRow open' });
  const s = styles as Record<string, string | undefined>;
  const type = TITLE[size];
  const big = size === 'lg' || size === 'xl';

  const press = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || disabled) return;
    setOpen(!open);
  };

  const markNode =
    mark === 'none' ? null : (
      <span className={clsx(styles.mark, mark === 'plusFilled' && styles.plusFilled)} aria-hidden="true">
        {mark === 'chevron' ? (
          <IconBase icon={iconChevronDown} size={big ? 20 : 16} strokeWidth={1.6} className={styles.chevron} />
        ) : (
          <IconBase color={null} icon={iconPlusMinus} size={16} strokeWidth={1.6} className={styles.plusMinus} />
        )}
      </span>
    );

  return (
    <button
      {...rest}
      ref={ref}
      type="button"
      className={clsx(
        styles.root,
        s[`size-${size}`],
        look === 'wash' && styles.wash,
        tone === 'muted' && styles.muted,
        inline && styles.inline,
        flush && styles.flush,
        align === 'start' && styles.alignStart,
        justify === 'center' && styles.justifyCenter,
        markPosition === 'start' && styles.markStart,
        className,
      )}
      data-open={open ? '' : undefined}
      aria-expanded={open}
      aria-controls={controls}
      aria-disabled={disabled ? true : undefined}
      onClick={press}
    >
      {markPosition === 'start' && markNode}
      {leading != null && <span className={styles.leading}>{leading}</span>}
      <span className={styles.text}>
        <Text as="span" size={type.size} weight={type.weight} tone="inherit" truncate={truncate} className={styles.title}>
          {title}
        </Text>
        {description != null && (
          <Text as="span" size={size === 'xl' ? 14 : 12} tone="secondary" className={styles.description}>
            {description}
          </Text>
        )}
      </span>
      {meta != null && (
        <Text as="span" size={big ? 14 : 12} tone="muted" numeric className={styles.meta}>
          {meta}
        </Text>
      )}
      {trailing != null && <span className={styles.trailing}>{trailing}</span>}
      {markPosition === 'end' && markNode}
    </button>
  );
});
