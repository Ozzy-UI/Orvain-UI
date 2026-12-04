import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { BrandMark } from './BrandMark';

export interface BrandProps {
  onHome: () => void;
  label: string;
  /** The app bar's store name and the line under it. */ app?: { name: string; sub: string };
}

/** Brand mark and name; a link home. */
export function Brand({ onHome, label, app }: BrandProps) {
  const { content } = useNavbarEnv();
  return (
    <a
      href="#home"
      className={clsx(styles.brand, styles.nf)}
      data-brand
      // the compact bar hides the words, so the link keeps a label; it starts with the words it shows
      aria-label={app ? `${app.name} ${app.sub}, ${label}` : label}
      onClick={(e) => {
        e.preventDefault();
        onHome();
      }}
    >
      <BrandMark />
      {app ? (
        <span className={styles.bt}>
          <b>{app.name}</b>{' '}
          <span className={styles.sub}>{app.sub}</span>
        </span>
      ) : (
        <b>{content.brand.name}</b>
      )}
    </a>
  );
}
