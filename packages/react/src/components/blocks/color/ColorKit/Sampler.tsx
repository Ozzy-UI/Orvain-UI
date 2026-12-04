import { clsx } from 'clsx';
import { AlphaTrack } from './AlphaTrack';
import { HueTrack } from './HueTrack';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import { Dropper } from './Dropper';

export interface SamplerProps { model: ColorModel; alpha?: boolean }

/** The eyedropper beside the hue and opacity tracks. */
export function Sampler({ model, alpha = true }: SamplerProps) {
  return (
    <div className={styles.row}>
      <Dropper model={model} />
      <div className={clsx(styles.col, styles.grow)}>
        <HueTrack model={model} />
        {alpha ? <AlphaTrack model={model} /> : null}
      </div>
    </div>
  );
}
