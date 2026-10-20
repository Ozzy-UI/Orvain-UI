import type { MouseEvent, ReactNode } from 'react';
import { clsx } from 'clsx';
import { FlatButton } from '../../../FlatButton';
import { LinkButton } from '../../../LinkButton';
import { SkeuomorphicButton } from '../../../SkeuomorphicButton';
import { CloseButton } from '../../../../internal/CloseButton';
import { usePopover } from './Popover';
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';

/** The 28 × 28 close (×) button of the Popover page sets (Figma `dismissIcon`).
 *  Closes the enclosing Popover and returns focus to the trigger. Internal:
 *  shared by the content popovers. */
export const PopoverCloseButton = ({ label, className }: { label: string; className?: string }) => {
  const popover = usePopover();
  return (
    <CloseButton
      className={clsx(cp.close, className)}
      data-action="close"
      label={label}
      onClick={() => popover?.close(true)}
    />
  );
};

/** A Popover Footer [1.0] action: a 40px Flat Button, or a Skeuomorphic one
 *  on the ✨ Fancy footer. Primary is Brand, secondary Neutral. */
export const PopoverFooterButton = ({
  fancy = false,
  variant,
  children,
  className,
  disabled = false,
  ...rest
}: {
  fancy?: boolean;
  variant: 'primary' | 'secondary';
  children: ReactNode;
  className?: string;
  disabled?: boolean | undefined;
  onClick?: (() => void) | undefined;
  'data-action': string;
}) => {
  const common = {
    className: clsx(cp.btn, className),
    variant,
    intent: variant === 'primary' ? ('brand' as const) : ('neutral' as const),
    size: 'sm' as const,
    leftIcon: false,
    rightIcon: false,
    disabled,
    ...rest,
  };
  return fancy ? <SkeuomorphicButton {...common}>{children}</SkeuomorphicButton> : <FlatButton {...common}>{children}</FlatButton>;
};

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
    defaultUnderline: underline,
    leftIcon: false,
    rightIcon: false,
    'data-action': 'link',
    onClick,
  };
  return href != null ? (
    <LinkButton {...common} href={href}>{children}</LinkButton>
  ) : (
    <LinkButton {...common}>{children}</LinkButton>
  );
};

/** Popover Footer [1.0] Type=Information as the Data popovers use it: step
 *  text, a secondary button that closes the popover and a primary action,
 *  both stretched. */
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
    <div className={clsx(cp.footer, cp.footerInformation)} data-footer="information">
      <span className={cp.count}>{step}</span>
      <div className={cp.actions}>
        <PopoverFooterButton variant="secondary" data-action="dismiss" onClick={() => popover?.close(true)}>
          {dismissLabel}
        </PopoverFooterButton>
        <PopoverFooterButton variant="primary" data-action="action" onClick={onAction}>
          {actionLabel}
        </PopoverFooterButton>
      </div>
    </div>
  );
};
