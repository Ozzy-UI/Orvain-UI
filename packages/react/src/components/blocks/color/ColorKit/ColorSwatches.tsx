import { useEffect, useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { iconPlus } from '@orvain/icons';
import { enDataColor, hexToRgb, hsvaSame, roundAlpha, rgbCss, type Rgb } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import { useColorRoot, useTip } from './ColorRoot';
import type { ColorModel } from './useColorModel';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import type { SwatchData } from './swatchTypes';
import { FlatButton } from '../../../FlatButton';
import { ColorSwatch } from '../../../ColorSwatch';
import { ColorSwatchGroup } from '../../../ColorSwatchGroup';
const FRESH_MS = 400;
const NUDGED_MS = 400;

const fillOf = (x: SwatchData) =>
  x.a != null && x.a < 1 ? `linear-gradient(${rgbCss(hexToRgb(x.hex) as Rgb, x.a)}, ${rgbCss(hexToRgb(x.hex) as Rgb, x.a)}), repeating-conic-gradient(var(--ck-chka) 0 25%, var(--ck-chkb) 0 50%) 0 0 / 8px 8px` : x.hex;

export interface ColorSwatchesProps {
  model: ColorModel;
  label: string;
  list: SwatchData[];
  /** A + button saves the current colour; Delete removes the focused one. */
  save?: boolean | undefined;
  /** New committed colours go first (up to `max`). */
  recent?: boolean | undefined;
  max?: number | undefined;
  onPick?: ((x: SwatchData) => void) | undefined;
  onListChange?: ((list: SwatchData[]) => void) | undefined;
  /** The ring gap colour when the swatches sit on something other than the card. */
  gap?: string | undefined;
}

/** Circle swatches as an APG radio group; the one that matches the model is ringed. */
export function ColorSwatches({ model, label, list: initial, save, recent, max = 8, onPick, onListChange, gap }: ColorSwatchesProps) {
  const t = useMessages(enDataColor);
  const tip = useTip();
  const { say } = useColorRoot();
  const [list, setList] = useState(initial);
  const [fresh, setFresh] = useState(-1);
  const [nudged, setNudged] = useState(-1);
  const group = useRef<HTMLDivElement>(null);
  const saveBtn = useRef<HTMLButtonElement>(null);
  const labelId = useId();
  const name = useId();
  const apply = (l: SwatchData[]) => {
    setList(l);
    onListChange?.(l);
  };
  const match = (x: SwatchData) => hsvaSame(model.c, x.hex, x.a ?? 1);
  const on = list.findIndex(match);
  const buttons = () => Array.from(group.current?.querySelectorAll<HTMLInputElement>('input') ?? []);

  const pick = (i: number) => {
    const x = list[i];
    if (!x) return;
    model.setHex(x.hex, x.a ?? 1, 'swatch');
    model.commit(recent ? 'swatch' : 'swatch');
    onPick?.(x);
    say(t('data.color.picked', { name: x.name ?? x.hex }));
  };
  // New commits go to the front of the recent list.
  const seen = useRef(model.commits);
  useEffect(() => {
    if (!recent || model.commits === seen.current) return;
    seen.current = model.commits;
    if (model.lastCommit === 'swatch') return;
    const cur: SwatchData = { hex: model.hex, a: roundAlpha(model.c.a) };
    setList((l) => {
      if (l[0] && match(l[0])) return l;
      const next = [cur, ...l.filter((x) => !match(x))].slice(0, max);
      setFresh(0);
      onListChange?.(next);
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model.commits]);
  useEffect(() => {
    if (fresh < 0) return;
    const id = window.setTimeout(() => setFresh(-1), FRESH_MS);
    return () => window.clearTimeout(id);
  }, [fresh]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    // Delete removes a saved colour; the group itself walks the swatches with the arrows.
    if (!save || (e.key !== 'Delete' && e.key !== 'Backspace')) return;
    const b = (e.target as HTMLElement).closest('input');
    if (!b) return;
    const i = buttons().indexOf(b);
    e.preventDefault();
    const gone = list[i];
    if (!gone) return;
    const next = list.filter((_, k) => k !== i);
    apply(next);
    say(t('data.color.removedSaved', { hex: gone.hex }));
    requestAnimationFrame(() => {
      const nb = buttons();
      if (nb.length) nb[Math.min(i, nb.length - 1)]?.focus();
      else saveBtn.current?.focus();
    });
  };

  return (
    <div className={styles.col} {...(gap ? { style: { ['--color-swatch-gap' as string]: gap } } : null)}>
      <div className={styles.hd}>
        <Text size={14} weight="medium" tone="secondary" leading="inherit" className={styles.grow} id={labelId}>{label}</Text>
        {save ? (
          <FlatButton
            ref={saveBtn}
            variant="tertiary" intent="neutral"
            size="3xs"
            pill
            rightIcon={false}
            swapLeftIcon={<IconBase icon={iconPlus} size={15} />}
            onClick={() => {
              const cur: SwatchData = { hex: model.hex, a: roundAlpha(model.c.a) };
              const k = list.findIndex(match);
              if (k >= 0) {
                setNudged(k);
                window.setTimeout(() => setNudged(-1), NUDGED_MS);
                say(t('data.color.alreadySaved', { hex: cur.hex }));
                return;
              }
              apply([...list, cur]);
              setFresh(list.length);
              say(t('data.color.saved', { hex: cur.hex }));
            }}
          >
            {t('data.color.save')}
          </FlatButton>
        ) : null}
      </div>
      <ColorSwatchGroup ref={group} className={styles.swGroup} aria-labelledby={labelId} onKeyDown={onKeyDown} onMove={pick}>
        {list.map((x, i) => (
          <ColorSwatch
            key={`${x.hex}-${x.a ?? 1}-${i}`}
            ring="ink"
            name={name}
            fill={fillOf(x)}
            checked={i === on}
            className={clsx(fresh === i && styles.swNew, nudged === i && styles.nudge)}
            aria-label={`${x.name ? `${x.name}, ${x.hex}` : x.hex}${save ? `, ${t('data.color.deleteToRemove')}` : ''}`}
            {...tip(x.name ? `${x.name} · ${x.hex}` : x.hex)}
            onClick={() => pick(i)}
          />
        ))}
      </ColorSwatchGroup>
      {list.length === 0 ? <p className={styles.hint}>{t('data.color.saveEmpty')}</p> : null}
    </div>
  );
}
