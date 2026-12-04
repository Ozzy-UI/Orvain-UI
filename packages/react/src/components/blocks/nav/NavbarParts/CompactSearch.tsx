import { BareInput } from '../../../BareInput';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { useSearchCombo } from './useSearchCombo';
import { ComboList } from './ComboList';
import { useNavbarEnv } from './context';
import { usePrefersReducedMotion } from './hooks';
import { cssRect } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import type { ComboPlacement } from '@orvain/utils';
import { type CSSProperties, useCallback, useId, useRef, useState } from 'react';
import { Ic } from './Ic';
import { KbdKey } from '../../../KbdKey';
import { VisuallyHidden } from '../../../VisuallyHidden';

const FIND_PLACEMENT: ComboPlacement = { min: 340, align: 'start', from: 'bar' };

export interface CompactSearchProps {
  bar: HTMLElement | null;
  icon: HTMLElement | null;
  onClose: (focus: boolean) => void;
}

/** The search that grows out of the icon across the capsule (Ink). */
export function CompactSearch({ bar, icon, onClose }: CompactSearchProps) {
  const { content, t, say, root } = useNavbarEnv();
  const rm = usePrefersReducedMotion();
  const el = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const [style, setStyle] = useState<CSSProperties>({});
  const geo = useCallback(() => {
    const b = bar!;
    const br = cssRect(b);
    const brand = cssRect(b.querySelector<HTMLElement>('[data-brand]')!);
    const s = cssRect(icon!);
    const phone = root.current?.dataset.fit === 'n2';
    const left = phone ? 10 : brand.right - br.left + 8;
    const right = phone ? cssRect(b.querySelector<HTMLElement>('[data-hamburger]')!).left - br.left - 6 : s.right - br.left;
    return { left, width: right - left, iconL: s.left - br.left, iconW: s.width };
  }, [bar, root, icon]);
  const combo = useSearchCombo({
    groups: content.find.groups,
    label: t('data.navbar.results'),
    placement: FIND_PLACEMENT,
    anchor: () => el.current,
    bar: () => bar,
    onPick: (it) => {
      say(t('data.navbar.opening', { target: it.title }));
      onClose(true);
    },
    onEscape: () => onClose(true),
  });

  useIsomorphicLayoutEffect(() => {
    const g0 = geo();
    setStyle({ left: g0.iconL, width: g0.iconW });
    void el.current?.offsetWidth;
    const g1 = geo();
    setStyle({ left: g1.left, width: g1.width });
    const id = setTimeout(() => {
      input.current?.focus();
      combo.open();
    }, rm ? 0 : 200);
    return () => clearTimeout(id);
     
  }, []);

  return (
    <>
      <div
        ref={el}
        className={styles.sgx}
        style={style}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setTimeout(() => {
            if (el.current && !el.current.contains(document.activeElement)) onClose(false);
          }, 0);
        }}
      >
        <Ic n="search" size={17} />
        <VisuallyHidden as="label" htmlFor={inputId}>
          {content.find.label}
        </VisuallyHidden>
        <BareInput size={40} inheritColor ref={input} id={inputId} type="text" autoComplete="off" spellCheck={false} placeholder={content.find.placeholder} {...combo.inputProps} />
        <KbdKey size="xs" className={styles.kbd}>{t('data.navbar.esc')}</KbdKey>
      </div>
      <ComboList {...combo.listProps} />
    </>
  );
}
