import { forwardRef } from 'react';
import { enDataColor, hueName } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import type { ColorModel } from './useColorModel';
import { ColorTrack } from './ColorTrack';

export interface HueTrackProps { model: ColorModel; onEnter?: (() => void) | undefined; className?: string | undefined }

/** The hue track of a colour model. */
export const HueTrack = forwardRef<HTMLElement, HueTrackProps>(function HueTrack({ model, onEnter, className }, ref) {
  const t = useMessages(enDataColor);
  return (
    <ColorTrack
      ref={ref}
      label={t('data.color.hue')}
      min={0}
      max={360}
      value={model.c.h}
      onChange={(v) => model.set({ h: v }, 'hue')}
      onEnd={() => model.commit('hue')}
      onEnter={onEnter}
      className={className}
      valueText={(v) => t('data.color.degrees', { n: Math.round(v), name: hueName(v) })}
    />
  );
});
