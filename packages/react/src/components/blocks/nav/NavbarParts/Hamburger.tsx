import { forwardRef } from 'react';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { iconCancel01, iconMenu } from '@orvain/icons';
import { IconButton } from '../../../IconButton';

export interface HamburgerProps {
  expanded: boolean;
  label: string;
  controls?: string | undefined;
  onClick: () => void;
}

/** The menu button: an Icon Button whose glyph turns into a cross while the sheet is open. */
export const Hamburger = forwardRef<HTMLButtonElement, HamburgerProps>(function Hamburger({ expanded, label, controls, onClick }, ref) {
  return <IconButton ref={ref} size={40} shape="round" icon={expanded ? iconCancel01 : iconMenu} className={clsx(styles.nbIb, styles.nf, styles.onlyN)} data-hamburger aria-expanded={expanded} aria-controls={controls} aria-label={label} onClick={onClick} />;
});
