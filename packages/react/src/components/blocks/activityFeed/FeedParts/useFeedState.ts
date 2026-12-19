import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FeedEventData } from './types';

export interface FeedEvents {
  onReadChange?: ((id: string, read: boolean) => void) | undefined;
  onMarkAllRead?: (() => void) | undefined;
  onOpenChannel?: ((event: FeedEventData) => void) | undefined;
  onCopyLink?: ((event: FeedEventData) => void) | undefined;
}

const COPY_MS = 1600;

/**
 * The state the event blocks share: which events are read, which copy button
 * shows its check, the ink toast and the screen-reader line. Events come in as
 * data and the state is reported out. Internal to the activity feed blocks.
 */
export function useFeedState(events: readonly FeedEventData[], handlers: FeedEvents) {
  const [read, setRead] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const ev = useRef(handlers);
  ev.current = handlers;
  useEffect(() => () => clearTimeout(timer.current), []);

  const byId = useMemo(() => new Map(events.map((e) => [e.id, e])), [events]);
  const unread = useCallback((id: string) => (id in read ? !read[id] : (byId.get(id)?.unread ?? false)), [read, byId]);
  const unreadCount = events.filter((e) => unread(e.id)).length;

  const setReadState = useCallback((id: string, isRead: boolean) => {
    setRead((r) => ({ ...r, [id]: isRead }));
    ev.current.onReadChange?.(id, isRead);
  }, []);

  return {
    unread,
    unreadCount,
    copied,
    toast,
    announcement,
    say: setAnnouncement,
    /** Puts a message on the toast row (a confirmation that has no button of its own). */
    notify: setToast,
    closeToast: useCallback(() => setToast(null), []),
    markRead(id: string) {
      if (unread(id)) setReadState(id, true);
    },
    markUnread(id: string, label: string) {
      if (!unread(id)) {
        setReadState(id, false);
        setAnnouncement(label);
      }
    },
    markAll(label: string) {
      setRead(Object.fromEntries(events.map((e) => [e.id, true])));
      ev.current.onMarkAllRead?.();
      setAnnouncement(label);
    },
    copy(event: FeedEventData, message: string) {
      try {
        void navigator.clipboard?.writeText(event.link ?? '').catch(() => {});
      } catch {
        /* no clipboard: the check and the toast still confirm */
      }
      setCopied(event.id);
      setToast(message);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), COPY_MS);
      ev.current.onCopyLink?.(event);
    },
    openChannel(event: FeedEventData, message: string) {
      setToast(message);
      ev.current.onOpenChannel?.(event);
    },
  };
}
