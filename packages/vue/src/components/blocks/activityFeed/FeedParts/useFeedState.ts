import { computed, onBeforeUnmount, ref } from 'vue';
import type { FeedEventData } from './types';

export interface FeedEvents {
  onReadChange?: (id: string, read: boolean) => void;
  onMarkAllRead?: () => void;
  onOpenChannel?: (event: FeedEventData) => void;
  onCopyLink?: (event: FeedEventData) => void;
}

const COPY_MS = 1600;

/**
 * The state the event blocks share: which events are read, which copy button
 * shows its check, the ink toast and the screen-reader line. Events come in as
 * data and the state is reported out. Internal to the activity feed blocks.
 */
export function useFeedState(events: () => readonly FeedEventData[], handlers: FeedEvents) {
  const read = ref<Record<string, boolean>>({});
  const copied = ref<string | null>(null);
  const toast = ref<string | null>(null);
  const announcement = ref('');
  let timer: ReturnType<typeof setTimeout> | undefined;
  onBeforeUnmount(() => clearTimeout(timer));

  const byId = computed(() => new Map(events().map((e) => [e.id, e])));
  const unread = (id: string) => (id in read.value ? !read.value[id] : (byId.value.get(id)?.unread ?? false));
  const unreadCount = computed(() => events().filter((e) => unread(e.id)).length);
  const setReadState = (id: string, isRead: boolean) => {
    read.value = { ...read.value, [id]: isRead };
    handlers.onReadChange?.(id, isRead);
  };

  return {
    unread,
    unreadCount,
    copied,
    toast,
    announcement,
    say: (m: string) => {
      announcement.value = m;
    },
    /** Puts a message on the toast row (a confirmation that has no button of its own). */
    notify: (m: string) => {
      toast.value = m;
    },
    closeToast: () => {
      toast.value = null;
    },
    markRead(id: string) {
      if (unread(id)) setReadState(id, true);
    },
    markUnread(id: string, label: string) {
      if (!unread(id)) {
        setReadState(id, false);
        announcement.value = label;
      }
    },
    markAll(label: string) {
      read.value = Object.fromEntries(events().map((e) => [e.id, true]));
      handlers.onMarkAllRead?.();
      announcement.value = label;
    },
    copy(event: FeedEventData, message: string) {
      try {
        void navigator.clipboard?.writeText(event.link ?? '').catch(() => {});
      } catch {
        /* no clipboard: the check and the toast still confirm */
      }
      copied.value = event.id;
      toast.value = message;
      clearTimeout(timer);
      timer = setTimeout(() => {
        copied.value = null;
      }, COPY_MS);
      handlers.onCopyLink?.(event);
    },
    openChannel(event: FeedEventData, message: string) {
      toast.value = message;
      handlers.onOpenChannel?.(event);
    },
  };
}
