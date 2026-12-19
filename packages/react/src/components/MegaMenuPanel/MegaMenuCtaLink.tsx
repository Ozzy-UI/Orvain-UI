import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { iconLink, type IconSource } from '@orvain/icons';
import { Link } from '../Link';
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
 * MegaMenuCtaLink — the ink links at the end of a panel footer ("▷ Watch
 * now"): standalone Links.
 */
export const MegaMenuCtaLink = forwardRef<HTMLDivElement, MegaMenuCtaLinkProps>(({ links, className, ...rest }, ref) => (
  <div ref={ref} className={clsx(styles.cta, className)} {...rest}>
    {links.map((l) => (
      <Link
        variant="standalone"
        key={l.label}
        {...(l.href !== undefined && { href: l.href })}
        {...(l.onSelect && { onClick: l.onSelect })}
        tone="ink"
        leadingIcon={<IconBase icon={l.icon ?? iconLink} />}
        trailingIcon="none"
      >
        {l.label}
      </Link>
    ))}
  </div>
));

MegaMenuCtaLink.displayName = 'MegaMenuCtaLink';
