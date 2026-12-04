import { useState } from 'react';
import { clsx } from 'clsx';
import { enDataRadios, type HandOffOption } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useAnnounce } from '../../checkboxes/CheckboxParts';
import { RadioAvatar, RadioCard, Tag, cb, rs, useRadioCards } from '../RadioParts';
import { LiveRegion } from '../../../LiveRegion';

export interface RadioCardChoiceBlockProps {
  /** The cards of the group: the first is usually the person, the last "keep it with me". */
  options: HandOffOption[];
  defaultValue: string;
  /** Names the group for assistive tech. */
  label: string;
  onChange?: (value: string) => void;
  className?: string;
}

/**
 * Radio card: the card on the block surface with a brand tint when chosen, sitting in a group so it behaves like a
 * radio (picking one releases the other). One tab stop; the arrows move and select.
 */
export function RadioCardChoiceBlock({ options, defaultValue, label, onChange, className }: RadioCardChoiceBlockProps) {
  const t = useMessages(enDataRadios);
  const { say, text } = useAnnounce();
  const [value, setValue] = useState(defaultValue);
  const g = useRadioCards({ value, onChange: (v) => { setValue(v); say(t('data.radios.selected', { name: options.find((o) => o.value === v)!.label })); onChange?.(v); } });
  return (
    <div className={clsx(cb.root, className)}>
      <LiveRegion role="status" message={text} />
      <div className={rs.one} role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <RadioCard
            key={o.value}
            item={g.item(o.value)}
            radio="end"
            className={clsx(rs.solo, o.role && rs.soloTop)}
            leadType="avatars"
            lead={<RadioAvatar src={o.src} initials={o.initials} />}
            label={o.label}
            tags={o.badge ? <Tag tone="new" label={o.badge} /> : undefined}
            detail={o.role}
            description={o.description}
          />
        ))}
      </div>
    </div>
  );
}
