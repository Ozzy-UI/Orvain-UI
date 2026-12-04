import { useRef } from 'react';
import { clsx } from 'clsx';
import { enDataRadios, type PaymentMethod } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { Badge } from '../../../Badge';
import { rs } from './styles';
import { MarkTile } from './MarkTile';
import { RadioCard } from './RadioCard';
import { useFlight } from './usePane';
import { useRadioCards } from './useRadioGroup';

/** The Default tag (a Badge); give every row the same `memo` and `root` and it flies from row to row. */
function DefaultTag({ memo, root, label }: { memo: { current: { x: number; y: number } | null }; root: () => HTMLElement | null; label: string }) {
  const ref = useFlight(memo, root);
  return <Badge ref={ref} appearance="soft" intent="brand" size="2xs" pill label={label} />;
}

export interface MethodListProps {
  methods: PaymentMethod[];
  /** The chosen method. */
  value: string;
  onChange: (value: string) => void;
  /** The method that is the default (it wears the tag). */
  defaultValue: string;
  label: string;
  labelledBy?: string | undefined;
  compact?: boolean | undefined;
  onBlocked?: (reason: string) => void;
  /** The element the Default tag's flight is measured against. */
  root: () => HTMLElement | null;
  className?: string | undefined;
}

/** The radio group of saved payment methods: mark tile, name and last digits, Default tag, detail. */
export function MethodList({ methods, value, onChange, defaultValue, label, labelledBy, compact, onBlocked, root, className }: MethodListProps) {
  const t = useMessages(enDataRadios);
  const memo = useRef<{ x: number; y: number } | null>(null);
  const g = useRadioCards({
    value,
    onChange,
    skip: (v) => !!methods.find((m) => m.value === v)?.disabled,
    onBlocked: (v) => onBlocked?.(methods.find((m) => m.value === v)?.reason ?? ''),
  });
  return (
    <div className={clsx(rs.stack, rs.pm, compact && rs.cmp, className)} role="radiogroup" aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy}>
      {methods.map((m) => (
        <RadioCard
          key={m.value}
          item={g.item(m.value)}
          mid
          lead={<MarkTile mark={m.mark} size={compact ? 32 : 40} />}
          label={
            <>
              {m.label}
              {m.last ? (
                <>
                  {' '}
                  <span className={rs.dots}>••••</span> {m.last}
                </>
              ) : null}
            </>
          }
          tags={m.value === defaultValue ? <DefaultTag memo={memo} root={root} label={t('data.radios.defaultTag')} /> : undefined}
          description={m.disabled ? <span className={rs.cdErr}>{m.detail}</span> : m.detail}
        />
      ))}
    </div>
  );
}
