import { Fragment } from 'react';
import { iconArrowRight } from '@orvain/icons';
import type { FeedSeg } from '@orvain/utils';
import { IconBase } from '../../../Icon/IconBase';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';
import { NarrowDash } from '../../../NarrowDash';

export interface FeedSentenceProps {
  segs: readonly FeedSeg[];
}

/** A feed sentence: text with bold names, a brand-free channel name, the new name of a rename, the old one struck through. Internal to the activity feed blocks. */
export function FeedSentence({ segs }: FeedSentenceProps) {
  return (
    <>
      {segs.map((s, i) => {
        if (typeof s === 'string') return <Fragment key={i}>{s.includes('–') ? <NarrowDash text={s} /> : s}</Fragment>;
        if ('b' in s) return <b key={i}>{s.b}</b>;
        if ('ch' in s) return <span key={i} className={styles.ch}>{s.ch}</span>;
        if ('rn' in s) return <span key={i} className={styles.rn}>{s.rn}</span>;
        if ('del' in s) return <span key={i} className={styles.del}>{s.del}</span>;
        if ('q' in s) return <span key={i} className={styles.q}>{s.q}</span>;
        return (
          <span key={i} className={styles.to} aria-hidden="true">
            <IconBase icon={iconArrowRight} size={14} />
          </span>
        );
      })}
    </>
  );
}
