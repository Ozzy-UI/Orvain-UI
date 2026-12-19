import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { BrandMark } from './BrandMark';

export interface BrandLockupProps {
  /** The app bar's store name and the line under it; without it the brand's own name. */ app?: { name: string; sub: string } | undefined;
}

/** The brand mark with its name: the one lockup the bar's link and the phone sheet's header share. */
export function BrandLockup({ app }: BrandLockupProps) {
  const { content } = useNavbarEnv();
  return (
    <>
      <BrandMark />
      {app ? (
        <span className={styles.bt}>
          <b>{app.name}</b>{' '}
          <span className={styles.sub}>{app.sub}</span>
        </span>
      ) : (
        <b>{content.brand.name}</b>
      )}
    </>
  );
}
