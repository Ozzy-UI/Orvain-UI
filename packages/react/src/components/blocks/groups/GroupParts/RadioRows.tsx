import { useId, useRef, type KeyboardEvent } from 'react';
import { clsx } from 'clsx';
import { DotTag } from '../../dropdowns/DropdownParts';
import { groupStyles as styles } from './GroupPartsKit';
import { PlanPrice } from './PlanPrice';
import { Radio } from '../../../Radio';

export interface RadioRow {
  value: string;
  title: string;
  description: string;
  tags?: { tint: string; label: string }[];
  price: string;
}

export interface RadioRowsProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows: readonly RadioRow[];
}

/** APG radio group of rows: one tab stop, the arrows move and select, Space selects. */
export function RadioRows({ label, value, onChange, rows }: RadioRowsProps) {
  const id = useId();
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const onKey = (e: KeyboardEvent) => {
    const i = rows.findIndex((r) => r.value === value);
    if (e.key === ' ') {
      e.preventDefault();
      return;
    }
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const n = (to + rows.length) % rows.length;
    onChange(rows[n]!.value);
    refs.current[n]?.focus();
  };
  return (
    // the checked radio inside holds the roving tab stop
    // eslint-disable-next-line jsx-a11y/interactive-supports-focus
    <div className={styles.plans} role="radiogroup" aria-label={label} onKeyDown={onKey}>
      {rows.map((r, i) => (
        // the radio rows own the keyboard (arrows and Space on the group)
        <div
          key={r.value}
          ref={(el) => {
            refs.current[i] = el;
          }}
          role="radio"
          aria-checked={r.value === value}
          aria-labelledby={`${id}-t${i}`}
          aria-describedby={`${id}-d${i}`}
          tabIndex={r.value === value ? 0 : -1}
          className={clsx(styles.rc, styles.rcPl)}
          onClick={() => onChange(r.value)}
          onKeyUp={(e) => {
            if (e.key === ' ') onChange(r.value);
          }}
        >
          <Radio decorative size={18} brand checked={r.value === value} />
          <span className={styles.rcB}>
            <span className={styles.rcT}>
              <span className={styles.lbl} id={`${id}-t${i}`}>
                {r.title}
              </span>
              {r.tags?.map((g) => (
                <DotTag key={g.label} tint={g.tint}>
                  {g.label}
                </DotTag>
              ))}
            </span>
            <span className={styles.rcD} id={`${id}-d${i}`}>
              {r.description}
            </span>
          </span>
          <span className={styles.pr}>
            <span className={styles.prN}>
              <PlanPrice value={r.price} />
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}
