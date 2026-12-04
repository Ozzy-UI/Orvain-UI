import { iconCheck } from '@orvain/icons';
import { IconBase } from '../../../Icon/IconBase';
import { Image } from '../../../Image';
import { styles } from './styles';
import type { TourHeroKind } from './types';

/** A step's picture: the block's own photo, the devices drawn in the product's style, or a code snippet on a category tint. */
export interface HeroProps {
  kind: TourHeroKind;
  src?: string | undefined;
  copied: string;
}

export function Hero({ kind, src, copied }: HeroProps) {
  if (kind === 'photo') return src ? <Image src={src} alt="" width={1000} height={625} loading="eager" /> : null;
  if (kind === 'devices') {
    return (
      <div className={`${styles.dh} ${styles.dhDev}`}>
        <div className={styles.devs}>
          <span className={`${styles.dev} ${styles.d1}`}><i /></span>
          <span className={`${styles.dev} ${styles.d2}`}><i /></span>
          <span className={`${styles.dev} ${styles.d3} ${styles.devOn}`}><i /></span>
        </div>
      </div>
    );
  }
  return (
    <div className={`${styles.dh} ${styles.dhCode}`}>
      <div className={styles.snip}>
        <span className={styles.cp}><IconBase icon={iconCheck} size={12} />{copied}</span>
        &lt;<em>PricingCard</em>{/* sample-text */}<br />&nbsp;&nbsp;plan="team"<br />&nbsp;&nbsp;billing="yearly"<br />/&gt;
      </div>
    </div>
  );
}
