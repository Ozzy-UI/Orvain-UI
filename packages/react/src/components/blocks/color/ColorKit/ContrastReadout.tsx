import { iconCheck, iconClose } from '@orvain/icons';
import { CONTRAST_BACKGROUNDS, contrastRatio, enDataColor, gradeContrast, hexToRgb, overBackground, ratioText, type Rgb } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { Badge } from '../../../Badge';
import { useMessages } from '../../../../internal/useMessages';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

export interface ContrastReadoutProps { model: ColorModel; bg: number }

/** The contrast readout: ratio, a sentence, AA and AAA, on a background you chose. */
export function ContrastReadout({ model, bg }: ContrastReadoutProps) {
  const t = useMessages(enDataColor);
  const b = CONTRAST_BACKGROUNDS[bg] ?? CONTRAST_BACKGROUNDS[0]!;
  const bc = hexToRgb(b.hex) as Rgb;
  const r = contrastRatio(overBackground(model.rgb, model.c.a, bc), bc);
  const g = gradeContrast(r);
  return (
    <div className={styles.con}>
      <div className={styles.conS} aria-hidden="true" style={{ background: b.hex }}>
        <span style={{ color: model.css() }}>Aa</span>
      </div>
      <div className={styles.conT} role="status">
        <b className={styles.tn}>{ratioText(r)}:1</b>
        <span>{g.aa ? t('data.color.readsWell', { name: b.name }) : g.large ? t('data.color.largeOnly', { name: b.name }) : t('data.color.tooFaint', { name: b.name })}</span>
      </div>
      <div className={styles.bdgs}>
        <Badge size="2xs" type="leftIcon" appearance="soft" intent={g.aa ? 'success' : 'error'} pill leadingIcon={<IconBase icon={g.aa ? iconCheck : iconClose} size={12} />}>AA</Badge>
        <Badge size="2xs" type="leftIcon" appearance="soft" intent={g.aaa ? 'success' : 'error'} pill leadingIcon={<IconBase icon={g.aaa ? iconCheck : iconClose} size={12} />}>AAA</Badge>
      </div>
    </div>
  );
}
