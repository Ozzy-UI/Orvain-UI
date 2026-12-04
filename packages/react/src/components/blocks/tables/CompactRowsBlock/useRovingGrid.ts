import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { tableGridMove } from '@orvain/utils';

/** Whether a stop is on screen: no element from it up to `root` is `display: none` (a passive column that left as the card narrowed). */
function isShown(el: HTMLElement, root: HTMLElement): boolean {
  for (let n: HTMLElement | null = el; n && n !== root; n = n.parentElement) {
    if (getComputedStyle(n).display === 'none') return false;
  }
  return true;
}

export interface RovingGridOptions {
  /** Space on a row (not on a control) toggles it; on the header row it toggles all. */
  onToggle: (id: string, shift: boolean) => void;
  onToggleAll: () => void;
  /** Ctrl/Cmd+A. */
  onSelectAll: () => void;
}

/**
 * The APG grid's roving focus: one stop of the grid is in the tab order, the
 * arrow keys, Home/End and Page keys move it, Space selects. Internal to the
 * compact rows blocks.
 */
export function useRovingGrid({ onToggle, onToggleAll, onSelectAll }: RovingGridOptions) {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [cur, setCur] = useState<{ row: string; col: number }>({ row: '__hd', col: 0 });

  useEffect(() => {
    const g = gridRef.current;
    if (!g) return;
    const rowsEl = Array.from(g.querySelectorAll<HTMLElement>('[data-row]'));
    const target = rowsEl.find((r) => r.dataset.row === cur.row) ?? rowsEl.find((r) => r.dataset.row !== '__hd') ?? rowsEl[0];
    g.querySelectorAll<HTMLElement>('[data-stop]').forEach((s) => (s.tabIndex = -1));
    const stops = target ? Array.from(target.querySelectorAll<HTMLElement>('[data-stop]')) : [];
    const el = stops[Math.min(cur.col, stops.length - 1)] ?? stops[0];
    if (el) el.tabIndex = 0;
  });

  const stopsOf = (row: HTMLElement) => Array.from(row.querySelectorAll<HTMLElement>('[data-stop]')).filter((e) => isShown(e, row));
  const focusAt = (row: HTMLElement, col: number) => {
    const st = stopsOf(row);
    const el = st[Math.min(col, st.length - 1)];
    if (!el) return;
    setCur({ row: row.dataset.row ?? '__hd', col: Math.max(0, st.indexOf(el)) });
    el.tabIndex = 0;
    el.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('[data-stop]');
    const g = gridRef.current;
    if (!t || !g) return;
    const row = t.closest<HTMLElement>('[data-row]');
    if (!row) return;
    const rowEls = Array.from(g.querySelectorAll<HTMLElement>('[data-row]')).filter((r) => isShown(r, g));
    const ri = rowEls.indexOf(row);
    const ci = stopsOf(row).indexOf(t);
    const isCtl = t.matches('button, input, a, [role="checkbox"]');
    if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End'].includes(e.key)) {
      const next = tableGridMove({ row: ri, col: Math.max(0, ci) }, e.key, rowEls.length, (r) => stopsOf(rowEls[r] as HTMLElement).length, e.ctrlKey || e.metaKey);
      e.preventDefault();
      focusAt(rowEls[next.row] as HTMLElement, next.col);
    } else if ((e.key === 'a' || e.key === 'A') && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onSelectAll();
    } else if (e.key === ' ' && !isCtl) {
      e.preventDefault();
      if (row.dataset.row === '__hd') onToggleAll();
      else onToggle(row.dataset.row as string, e.shiftKey);
    }
  };

  return { gridRef, cur, setCur, onKeyDown, focusAt };
}
