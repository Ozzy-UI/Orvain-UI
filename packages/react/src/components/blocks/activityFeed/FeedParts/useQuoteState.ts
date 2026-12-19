import { useCallback, useEffect, useRef, useState } from 'react';
import type { IconSource } from '@orvain/icons';
import type { FeedToastAction } from './FeedToast';
const COPIED_MS = 1600;

export interface QuoteToast {
  message: string;
  icon?: IconSource | undefined;
  actions?: FeedToastAction[] | undefined;
  ms?: number | undefined;
}

/**
 * What the quoted-entry blocks share: the copy check, the ink toast with its actions
 * and the screen-reader line. Internal to the activity feed blocks.
 */
export function useQuoteState() {
  const [toast, setToast] = useState<QuoteToast | null>(null);
  const [copied, setCopied] = useState(false);
  const [announcement, say] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return {
    toast,
    copied,
    announcement,
    say,
    show: (spec: QuoteToast) => setToast(spec),
    closeToast: useCallback(() => setToast(null), []),
    copy(link: string | undefined, message: string) {
      try {
        void navigator.clipboard?.writeText(link ?? '').catch(() => {});
      } catch {
        /* no clipboard: the check and the toast still confirm */
      }
      setCopied(true);
      setToast({ message, ms: 1800 });
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), COPIED_MS);
    },
  };
}
