import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconCheckDouble } from '@orvain/icons';
import { enDataActivityFeed } from '@orvain/utils';
import { Badge } from '../../../Badge';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { FeedEmpty } from './FeedEmpty';
import type { FeedBlockState } from './types';
import { useMessages } from '../../../../internal/useMessages';
import { FeedToast } from './FeedToast';
import { Skeleton } from '../../../Skeleton';
import { RollText } from '../../../RollText';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface FeedShellProps {
  title: string;
  subtitle?: string | undefined;
  /** Shows the rolling "n new" pill when set. */
  unreadCount?: number | undefined;
  /** Shows Mark all read next to the pill. */
  markAll?: boolean | undefined;
  onMarkAllRead?: (() => void) | undefined;
  /** The ink toast in a reserved row at the foot of the card. */
  toast?: string | null | undefined;
  onToastDone?: (() => void) | undefined;
  /** The screen-reader line. */
  announcement?: string | undefined;
  /** `loading` (Skeleton rows), `empty`, `error` (with Try again) replace the feed. Default `ready`. */
  state?: FeedBlockState | undefined;
  /** The Try again button of the error look. */
  onRetry?: (() => void) | undefined;
  className?: string | undefined;
  children: ReactNode;
}

/** The white card of the activity feed blocks: header (title, line, unread pill, Mark all read), the feed, the toast. Internal. */
export function FeedShell({ title, subtitle, unreadCount, markAll = false, onMarkAllRead, toast = null, onToastDone, announcement = '', state = 'ready', onRetry, className, children }: FeedShellProps) {
  const t = useMessages(enDataActivityFeed);
  return (
    <section className={clsx(parts.root, styles.feedShell, className)}>
      <div className={clsx(parts.card, styles.edge)}>
        <div className={clsx(parts.hd, styles.feedHd)}>
          <span className={parts.hdText}>
            <h3 className={parts.hdTitle}>{title}</h3>
            {subtitle ? <p className={parts.hdLine}>{subtitle}</p> : null}
          </span>
          {unreadCount != null && state === 'ready' ? (
            <span className={parts.headEnd}>
              <Badge appearance="soft" intent={unreadCount > 0 ? 'brand' : 'neutral'} size="xs" pill label={<RollText look="digits" className={parts.roll} value={unreadCount > 0 ? t('data.activityFeed.newCount', { count: unreadCount }) : t('data.activityFeed.allRead')} />} />
              {markAll ? (
                <FlatButton variant="tertiary" intent="neutral" size="xs" pill softDisabled={unreadCount === 0} rightIcon={false} swapLeftIcon={<IconBase icon={iconCheckDouble} size={15} />} onClick={unreadCount === 0 ? undefined : onMarkAllRead}>
                  {t('data.activityFeed.markAllRead')}
                </FlatButton>
              ) : null}
            </span>
          ) : unreadCount != null && state === 'loading' ? (
            <span className={parts.headEnd} aria-hidden="true">
              <Skeleton shape="rect" width="calc(var(--orvain-global-spacing-16) * 1px)" height="calc(var(--orvain-global-spacing-5) * 1px)" />
            </span>
          ) : null}
        </div>
        {state === 'ready' ? children : <FeedEmpty state={state} onRetry={onRetry} />}
        {toast ? <FeedToast message={toast} onDone={onToastDone ?? (() => {})} /> : null}
        <VisuallyHidden as="span" live>
          {announcement}
        </VisuallyHidden>
      </div>
    </section>
  );
}
