import { iconLaptop, iconSmartphone, iconTablet } from '@orvain/icons';
import { Badge } from '../../../Badge';
import { IconTile } from '../../../IconTile';
import { Image } from '../../../Image';
import { Text } from '../../../Text';
import { styles } from './styles';
import type { TourHeroKind } from './types';

/** A step's picture: the block's own photo, the devices as icon tiles, or a code snippet with its "Copied" badge. */
export interface HeroProps {
  kind: TourHeroKind;
  src?: string | undefined;
  copied: string;
}

export function Hero({ kind, src, copied }: HeroProps) {
  if (kind === 'photo') return src ? <Image src={src} alt="" width={1000} height={625} loading="eager" /> : null;
  if (kind === 'devices') {
    return (
      <div className={styles.dh}>
        <div className={styles.devs}>
          <IconTile appearance="outline" size={48} shape="rounded" icon={iconLaptop} />
          <IconTile appearance="outline" size={48} shape="rounded" icon={iconTablet} />
          <IconTile appearance="soft" size={48} shape="rounded" icon={iconSmartphone} />
        </div>
      </div>
    );
  }
  return (
    <div className={styles.dh}>
      <div className={styles.snip}>
        <Badge className={styles.cp} size="xs" pill appearance="soft" intent="success" label={copied} />
        <Text as="div" family="mono" size={12} weight="medium" tone="secondary" leading="relaxed">
          &lt;<em>PricingCard</em>{/* sample-text */}<br />&nbsp;&nbsp;plan="team"<br />&nbsp;&nbsp;billing="yearly"<br />/&gt;
        </Text>
      </div>
    </div>
  );
}
