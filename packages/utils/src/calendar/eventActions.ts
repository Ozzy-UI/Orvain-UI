import { clockLabel, duplicateEvent, evStart, removeEvent, renameEvent, restoreEvent, type CalEvent, type CalNow } from './model';

export interface EventActionsOptions {
  /** The latest event list (also between two changes in one handler). */
  getEvents: () => CalEvent[];
  setEvents: (events: CalEvent[]) => void;
  now: CalNow;
  /** Shows a toast; `undo` makes it an Undo toast. */
  toast: (message: string, undo?: () => void) => void;
  /** The calendar's `t` (`calendar.month.*` keys). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- the translator's key union differs per framework; the keys used are all `calendar.month.*`
  t: (key: any, params?: any) => string;
  onJoin?: ((event: CalEvent) => void) | undefined;
  onCopyLink?: ((event: CalEvent) => void) | undefined;
  /** Called after a delete (a popover closes itself here). */
  onRemoved?: ((event: CalEvent) => void) | undefined;
}

export interface EventActions {
  duplicate: (event: CalEvent) => void;
  copyLink: (event: CalEvent) => void;
  remove: (event: CalEvent) => void;
  join: (event: CalEvent) => void;
  rename: (event: CalEvent, title: string) => void;
}

/**
 * The event actions every calendar surface shares: duplicate into the next free slot, copy the link, delete and
 * join, each with its toast and Undo. A plain function (no framework hook), so React and Vue call it the same way.
 */
export function useEventActions(o: EventActionsOptions): EventActions {
  return {
    duplicate(e) {
      const r = duplicateEvent(o.getEvents(), e.id, o.now);
      o.setEvents(r.events);
      const copy = r.copy;
      o.toast(
        e.allDay || !copy ? o.t('calendar.month.duplicated', { title: e.title }) : o.t('calendar.month.duplicatedTo', { time: clockLabel(evStart(copy)) }),
        () => {
          if (copy) o.setEvents(o.getEvents().filter((x) => x.id !== copy.id));
        },
      );
    },
    copyLink(e) {
      o.onCopyLink?.(e);
      try {
        void navigator.clipboard?.writeText(String(e.link ?? e.id)).catch(() => {});
      } catch {
        /* no clipboard */
      }
    },
    remove(e) {
      const r = removeEvent(o.getEvents(), e.id);
      o.setEvents(r.events);
      o.onRemoved?.(e);
      const gone = r.event;
      o.toast(o.t('calendar.month.deleted', { title: e.title }), () => {
        if (gone) o.setEvents(restoreEvent(o.getEvents(), gone, r.index));
      });
    },
    join(e) {
      o.onJoin?.(e);
      o.toast(o.t('calendar.month.opening', { where: e.where ?? e.link ?? '' }));
    },
    rename(e, title) {
      o.setEvents(renameEvent(o.getEvents(), e.id, title));
    },
  };
}
