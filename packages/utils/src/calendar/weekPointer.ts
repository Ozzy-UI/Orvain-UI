/**
 * Pointer handling of the week calendars, framework free: dragging an event card (or a line
 * stroke) to another time or day, and drawing a draft by dragging on empty time. The blocks
 * mark their DOM with data attributes and pass callbacks; this keeps the geometry in one place.
 *
 *   [data-wk-ev]        an event card or stroke (data-id)
 *   [data-wk-cell]      an empty slot (data-iso, data-hour), `data-wk-h` on the line's slots
 *   [data-wk-lane]      a day's column of cards (value = iso)
 *   [data-wk-row]       a day's line (value = iso), its track is [data-wk-trk]
 */
import { WEEK_H0, WEEK_H1, WEEK_HN, clampSlot, snap15 } from './weekView';
import { evEnd, evStart, type CalEvent } from './model';

export interface WeekPointerHost {
  horizontal: () => boolean;
  hourHeight: () => number;
  event: (id: string) => CalEvent | undefined;
  /** Live position while an event is dragged. */
  onMoving: (id: string, iso: string, start: number) => void;
  /** The drag ended (`moved` false when it never left the 5px dead zone). */
  onMoveEnd: (id: string, iso: string, start: number, moved: boolean) => void;
  /** Live draft while drawing on empty time. */
  onDrawing: (iso: string, start: number, end: number) => void;
  onDrawn: (iso: string, start: number, end: number) => void;
  /** A press and release on an empty slot, without dragging. `busy`: a popover or draft was open at the press. */
  onTap: (iso: string, start: number, busy: boolean) => void;
  busy: () => boolean;
}

export function attachWeekPointer(body: HTMLElement, host: WeekPointerHost): () => void {
  let suppress = false;
  const onClickCapture = (e: MouseEvent) => {
    if (!suppress) return;
    e.stopPropagation();
    e.preventDefault();
  };
  const doc = body.ownerDocument;
  const flag = (name: string, on: boolean) => doc.body.classList.toggle(name, on);

  const down = (e: PointerEvent) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    const card = target?.closest<HTMLElement>('[data-wk-ev]') ?? null;
    const cell = card ? null : (target?.closest<HTMLElement>('[data-wk-cell]') ?? null);
    if (!card && !cell) return;
    if (cell) e.preventDefault();
    const sx = e.clientX;
    const sy = e.clientY;
    const win = doc.defaultView as Window;
    if (card) {
      const ev = host.event(card.dataset.id as string);
      if (!ev || ev.allDay) return;
      const o = { date: ev.date, start: evStart(ev) };
      const len = evEnd(ev) - evStart(ev);
      let moved = false;
      let cur = { iso: o.date, start: o.start };
      const move = (m: PointerEvent) => {
        const dx = m.clientX - sx;
        const dy = m.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 5) return;
        if (!moved) {
          moved = true;
          flag('orvain-cal-dragging', true);
        }
        let dm: number;
        let iso = o.date;
        if (host.horizontal()) {
          const tr = body.querySelector<HTMLElement>('[data-wk-trk]')?.getBoundingClientRect();
          dm = tr ? snap15((dx / tr.width) * WEEK_HN * 60) : 0;
          const row = [...body.querySelectorAll<HTMLElement>('[data-wk-row]')].find((r) => {
            const b = r.getBoundingClientRect();
            return m.clientY >= b.top && m.clientY < b.bottom;
          });
          if (row) iso = row.dataset.wkRow as string;
        } else {
          dm = snap15((dy / host.hourHeight()) * 60);
          const lane = [...body.querySelectorAll<HTMLElement>('[data-wk-lane]')].find((l) => {
            const b = l.getBoundingClientRect();
            return m.clientX >= b.left - 4 && m.clientX < b.right + 4;
          });
          if (lane) iso = lane.dataset.wkLane as string;
        }
        const start = Math.max(WEEK_H0 * 60, Math.min(WEEK_H1 * 60 - len, o.start + dm));
        cur = { iso, start };
        host.onMoving(ev.id, iso, start);
      };
      const up = () => {
        win.removeEventListener('pointermove', move);
        win.removeEventListener('pointerup', up);
        win.removeEventListener('pointercancel', up);
        flag('orvain-cal-dragging', false);
        host.onMoveEnd(ev.id, cur.iso, cur.start, moved);
        if (moved) {
          suppress = true;
          setTimeout(() => (suppress = false), 0);
        }
      };
      win.addEventListener('pointermove', move);
      win.addEventListener('pointerup', up);
      win.addEventListener('pointercancel', up);
      return;
    }
    const iso = (cell as HTMLElement).dataset.iso as string;
    const horiz = (cell as HTMLElement).hasAttribute('data-wk-h');
    const slotAt = (m: PointerEvent) => {
      if (horiz) {
        const tr = (cell as HTMLElement).parentElement?.getBoundingClientRect();
        if (!tr) return WEEK_H0 * 60;
        return WEEK_H0 * 60 + snap15(Math.max(0, Math.min(1, (m.clientX - tr.left) / tr.width)) * WEEK_HN * 60);
      }
      const lane = body.querySelector<HTMLElement>(`[data-wk-lane="${iso}"]`)?.getBoundingClientRect();
      if (!lane) return WEEK_H0 * 60;
      return WEEK_H0 * 60 + snap15(Math.max(0, Math.min(WEEK_HN * 60, ((m.clientY - lane.top) / host.hourHeight()) * 60)));
    };
    const a0 = slotAt(e);
    const busy0 = host.busy();
    let drew = false;
    let last = { s: a0, e: a0 + 15 };
    const move = (m: PointerEvent) => {
      const dx = m.clientX - sx;
      const dy = m.clientY - sy;
      if (!drew && Math.hypot(dx, dy) < 6) return;
      if (!drew) {
        drew = true;
        flag('orvain-cal-drawing', true);
      }
      const b = slotAt(m);
      const s = Math.min(a0, b);
      last = { s, e: clampSlot(Math.max(a0, b, s + 15)) };
      host.onDrawing(iso, last.s, last.e);
    };
    const up = () => {
      win.removeEventListener('pointermove', move);
      win.removeEventListener('pointerup', up);
      win.removeEventListener('pointercancel', up);
      flag('orvain-cal-drawing', false);
      if (drew) host.onDrawn(iso, last.s, last.e);
      else host.onTap(iso, Math.floor(a0 / 30) * 30, busy0);
    };
    win.addEventListener('pointermove', move);
    win.addEventListener('pointerup', up);
    win.addEventListener('pointercancel', up);
  };
  body.addEventListener('pointerdown', down);
  body.addEventListener('click', onClickCapture, true);
  return () => {
    body.removeEventListener('pointerdown', down);
    body.removeEventListener('click', onClickCapture, true);
  };
}
