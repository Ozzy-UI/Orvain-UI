import { forwardRef, type HTMLAttributes, type MouseEventHandler } from 'react';
import { clsx } from 'clsx';
import { iconArrowUpRight, type IconSource } from '@orvain/icons';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/LinkChip.module.css';

export interface LinkChipProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'onClick'> {
  /** What the chip says. */
  label: string;
  /** Glyph before the label. */
  icon?: IconSource | undefined;
  /** Renders a link. Without it the chip is a button. */
  href?: string | undefined;
  /** Trailing arrow-up-right: the chip opens something. Default true. */
  external?: boolean;
  disabled?: boolean;
  /** Forces the look of a state (stories, regression). */
  state?: 'default' | 'hover' | 'focused' | 'pressed';
  onClick?: MouseEventHandler<HTMLElement>;
}

/**
 * LinkChip — a clickable chip in a sentence: the DS FlatButton (soft, pill, sm)
 * with a leading icon, the label and a trailing arrow. Pass `aria-expanded` /
 * `aria-controls` when it opens a peek.
 */
export const LinkChip = forwardRef<HTMLButtonElement, LinkChipProps>(
  ({ label, icon, href, external = true, disabled = false, state = 'default', className, onClick, ...rest }, ref) => (
    <FlatButton
      ref={ref}
      {...(rest as object)}
      {...(href ? { href } : {})}
      disabled={disabled}
      state={state}
      variant="soft"
      intent="neutral"
      size="3xs"
      pill
      leftIcon={false}
      rightIcon={false}
      swapLeftIcon={icon ? <IconBase icon={icon} size={14} /> : null}
      swapRightIcon={external ? <IconBase icon={iconArrowUpRight} size={14} /> : null}
      className={clsx(styles.root, className)}
      {...(onClick ? { onClick: onClick as MouseEventHandler<HTMLButtonElement> } : {})}
    >
      {label}
    </FlatButton>
  ),
);
LinkChip.displayName = 'LinkChip';
