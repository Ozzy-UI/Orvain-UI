import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { iconLink } from '@orvain/icons';
import { FlatButton } from '../FlatButton';
import { IconBase } from '../Icon/IconBase';
import { MegaMenuCtaLink, type MegaMenuCtaLinkItem } from './MegaMenuCtaLink';
import type { MegaMenuSize } from '../MegaMenuLink';
import styles from '@orvain/styles/components/MegaMenuPanel/MegaMenuPanel.module.css';


/** A footer button. */
export interface MegaMenuFooterBarAction {
  label: string;
  onSelect?: () => void;
}

export interface MegaMenuFooterBarProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * `sm` (compact): the navbar panels' footer, a hairline strip 16px in from the
   * panel edges with quiet links (pass them as children: FlatButtons, keys).
   * Defaults to `lg`.
   */
  size?: MegaMenuSize;
  /** Rounded box inside the panel padding (grid panels) instead of a full-bleed strip. */
  inset?: boolean;
  /** Bold label ("Want the tour?"). */
  label?: string;
  /** Muted line under the label. */
  text?: string;
  /** Outline button with the link icon, at the start ("Browse all 212 blocks"). */
  leadingAction?: MegaMenuFooterBarAction;
  /** Links at the end ("Watch now"). */
  links?: MegaMenuCtaLinkItem[];
  /** Solid button at the end ("Get the Figma file"). */
  action?: MegaMenuFooterBarAction;
}

const leadIcon = <IconBase icon={iconLink} />;

/**
 * MegaMenuFooterBar — the grey strip at the bottom of a mega-menu panel: a label
 * over a muted line with links at the end, or (inset) an outline button and a
 * solid ink one, both plain 40px FlatButton pills. Children follow them.
 */
export const MegaMenuFooterBar = forwardRef<HTMLDivElement, MegaMenuFooterBarProps>(
  ({ size = 'lg', inset = false, label, text, leadingAction, links, action, className, children, ...rest }, ref) => (
    <div ref={ref} className={clsx(styles.footer, inset && styles.footerInset, size === 'sm' && styles.footerCompact, className)} {...rest}>
      {leadingAction && (
        <FlatButton
          variant="secondary"
          intent="neutral"
          size="sm"
          pill
          label={leadingAction.label}
          leftIcon={false}
          rightIcon={false}
          swapLeftIcon={leadIcon}
          {...(leadingAction.onSelect && { onClick: leadingAction.onSelect })}
        />
      )}
      {(label || text) && (
        <p className={styles.footerText}>
          {label && <span className={styles.footerLabel}>{label}</span>}
          {text && <span className={styles.footerMuted}>{text}</span>}
        </p>
      )}
      {links && links.length > 0 && <MegaMenuCtaLink links={links} />}
      {action && (
        <FlatButton
          variant="primary"
          size="sm"
          pill
          intent="neutral"
          label={action.label}
          leftIcon={false}
          rightIcon={false}
          {...(action.onSelect && { onClick: action.onSelect })}
        />
      )}
      {children}
    </div>
  ),
);

MegaMenuFooterBar.displayName = 'MegaMenuFooterBar';
