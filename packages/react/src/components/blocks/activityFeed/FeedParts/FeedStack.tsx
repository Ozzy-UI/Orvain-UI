import { useId, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { enDataActivityFeed, feedNames, feedPeople, feedRange, feedSummary } from '@orvain/utils';
import { AvatarGroup } from '../../../AvatarGroup';
import { Badge } from '../../../Badge';
import { DisclosureRow } from '../../../DisclosureRow';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';
import type { FeedEventData } from './types';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';
import { NarrowDash } from '../../../NarrowDash';
import { Fold } from '../../../Fold';

export interface FeedStackProps {
  id: string;
  events: FeedEventData[];
  summary: string;
  /** How many of its events are unread: the brand pill (gone at zero). */
  unread: number;
  open: boolean;
  /** Events that arrived after the first paint: their face pops in. */
  arriving: ReadonlySet<string>;
  onToggle: () => void;
  /** The rows, drawn by the block with `FeedEventRow`. */
  children: ReactNode;
}

/**
 * A run of changes folded into one grey stack: the people as overlapping faces,
 * "Ava, Mia and Tom · 5 changes" (the figure rolls), a muted summary with the
 * time span, a count pill of what is unread, all on one flat grey card (no layers, no shadow).
 * Opening it fans the rows out with a short stagger. The head is one tab stop
 * with `aria-expanded`. Internal to the activity feed blocks.
 */
export function FeedStack({ id, events, summary, unread, open, arriving, onToggle, children }: FeedStackProps) {
  const t = useMessages(enDataActivityFeed);
  const uid = useId();
  const people = feedPeople(events);
  const faces: { actor: string; face: string; fresh: boolean }[] = [];
  for (const e of events) {
    const face = e.actorFace ?? e.lead.face;
    if (e.actor && face && !faces.some((f) => f.actor === e.actor)) faces.push({ actor: e.actor, face, fresh: arriving.has(e.id) });
  }
  return (
    <div className={clsx(parts.stack, styles.stackBlock, open && parts.open)} data-stack={id}>
      <DisclosureRow
        className={clsx(parts.irow, parts.stackHead, styles.stackRow)}
        look="plain"
        data-nav=""
        open={open}
        onOpenChange={onToggle}
        controls={`${uid}-k`}
        leading={
          <AvatarGroup
            className={styles.avs}
            size={28}
            overlap={10}
            ring
            showMore={false}
            avatars={faces.slice(0, 3).map((f) => ({ id: f.actor, variant: 'memoji', src: f.face, alt: '', ...(f.fresh ? { className: styles.avPop } : {}) }))}
            aria-hidden="true"
          />
        }
        title={
          <span className={clsx(parts.t1, styles.stackLine)}>
            <b>{feedNames(people, t('data.activityFeed.and'), t('data.activityFeed.others'))}</b> · <RollText look="digits" className={parts.roll} value={t('data.activityFeed.changes', { count: events.length })} />
          </span>
        }
        description={
          <span className={clsx(parts.t2, styles.stackLine, styles.stackSub)}>
            {feedSummary(summary, events.length)} · <span className={styles.range}><NarrowDash text={feedRange(events.map((e) => e.at))} /></span>
          </span>
        }
        trailing={
          unread > 0 ? (
            <Badge type="numberOnly" intent="brand" appearance="fill" size="2xs" pill aria-label={t('data.activityFeed.newCount', { count: unread })} label={<RollText look="digits" className={parts.roll} value={String(unread)} />} />
          ) : null
        }
      />
      <Fold id={`${uid}-k`} open={open} className={parts.kids}>
        <div className={parts.kidsIn} role="group" aria-label={t('data.activityFeed.changes', { count: events.length })}>
          {children}
        </div>
      </Fold>
    </div>
  );
}
