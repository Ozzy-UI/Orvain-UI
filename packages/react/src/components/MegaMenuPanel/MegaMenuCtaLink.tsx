import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { iconLink, type IconSource } from '@orvain/icons';
import { LinkButton } from '../LinkButton';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/MegaMenuPanel/MegaMenuPanel.module.css';


/** A link of the footer group ("Watch now"). */
export interface MegaMenuCtaLinkItem {
  label: string;
  href?: string;
  onSelect?: () => void;
  /** Glyph before the label. Defaults to the link icon. */
  icon?: IconSource;
}

export interface MegaMenuCtaLinkProps extends HTMLAttributes<HTMLDivElement> {
  links: MegaMenuCtaLinkItem[];
}

/**
 * MegaMenuCtaLink — the blue links at the end of a panel footer ("▷ Watch
 * now"): Link Based Buttons at the bar's 16px bold label size.
 */
export const MegaMenuCtaLink = forwardRef<HTMLDivElement, MegaMenuCtaLinkProps>(({ links, className, ...rest }, ref) => (
  <div ref={ref} className={clsx(styles.cta, className)} {...rest}>
    {links.map((l) => (
      <LinkButton
        key={l.label}
        {...(l.href !== undefined && { href: l.href })}
        {...(l.onSelect && { onClick: l.onSelect })}
        label={l.label}
        intent="brand"
        leftIcon={false}
        rightIcon={false}
        /* Icons/link: 12-unit glyph, 0.8 stroke → 1.07px; registry `link` is 24-unit. */
        swapLeftIcon={<IconBase icon={l.icon ?? iconLink} size={16} strokeWidth={l.icon ? 1.5 : 1.6} />}
        className={styles.ctaLink}
      />
    ))}
  </div>
));

MegaMenuCtaLink.displayName = 'MegaMenuCtaLink';
