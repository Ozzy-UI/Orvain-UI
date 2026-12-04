import { enDataColor, gradientCss } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { ColorSeg } from './ColorSeg';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import { type PaintApi, type PaintType } from './usePaintStops';

const TYPES: PaintType[] = ['solid', 'linear', 'radial', 'conic'];

export interface PaintTypeSegProps { paint: PaintApi; model: ColorModel }

/** The paint-type capsule: its marks preview your own stops as solid, linear, radial and conic. */
export function PaintTypeSeg({ paint, model }: PaintTypeSegProps) {
  const t = useMessages(enDataColor);
  const names: Record<PaintType, string> = { solid: t('data.color.solid'), linear: t('data.color.linearGradient'), radial: t('data.color.radialGradient'), conic: t('data.color.conicGradient') };
  return (
    <ColorSeg
      label={t('data.color.paintType')}
      value={paint.state.type}
      onChange={(k) => paint.setType(k as PaintType)}
      items={TYPES.map((k) => ({
        k,
        aria: names[k],
        tip: names[k],
        icon: <span className={styles.pt} style={{ background: k === 'solid' ? model.css() : gradientCss({ type: k, angle: k === 'linear' ? 180 : 90, space: 'srgb', stops: paint.state.stops }) }} />,
      }))}
    />
  );
}
