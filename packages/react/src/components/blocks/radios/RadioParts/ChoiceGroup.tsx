import { useId } from 'react';
import { clsx } from 'clsx';
import type { DefaultChoice } from '@orvain/utils';
import { FieldLabel } from '../../../FieldLabel';
import { ChoiceMedia } from './ChoiceMedia';
import { RadioCard } from './RadioCard';
import { Tag } from './Tag';
import { useRadioCards } from './useRadioGroup';
import { rs } from './styles';

/** One setting with a single choice: a heading and its options. */
export interface DefaultsGroup {
  key: string;
  title: string;
  description?: string;
  options: DefaultChoice[];
  defaultValue: string;
}
export type DefaultsLayout = 'cards' | 'compact' | 'tiles';


const RING_CIRCLE = (
  <svg className={rs.ring} viewBox="0 0 66 66" aria-hidden="true">
    <circle cx="33" cy="33" r="32" pathLength={1} />
  </svg>
);
const RING_RECT = (
  <svg className={rs.ring} viewBox="0 0 66 66" aria-hidden="true">
    <rect x="1" y="1" width="64" height="64" rx="20" pathLength={1} />
  </svg>
);

export interface ChoiceGroupProps {
  group: DefaultsGroup;
  value: string;
  layout: DefaultsLayout;
  onChange: (value: string) => void;
  onBlocked: (reason: string) => void;
}

export function ChoiceGroup({ group, value, layout, onChange, onBlocked }: ChoiceGroupProps) {
  const id = useId();
  const g = useRadioCards({
    value,
    onChange,
    skip: (v) => !!group.options.find((o) => o.value === v)?.disabled,
    onBlocked: (v) => onBlocked(group.options.find((o) => o.value === v)?.reason ?? ''),
  });
  const grid = layout === 'cards' ? rs.grid2 : layout === 'compact' ? clsx(rs.grid3, rs.cmp) : clsx(rs.grid3, rs.tl3);
  return (
    <div className={rs.sec}>
      <FieldLabel className={rs.secHd} label={group.title} labelId={id} hint={group.description} />
      <div className={grid} role="radiogroup" aria-labelledby={id}>
        {group.options.map((o) =>
          layout === 'tiles' ? (
            <RadioCard
              key={o.value}
              item={g.item(o.value)}
              radio="end"
              className={rs.tile3}
              lead={
                <span className={rs.ico}>
                  <ChoiceMedia choice={o} size={52} />
                  {o.mark ? RING_RECT : RING_CIRCLE}
                </span>
              }
              label={o.label}
              description={
                <>
                  {o.short ?? o.detail}
                  {o.badge ? <span className={rs.tTag}><Tag tone="new" label={o.badge} /></span> : null}
                </>
              }
            />
          ) : (
            <RadioCard
              key={o.value}
              item={g.item(o.value)}
              radio="end"
              mid
              lead={<ChoiceMedia choice={o} size={layout === 'compact' ? 32 : undefined} />}
              label={o.label}
              tags={
                <>
                  {layout === 'cards' && o.role ? <Tag tone={o.roleTone === 'ent' ? 'ent' : 'plain'} label={o.role} /> : null}
                  {o.badge ? <Tag tone="new" label={o.badge} /> : null}
                </>
              }
              detail={layout === 'compact' ? (o.short ?? o.detail) : o.detail}
            />
          ),
        )}
      </div>
    </div>
  );
}

