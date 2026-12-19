import type { MouseEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { FlatButton } from '../../../FlatButton';
import { Link } from '../../../Link';
import { CloseButton } from '../../../../internal/CloseButton';
import { usePopover } from './Popover';
import { Text } from '../../../Text';
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';
import parts from '@orvain/styles/components/blocks/overlay/Popover/PopoverParts.module.css';

/** The close (×) button of the content popovers: a round 28 × 28 ghost button.
 *  Closes the enclosing Popover and returns focus to the trigger, or calls
 *  `onClick` when the card is not inside a Popover. Internal: shared by the
 *  content popovers and PopoverHead. */
export const PopoverCloseButton = ({
  label,
  className,
  onClick,
}: {
  label?: string | undefined;
  className?: string;
  onClick?: (() => void) | undefined;
}) => {
  const popover = usePopover();
  return (
    <CloseButton
      className={clsx(parts.close, className)}
      data-action="close"
      shape="round"
      label={label}
      glyph={16}
      onClick={() => (onClick ? onClick() : popover?.close(true))}
    />
  );
};

export interface PopoverHeadProps {
  /** The id the card is named by (`aria-labelledby` of the dialog). */
  id?: string | undefined;
  /** Title: 14px bold. */
  title: ReactNode;
  /** Line under the title: 12px muted, tabular figures. */
  sub?: ReactNode;
  /** Centre the content on the row (a head that carries a number). */
  centre?: boolean | undefined;
  /** Before the title (a back button). */
  start?: ReactNode;
  /** Replaces the close button. */
  end?: ReactNode;
  /** Draw the round close button. Default true when the card sits in a Popover or `onClose` is set. */
  dismissible?: boolean | undefined;
  /** Accessible name of the close button. Default `common.close`. */
  closeLabel?: string | undefined;
  /** Called by the close button. Left out, the enclosing Popover closes. */
  onClose?: (() => void) | undefined;
  className?: string | undefined;
}

/** The head of a popover card: title over sub, and a round close button (or `end`). */
export const PopoverHead = ({ id, title, sub, centre, start, end, dismissible, closeLabel, onClose, className }: PopoverHeadProps) => {
  const popover = usePopover();
  const showClose = dismissible ?? Boolean(popover || onClose);
  return (
    <div className={clsx(parts.head, centre && parts.headCentre, className)}>
      {start}
      <div className={parts.title}>
        <Text as="span" size={14} weight="bold" tone="inherit" leading={1.3} id={id}>{title}</Text>
        {sub != null && sub !== '' ? <Text as="span" size={12} weight="medium" tone="muted" numeric>{sub}</Text> : null}
      </div>
      {end ?? (showClose ? <PopoverCloseButton label={closeLabel} onClick={onClose} /> : null)}
    </div>
  );
};

/** The body of a popover card: the padded column the content sits in. */
export const PopoverBody = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <div className={clsx(parts.body, className)}>{children}</div>
);

export interface PopoverFootProps {
  /** Quiet text at the start ("Step 1 of 4", "Updated 2m ago"). */
  meta?: ReactNode;
  /** The buttons, at the end: pill ink buttons (PopoverFooterButton). */
  children?: ReactNode;
  className?: string | undefined;
  /** `data-footer` hook (the footer kind). */
  'data-footer'?: string | undefined;
}

/** The foot of a popover card: a hairline above, meta at the start, the buttons at the end. */
export const PopoverFoot = ({ meta, children, className, 'data-footer': footer }: PopoverFootProps) => (
  <div className={clsx(parts.foot, className)} data-footer={footer}>
    {meta != null && meta !== '' ? <span className={parts.meta}>{meta}</span> : null}
    <span className={parts.spacer} />
    {children != null ? <div className={parts.actions}>{children}</div> : null}
  </div>
);

/** A Popover footer action: a pill Flat Button in the ink (neutral). Primary
 *  is the filled ink, secondary the quiet one. */
export const PopoverFooterButton = ({
  variant,
  intent: intentProp,
  children,
  className,
  disabled = false,
  ...rest
}: {
  variant: 'primary' | 'secondary';
  /** Neutral (the ink) unless set. */
  intent?: 'brand' | 'neutral';
  children: ReactNode;
  className?: string;
  disabled?: boolean | undefined;
  onClick?: (() => void) | undefined;
  'data-action': string;
}) => (
  <FlatButton
    className={clsx(cp.btn, className)}
    variant={variant}
    intent={intentProp ?? 'neutral'}
    size="xs"
    pill
    leftIcon={false}
    rightIcon={false}
    disabled={disabled}
    {...rest}
  >
    {children}
  </FlatButton>
);

/** The Popover Footer [1.0] link (Link Based Buttons, neutral): an `<a href>`
 *  when `href` is set, otherwise a button. */
export const PopoverFooterLink = ({
  href,
  underline = false,
  className,
  children,
  onClick,
}: {
  href?: string | undefined;
  underline?: boolean;
  className?: string;
  children: ReactNode;
  onClick?: ((event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void) | undefined;
}) => {
  const common = {
    className: clsx(cp.link, className),
    variant: 'standalone' as const,
    underline: underline ? ('always' as const) : ('hover' as const),
    leadingIcon: 'none' as const,
    trailingIcon: 'none' as const,
    'data-action': 'link',
    onClick,
  };
  return href != null ? (
    <Link {...common} href={href}>{children}</Link>
  ) : (
    <Link {...common}>{children}</Link>
  );
};

/** The Data popovers' footer: step text at the start, a secondary button
 *  that closes the popover and a primary action. */
export const PopoverInfoFooter = ({
  step,
  dismissLabel,
  actionLabel,
  onAction,
}: {
  step?: ReactNode;
  dismissLabel: ReactNode;
  actionLabel: ReactNode;
  onAction?: (() => void) | undefined;
}) => {
  const popover = usePopover();
  return (
    <PopoverFoot meta={step} data-footer="information">
      <PopoverFooterButton variant="secondary" data-action="dismiss" onClick={() => popover?.close(true)}>
        {dismissLabel}
      </PopoverFooterButton>
      <PopoverFooterButton variant="primary" data-action="action" onClick={onAction}>
        {actionLabel}
      </PopoverFooterButton>
    </PopoverFoot>
  );
};
