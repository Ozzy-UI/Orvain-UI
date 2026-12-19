import type { MouseEvent, ReactNode } from 'react';
import { Link } from '../../../Link';

/** The card's one link: the library Link with a trailing arrow. Internal to the Data popover blocks. */
export interface AnalyticsLinkProps {
  href?: string | undefined;
  onClick?: ((event: MouseEvent<HTMLAnchorElement>) => void) | undefined;
  children: ReactNode;
}

export function AnalyticsLink({ href = '#analytics', onClick, children }: AnalyticsLinkProps) {
  return (
    <Link href={href} size={12} trailingIcon="arrow" underline="hover" onClick={onClick}>
      {children}
    </Link>
  );
}
