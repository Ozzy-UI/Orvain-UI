import { useEffect, useRef, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enDataColor, hsvaCss } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { ColorSpectrum } from '../../../ColorSpectrum';
import type { ColorModel } from './useColorModel';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';

export interface ColorAreaProps {
  model: ColorModel;
  height?: number | undefined;
  /** Drawn under the handle (the contrast map). */
  overlay?: ReactNode | undefined;
  className?: string | undefined;
  dimmed?: boolean | undefined;
  /** Set while a glide to a new colour is running. */
  glide?: boolean | undefined;
  /** Reports the area's size (the contrast map is drawn for it). */
  onSize?: ((w: number, h: number) => void) | undefined;
  children?: ReactNode | undefined;
}

/** The saturation/brightness area of a colour model: Color Spectrum in its panel look, a slider pair on one handle. */
export function ColorArea({ model, height = 176, overlay, className, dimmed, glide, onSize, children }: ColorAreaProps) {
  const t = useMessages(enDataColor);
  const { c } = model;
  const el = useRef<HTMLDivElement>(null);
  const sv = Math.round(c.s * 100);
  const vv = Math.round(c.v * 100);

  useEffect(() => {
    const node = el.current;
    if (!node || !onSize) return;
    const ro = new ResizeObserver(() => onSize(node.clientWidth, node.clientHeight));
    ro.observe(node);
    onSize(node.clientWidth, node.clientHeight);
    return () => ro.disconnect();
  }, [onSize]);

  return (
    <ColorSpectrum
      ref={el}
      look="panel"
      sliders="pair"
      height={height}
      hue={c.h}
      handleColor={hsvaCss(c, 1)}
      glide={glide ?? false}
      className={clsx(dimmed && styles.dim, className)}
      value={{ x: c.s, y: 1 - c.v }}
      onValueChange={(p) => model.set({ s: p.x, v: 1 - p.y }, 'area')}
      onDragEnd={() => model.commit('area')}
      // A key the field took (it stops the default) is a change: commit after a pause.
      onKeyDown={(e) => {
        if (e.defaultPrevented) model.commitSoon();
      }}
      saturationLabel={t('data.color.saturation')}
      brightnessLabel={t('data.color.brightness')}
      saturationValueText={t('data.color.saturationValue', { s: sv, v: vv })}
      brightnessValueText={t('data.color.brightnessValue', { v: vv, s: sv })}
      overlay={overlay}
    >
      {children}
    </ColorSpectrum>
  );
}
