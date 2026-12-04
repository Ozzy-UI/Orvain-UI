import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { useNavbarEnv } from './context';
import { cssRect } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { clsx } from 'clsx';
import { type CSSProperties, useRef, useState } from 'react';
import { ToastChip } from '../../overlay/Toast/ToastChip';
import { Sq } from './Sq';

export interface ToastProps {
  order: number;
  who: string;
  amount: string;
  away: boolean;
  bell: HTMLElement | null;
  bar: HTMLElement | null;
  onGone: () => void;
}

/** A new order drops out of the bell, then folds back into it: the base Toast chip (surface, md), silent here because the bar announces the order itself. */
export function Toast({ order, who, amount, away, bell, bar, onGone }: ToastProps) {
  const { root, t } = useNavbarEnv();
  const el = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<CSSProperties>({ visibility: 'hidden' });
  useIsomorphicLayoutEffect(() => {
    const hr = cssRect(root.current!);
    const br = cssRect(bell!);
    const barR = cssRect(bar!);
    const w = el.current!.offsetWidth;
    const bx = br.left - hr.left + br.width / 2;
    const left = Math.max(0, Math.min(bx - w + 28, hr.width - w));
    setStyle({ left, top: barR.bottom - hr.top + 8, '--tx': `${bx - left}px` } as CSSProperties);
  }, [root, bell, bar]);
  return (
    <ToastChip
      ref={el}
      tone="surface"
      size="md"
      className={clsx(styles.toast, away ? styles.away : styles.in)}
      style={style}
      aria-hidden="true"
      onAnimationEnd={() => away && onGone()}
      leading={<Sq icon="bag" tone="success" />}
      title={t('data.navbar.newOrder', { no: order })}
      description={`${who} · ${amount}`}
    />
  );
}
