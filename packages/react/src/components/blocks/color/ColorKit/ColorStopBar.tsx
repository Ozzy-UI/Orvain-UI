/* eslint-disable jsx-a11y/no-noninteractive-element-interactions -- keys and pointer are handled for the focusable controls inside this element */
import { useRef, useState } from 'react';
import { clsx } from 'clsx';
import { type GradientStop, clamp01, enDataColor, gradientCss, sortedStops, stopCss } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { usePointerDrag } from './usePointerDrag';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import { ColorStopHandle } from '../../../ColorStopHandle';

export interface ColorStopBarProps {
  stops: GradientStop[];
  cur: number;
  onSelect: (id: number) => void;
  /** A stop moved (kind 'move' while dragging, 'end' on release). */
  onMove: (id: number, at: number, kind: 'move' | 'end') => void;
  /** Click on the bar: add a stop at this percent; returns its id. */
  addAt: (at: number) => number;
  /** Delete on a stop; returns false when it must stay (two stops). */
  removeById: (id: number) => boolean;
  freshId?: number | undefined;
}

/** Stops on a bar: handles are APG sliders for position; click the bar to add; Delete removes. */
export function ColorStopBar({ stops, cur, onSelect, onMove, addAt, removeById, freshId }: ColorStopBarProps) {
  const t = useMessages(enDataColor);
  const root = useRef<HTMLDivElement>(null);
  const held = useRef<number | null>(null);
  const [drag, setDrag] = useState(false);
  const ord = sortedStops(stops);
  const pos = (e: PointerEvent, r: DOMRect) => clamp01((e.clientX - r.left - 12) / (r.width - 24)) * 100;
  const focusStop = (id: number) => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus({ preventScroll: true }));
  const onPointerDown = usePointerDrag({
    start: (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('.' + styles.stp);
      if (b) {
        held.current = Number(b.dataset.id);
        onSelect(held.current);
        b.focus({ preventScroll: true });
        return true;
      }
      const r = root.current!.getBoundingClientRect();
      const at = Math.round(pos(e.nativeEvent, r));
      const id = addAt(at);
      held.current = id;
      focusStop(id);
      return true;
    },
    move: (e, r) => {
      if (held.current != null) onMove(held.current, Math.round(pos(e, r)), 'move');
    },
    end: () => {
      if (held.current != null) onMove(held.current, stops.find((s) => s.id === held.current)?.at ?? 0, 'end');
      held.current = null;
    },
    dragging: setDrag,
  });
  const onKeyDown = (e: React.KeyboardEvent) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.' + styles.stp);
    if (!b) return;
    const id = Number(b.dataset.id);
    const s = stops.find((x) => x.id === id);
    if (!s) return;
    let d: number;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') d = e.shiftKey ? 10 : 1;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') d = -(e.shiftKey ? 10 : 1);
    else if (e.key === 'Home') d = -s.at;
    else if (e.key === 'End') d = 100 - s.at;
    else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      removeById(id);
      return;
    } else return;
    e.preventDefault();
    onMove(id, clamp01(s.at + d, 0, 100), 'move');
  };
  return (
    <div ref={root} className={clsx(styles.sbar, drag && styles.sbarDrag)} role="group" aria-label={t('data.color.stopsGroup')} onPointerDown={onPointerDown} onKeyDown={onKeyDown}>
      <div className={clsx(styles.sbarBg, styles.chk)}>
        <i style={{ background: gradientCss({ type: 'linear', angle: 90, space: 'srgb', stops }) }} />
      </div>
      {ord.map((s, i) => (
        <ColorStopHandle
          key={s.id}
          size="md"
          color={stopCss(s)}
          selected={s.id === cur}
          role="slider"
          data-id={s.id}
          className={clsx(styles.stp, freshId === s.id && styles.stpNew)}
          style={{ left: `calc(12px + ${s.at / 100} * (100% - 24px))` }}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(s.at)}
          aria-valuetext={`${Math.round(s.at)}%, ${s.hex}`}
          aria-label={t('data.color.stopLabel', { n: i + 1, total: ord.length, hex: s.hex })}
          onFocus={() => s.id !== cur && onSelect(s.id)}
        />
      ))}
    </div>
  );
}
