import { useEffect, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent } from 'react';
import { clsx } from 'clsx';
import { AUTH_COUNTRIES, authDial, type AuthCountry } from '@orvain/utils';
import { iconCheck, iconSearch } from './icons';
import { IconBase } from '../../../Icon/IconBase';
import { CountryFlag } from './CountryFlag';
import { PopFrame } from './PopFrame';
import { useDismiss, useGlide } from './popParts';
import { Input } from '../../../Input';
import { useT, styles } from './shell';
import { KbdKey } from '../../../KbdKey';
import { EmptyState } from '../../state/EmptyState';

export interface CountryPopProps {
  selected: string;
  trigger: HTMLElement | null;
  anchor: HTMLElement | null;
  listId: string;
  onPick: (code: string) => void;
  onClose: (refocus: boolean) => void;
}

/** The country card: a search field that owns the focus (combobox), a listbox of circle flags with dial codes, APG keys, a highlight that glides. */
export function CountryPop({ selected, trigger, anchor, listId, onPick, onClose }: CountryPopProps) {
  const t = useT();
  const { popRef, out, close } = useDismiss(trigger, anchor, onClose);
  const list = useRef<HTMLDivElement>(null);
  const q = useRef<HTMLInputElement>(null);
  const [term, setTerm] = useState('');
  const [kb, setKb] = useState(false);
  const rows = useMemo(() => {
    const s = term.trim().toLowerCase();
    return AUTH_COUNTRIES.filter((c: AuthCountry) => !s || c.name.toLowerCase().includes(s) || `${authDial(c)} ${c.dial}`.toLowerCase().includes(s));
  }, [term]);
  const [act, setAct] = useState(() => Math.max(0, AUTH_COUNTRIES.findIndex((c) => c.code === selected)));
  useEffect(() => {
    setAct(term.trim() ? 0 : Math.max(0, rows.findIndex((r) => r.code === selected)));
    // the filter changed: start at the picked row, or the first match
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [term]);
  useEffect(() => {
    // the card is hidden until it is placed: focus once it shows
    const id = requestAnimationFrame(() => q.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, []);
  const glide = useGlide(list, listId, act, [rows]);
  useEffect(() => {
    const el = list.current?.querySelector<HTMLElement>(`[id="${listId}-${act}"]`);
    if (el) q.current?.setAttribute('aria-activedescendant', el.id);
    else q.current?.removeAttribute('aria-activedescendant');
  }, [act, rows, listId]);
  const move = (i: number) => {
    setKb(true);
    setAct(rows.length ? Math.max(0, Math.min(rows.length - 1, i)) : 0);
  };
  const pick = (i: number) => {
    const c = rows[i];
    if (!c) return;
    onPick(c.code);
    close(true);
  };
  const onKey = (e: RKeyboardEvent) => {
    const nav: Record<string, () => void> = { ArrowDown: () => move(act + 1), ArrowUp: () => move(act - 1), PageDown: () => move(act + 6), PageUp: () => move(act - 6) };
    if (nav[e.key]) {
      e.preventDefault();
      nav[e.key]!();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      pick(act);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      close(true);
    } else if (e.key === 'Tab') {
      e.preventDefault();
      close(true);
    }
  };
  return (
    <PopFrame trigger={trigger} anchor={anchor} width={320} title={t('data.signIn.countryCode')} out={out} ref={popRef} onScrimDown={() => close(true)}>
      <Input size={40} appearance="filled" className={styles.popQ} leadingIcon={<IconBase icon={iconSearch} size={16} />} ref={q} role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls={listId} aria-label={t('data.signIn.searchCountries')} placeholder={t('data.signIn.searchCountries')} autoComplete="off" spellCheck={false} value={term} onKeyDown={onKey} onChange={(e) => { setKb(false); setTerm(e.target.value); }} />
      <div ref={list} className={styles.scr} role="listbox" id={listId} aria-label={t('data.signIn.countryCode')} tabIndex={-1} onMouseDown={(e) => e.preventDefault()}>
        <span className={clsx(styles.gl, glide && styles.glOn, glide?.snap && styles.glSnap)} style={glide ? { transform: `translateY(${glide.y}px)`, height: glide.h } : undefined} aria-hidden="true" />
        {rows.length ? (
          rows.map((c, i) => (
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- keys live on the combobox that owns the focus (aria-activedescendant)
            <div key={c.code} id={`${listId}-${i}`} role="option" tabIndex={-1} aria-selected={c.code === selected} className={clsx(styles.opt, kb && i === act && styles.optKb)} onPointerMove={() => { if (i !== act || kb) { setKb(false); setAct(i); } }} onClick={() => pick(i)}>
              <CountryFlag country={c} />
              <span className={styles.optTx}>
                <b>{c.name}</b>
              </span>
              <span className={styles.optEnd}>{authDial(c)}</span>
              <IconBase icon={iconCheck} size={16} strokeWidth={2.2} className={styles.optOk} />
            </div>
          ))
        ) : (
          <div className={styles.none} role="presentation">
            <EmptyState compact illustration="search-filled-floor" title={t('data.signIn.noMatch', { term: term.trim() })} />
          </div>
        )}
      </div>
      <div className={styles.popFt}>
        <span className={styles.k}>
          <KbdKey quiet size="2xs" label="↑" />
          <KbdKey quiet size="2xs" label="↓" /> {t('data.signIn.hintMove')}
        </span>
        <span className={styles.k}>
          <KbdKey quiet size="2xs" label="↵" /> {t('data.signIn.hintPick')}
        </span>
        <span className={styles.k}>
          <KbdKey quiet size="2xs" label="esc" /> {t('data.signIn.hintClose')}
        </span>
      </div>
    </PopFrame>
  );
}
