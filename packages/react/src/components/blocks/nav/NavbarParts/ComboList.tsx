import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { useNavbarEnv } from './context';
import { useGlide, useLeave } from './hooks';
import { Highlight } from '../../../Highlight';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import type { filterSearchGroups} from '@orvain/utils';
import { comboPosition, navbarHighlightParts, placeGlide, type ComboPlacement, type NavbarSearchItem } from '@orvain/utils';
import { clsx } from 'clsx';
import { type CSSProperties, useRef, useState } from 'react';
import { Av } from './Av';
import { KbdKey } from '../../../KbdKey';
import { NewTag } from './NewTag';
import { CommandMenuGroup } from '../../../CommandMenu/CommandMenuGroup';
import { CommandMenuItem } from '../../../CommandMenu/CommandMenuItem';
import { Sq } from './Sq';

export interface ComboListProps {
  open: boolean;
  listId: string;
  label: string;
  placement: ComboPlacement;
  anchor: () => HTMLElement | null;
  bar: () => HTMLElement | null;
  query: string;
  filtered: ReturnType<typeof filterSearchGroups>;
  act: number;
  onAct: (i: number) => void;
  onPick: (item: NavbarSearchItem) => void;
  noneLabel: string;
}

export function ComboList({ open, listId, label, placement, anchor, bar, query, filtered, act, onAct, onPick, noneLabel }: ComboListProps) {
  const { root } = useNavbarEnv();
  const { mounted, leaving } = useLeave(open, 150);
  const host = useRef<HTMLDivElement>(null);
  const g = useRef<HTMLSpanElement>(null);
  const [style, setStyle] = useState<CSSProperties>({});
  useGlide(host, g);

  // The list hangs under its field and follows it as the field grows.
  useIsomorphicLayoutEffect(() => {
    const a = anchor();
    if (!mounted || !a || !root.current) return;
    setStyle(comboPosition(root.current, bar(), a, placement));
  }, [mounted, query, anchor, bar, placement, root]);
  // The highlight rests on the active option.
  useIsomorphicLayoutEffect(() => {
    const h = host.current;
    const gl = g.current;
    if (!h || !gl || !mounted) return;
    const row = h.querySelector<HTMLElement>(`[data-i="${act}"]`);
    if (row) {
      placeGlide(gl, row, h, styles.on!, !gl.classList.contains(styles.on!));
      row.scrollIntoView?.({ block: 'nearest' });
    } else gl.classList.remove(styles.on!);
  }, [mounted, act, filtered, style]);

  if (!mounted) return null;
  return (
    <div className={clsx(styles.pop, styles.popCard, styles.res, leaving && styles.out)} style={style} onPointerDown={(e) => e.preventDefault()}>
      <div ref={host} className={styles.ml} role="listbox" id={listId} aria-label={label}>
        <span ref={g} className={styles.gl} aria-hidden="true" />
        {filtered.groups.length === 0 ? <div className={styles.none}>{noneLabel}</div> : null}
        {filtered.groups.map((grp) => (
          <CommandMenuGroup
            key={grp.label}
            className={styles.grp}
            labelId={`${listId}-g-${grp.label.replace(/\W/g, '')}`}
            labelClassName={styles.ovl}
            label={grp.label}
          >
            {grp.items.map(({ item, index }) => {
              const parts = navbarHighlightParts(item.title, query);
              return (
                // The input keeps focus (aria-activedescendant); options are pointed at, not tabbed to.
                <CommandMenuItem
                  key={item.title}
                  className={styles.cmo}
                  id={`${listId}-${index}`}
                  active={index === act}
                  activeFill={false}
                  data-i={index}
                  data-gi
                  onPointerMove={() => index !== act && onAct(index)}
                  onClick={() => onPick(item)}
                  lead={item.image ? <Av image={item.image} name={item.title} /> : <Sq icon={item.icon} tone={item.tone} />}
                  title={
                    <span className={styles.tx}>
                      <b>
                        <span className={styles.tt}>
                          {parts.before}
                          {parts.match ? <Highlight tone="match">{parts.match}</Highlight> : null}
                          {parts.after}
                        </span>
                        {item.tag ? (
                          <>
                            {' '}
                            <NewTag tone={item.tag.tone === 'success' ? 'ok' : 'mute'}>{item.tag.label}</NewTag>
                          </>
                        ) : null}
                      </b>
                      {item.meta ? <span>{item.meta}</span> : null}
                    </span>
                  }
                  end={
                    <span className={styles.end}>
                      {item.keys ? (
                        <span className={styles.kseq} aria-hidden="true">
                          {item.keys.map((k) => (
                            <KbdKey key={k} size="xs" className={styles.kbd}>{k}</KbdKey>
                          ))}
                        </span>
                      ) : null}
                      <KbdKey size="xs" className={styles.kbd}>↵</KbdKey>
                    </span>
                  }
                />
              );
            })}
          </CommandMenuGroup>
        ))}
      </div>
    </div>
  );
}
