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
  /** `action` only: `brand` = blue, `neutral` = dark. Defaults to `brand`. */
  tone?: 'neutral' | 'brand';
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

/* The leading button's link glyph fills the 28px icon slot. */
const leadIcon = <IconBase icon={iconLink} size={28} strokeWidth={0.86} />;

/**
 * MegaMenuFooterBar — the grey strip at the bottom of a mega-menu panel: a label
 * over a muted line with links at the end, or (inset) an outline button and a
 * solid one, both the bar's 40px Skeuomorphic pills. Children follow them.
 */
export const MegaMenuFooterBar = forwardRef<HTMLDivElement, MegaMenuFooterBarProps>(
  ({ size = 'lg', inset = false, label, text, leadingAction, links, action, className, children, ...rest }, ref) => (
    <div ref={ref} className={clsx(styles.footer, inset && styles.footerInset, size === 'sm' && styles.footerCompact, className)} {...rest}>
      {leadingAction && (
        <FlatButton
          depth="raised"
          variant="secondary"
          intent="neutral"
          label={leadingAction.label}
          leftIcon={false}
          rightIcon={false}
          swapLeftIcon={leadIcon}
          {...(leadingAction.onSelect && { onClick: leadingAction.onSelect })}
          className={clsx(styles.button, styles.buttonLead)}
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
          depth="raised"
          variant="primary"
          intent={action.tone === 'neutral' ? 'neutral' : 'brand'}
          label={action.label}
          leftIcon={false}
          rightIcon={false}
          {...(action.onSelect && { onClick: action.onSelect })}
          className={styles.button}
        />
      )}
      {children}
    </div>
  ),
);

MegaMenuFooterBar.displayName = 'MegaMenuFooterBar';
