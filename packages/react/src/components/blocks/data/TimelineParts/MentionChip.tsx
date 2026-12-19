import { forwardRef, type HTMLAttributes, type MouseEventHandler, type Ref } from 'react';
import { clsx } from 'clsx';
import { FlatButton } from '../../../FlatButton';
import styles from '@orvain/styles/components/blocks/data/TimelineParts/MentionChip.module.css';

export interface MentionChipProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'onClick'> {
  /** The name, with or without the leading "@". */
  name: string;
  /** Renders a link. */
  href?: string | undefined;
  /** Renders a button. With neither `href` nor `onClick` the chip is plain text. */
  onClick?: MouseEventHandler<HTMLElement>;
  disabled?: boolean;
  /** Forces the look of a state (stories, regression). */
  state?: 'default' | 'hover' | 'focus';
}

/** MentionChip — an inline "@name": a plain span, or the DS FlatButton (soft, pill) when it acts (link or button). */
export const MentionChip = forwardRef<HTMLElement, MentionChipProps>(
  ({ name, href, onClick, disabled = false, state = 'default', className, ...rest }, ref) => {
    const text = name.startsWith('@') ? name : `@${name}`;
    if (href || onClick) {
      return (
        <FlatButton
          ref={ref as Ref<HTMLButtonElement>}
          {...(rest as object)}
          {...(href ? { href } : {})}
          disabled={disabled}
          state={state === 'focus' ? 'focused' : state}
          variant="soft"
          intent="neutral"
          size="2xs"
          pill
          leftIcon={false}
          rightIcon={false}
          {...(className ? { className } : {})}
          {...(onClick ? { onClick: onClick as MouseEventHandler<HTMLButtonElement> } : {})}
        >
          {text}
        </FlatButton>
      );
    }
    return (
      <span ref={ref as Ref<HTMLSpanElement>} {...rest} className={clsx(styles.root, className)}>
        {text}
      </span>
    );
  },
);
MentionChip.displayName = 'MentionChip';
