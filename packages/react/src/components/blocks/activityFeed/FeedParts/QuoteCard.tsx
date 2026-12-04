import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { FeedToast } from './FeedToast';
import type { QuoteToast } from './useQuoteState';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface QuoteCardProps {
  toast: QuoteToast | null;
  onToastDone: () => void;
  announcement: string;
  className?: string | undefined;
  children: ReactNode;
}

/** The white card of a quoted entry: the content, the ink toast and the screen-reader line. Internal to the activity feed blocks. */
export function QuoteCard({ toast, onToastDone, announcement, className, children }: QuoteCardProps) {
  return (
    <section className={clsx(parts.root, styles.quoteCard, className)} style={{ ['--lists-width' as string]: '750px' }}>
      <div className={parts.card}>
        {children}
        {toast ? <FeedToast message={toast.message} icon={toast.icon} actions={toast.actions} ms={toast.ms} onDone={onToastDone} /> : null}
        <VisuallyHidden as="span" live>
          {announcement}
        </VisuallyHidden>
      </div>
    </section>
  );
}
