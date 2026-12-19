import { useId } from 'react';
import { CONTRAST_BACKGROUNDS, contrastRatio, enDataColor, hexToRgb } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot, useTip } from './ColorRoot';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import { ColorSwatch } from '../../../ColorSwatch';
import { ColorSwatchGroup } from '../../../ColorSwatchGroup';

/* ── contrast ─────────────────────────────────────────────────────────── */

export interface BackgroundPickProps { value: number; onChange: (i: number) => void; label: string }

/** A background that reads as black (under 1.5:1 against pure black) takes the swatch's black look, whose ring stays visible on a dark card. */
const readsBlack = (hex: string) => contrastRatio(hexToRgb(hex) ?? [255, 255, 255], [0, 0, 0]) < 1.5;

/** The four backgrounds contrast is checked against, as a radio group of small circles. */
export function BackgroundPick({ value, onChange, label }: BackgroundPickProps) {
  const tip = useTip();
  const { say } = useColorRoot();
  const name = useId();
  const t = useMessages(enDataColor);
  const set = (i: number) => {
    onChange(i);
    say(t('data.color.checkingAgainst', { name: CONTRAST_BACKGROUNDS[i]?.name ?? '' }));
  };
  return (
    <ColorSwatchGroup gap="sm" className={styles.swGroup} aria-label={label} onMove={set}>
      {CONTRAST_BACKGROUNDS.map((b, i) => (
        <ColorSwatch key={b.name} ring="ink" {...(readsBlack(b.hex) ? { color: 'black' as const } : {})} name={name} fill={b.hex} checked={i === value} aria-label={b.name} {...tip(b.name)} onClick={() => set(i)} />
      ))}
    </ColorSwatchGroup>
  );
}
