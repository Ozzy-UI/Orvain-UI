import { iconPlus } from '@orvain/icons';
import { enDataColor, widestGap } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { ColorStopBar } from './ColorStopBar';
import { useTip } from './ColorRoot';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import { type PaintApi } from './usePaintStops';
import { IconButton } from '../../../IconButton';

export interface StopsSectionProps { paint: PaintApi }

/** The Stops section: overline, add button and the bar. Hidden for solid paint. */
export function StopsSection({ paint }: StopsSectionProps) {
  const t = useMessages(enDataColor);
  const tip = useTip();
  if (paint.state.type === 'solid') return null;
  return (
    <div className={styles.col}>
      <div className={styles.hd}>
        <Text size={14} weight="medium" tone="secondary" leading="inherit" className={styles.grow}>{t('data.color.stops')}</Text>
        <IconButton
          icon={iconPlus}
          shape="round"
          size={28}
          aria-label={t('data.color.addStop')}
          {...tip(t('data.color.addStop'))}
          onClick={() => {
            paint.add(widestGap(paint.state.stops));
          }}
        />
      </div>
      <ColorStopBar
        stops={paint.state.stops}
        cur={paint.state.cur}
        freshId={paint.fresh}
        onSelect={paint.select}
        onMove={(id, at) => paint.move(id, at)}
        addAt={paint.add}
        removeById={paint.remove}
      />
    </div>
  );
}
