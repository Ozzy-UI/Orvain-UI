import { enDataColor, hsvaCss } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import type { ColorModel } from './useColorModel';
import { ColorTrack } from './ColorTrack';

export interface AlphaTrackProps { model: ColorModel }

/** The opacity track of a colour model. */
export function AlphaTrack({ model }: AlphaTrackProps) {
  const t = useMessages(enDataColor);
  return (
    <ColorTrack
      label={t('data.color.opacity')}
      value={model.c.a * 100}
      onChange={(v) => model.set({ a: v / 100 }, 'alpha')}
      onEnd={() => model.commit('alpha')}
      valueText={(v) => `${Math.round(v)}%`}
      type="opacity"
      color={hsvaCss(model.c, 1)}
    />
  );
}
