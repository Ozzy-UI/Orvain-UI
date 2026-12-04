import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconCheckDouble } from '@orvain/icons';
import { enDataActivityFeed } from '@orvain/utils';
import { Badge } from '../../../Badge';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { useMessages } from '../../../../internal/useMessages';
import { ListToast } from '../../lists/ListParts/ListToast';
import { RollText } from '../../../RollText';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface FeedShellProps {
  title: string;
  subtitle?: string | undefined;
  /** Shows the rolling "n new" pill when set. */
  unreadCount?: number | undefined;
  /** Shows Mark all read next to the pill. */
  markAll?: boolean | undefined;
  onMarkAllRead?: (() => void) | undefined;
  /** The ink toast at the foot of the card. */
  toast?: string | null | undefined;
  onToastDone?: (() => void) | undefined;
  /** The screen-reader line. */
  announcement?: string | undefined;
  /** The widest the card grows. */
  maxWidth?: number | undefined;
  className?: string | undefined;
  children: ReactNode;
}

/** The white card of the activity feed blocks: header (title, line, unread pill, Mark all read), the feed, the toast. Internal. */
export function FeedShell({ title, subtitle, unreadCount, markAll = false, onMarkAllRead, toast = null, onToastDone, announcement = '', maxWidth = 660, className, children }: FeedShellProps) {
  const t = useMessages(enDataActivityFeed);
  return (
    <section className={clsx(parts.root, className)} style={{ ['--lists-width' as string]: `${maxWidth}px` }}>
      <div className={parts.card}>
        <div className={parts.hd}>
          <span className={parts.hdText}>
            <h3 className={parts.hdTitle}>{title}</h3>
            {subtitle ? <p className={parts.hdLine}>{subtitle}</p> : null}
          </span>
          {unreadCount != null ? (
            <span className={parts.headEnd}>
              <Badge type="withDot" appearance="soft" intent={unreadCount > 0 ? 'brand' : 'neutral'} size="xs" pill label={<RollText look="digits" className={parts.roll} value={unreadCount > 0 ? t('data.activityFeed.newCount', { count: unreadCount }) : t('data.activityFeed.allRead')} />} />
              {markAll ? (
                <FlatButton variant="tertiary" intent="neutral" size="xs" pill disabled={unreadCount === 0} rightIcon={false} swapLeftIcon={<IconBase icon={iconCheckDouble} size={15} />} onClick={onMarkAllRead}>
                  {t('data.activityFeed.markAllRead')}
                </FlatButton>
              ) : null}
            </span>
          ) : null}
        </div>
        {children}
        {toast ? <ListToast message={toast} onDone={onToastDone ?? (() => {})} /> : null}
        <VisuallyHidden as="span" live>
          {announcement}
        </VisuallyHidden>
      </div>
    </section>
  );
}
