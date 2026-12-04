import { useId } from 'react';
import { CONTRAST_BACKGROUNDS, enDataColor } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot, useTip } from './ColorRoot';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import { ColorSwatch } from '../../../ColorSwatch';
import { ColorSwatchGroup } from '../../../ColorSwatchGroup';

/* ── contrast ─────────────────────────────────────────────────────────── */

export interface BackgroundPickProps { value: number; onChange: (i: number) => void; label: string }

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
        <ColorSwatch key={b.name} ring="ink" name={name} fill={b.hex} checked={i === value} aria-label={b.name} {...tip(b.name)} onClick={() => set(i)} />
      ))}
    </ColorSwatchGroup>
  );
}
