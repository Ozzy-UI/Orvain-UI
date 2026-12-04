import { useState } from 'react';
import { enDataColor } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import type { ColorModel } from './useColorModel';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import { BackgroundPick } from './BackgroundPick';
import { ContrastReadout } from './ContrastReadout';

export interface ContrastSectionProps { model: ColorModel }

/** A contrast section: overline, background pick, readout. */
export function ContrastSection({ model }: ContrastSectionProps) {
  const t = useMessages(enDataColor);
  const [bg, setBg] = useState(0);
  return (
    <div className={styles.col}>
      <div className={styles.hd}>
        <Text size={14} weight="medium" tone="secondary" leading="inherit" className={styles.grow}>{t('data.color.contrast')}</Text>
        <BackgroundPick value={bg} onChange={setBg} label={t('data.color.checkAgainst')} />
      </div>
      <ContrastReadout model={model} bg={bg} />
    </div>
  );
}
