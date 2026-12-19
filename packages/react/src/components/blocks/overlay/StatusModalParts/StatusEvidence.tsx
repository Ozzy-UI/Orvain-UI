import { useEffect, useState } from 'react';
import { clsx } from 'clsx';
import { SegmentedProgress } from '../../../SegmentedProgress';
import { IconTile } from '../../../IconTile';
import { Tag } from '../../../Tag';
import type { IconTileIntent } from '../../../IconTile';
import type { StatusEvidence as Evidence, StatusKey } from '@orvain/utils';
import { STATUS_ICON } from './icons';
import styles from '@orvain/styles/components/blocks/overlay/StatusModalBlock/StatusModalBlock.module.css';

/** Stakes look: the panel above the title that draws the fact the sentence is about. */
export interface StatusEvidenceProps {
  status: StatusKey;
  evidence: Evidence;
}

/** One segment per seat in use; the ones over the limit are failed. */
/** Information is neutral: no brand colour in a notice. */
const TILE_INTENT: Record<StatusKey, IconTileIntent> = { error: 'error', warning: 'warning', success: 'success', info: 'neutral' };

const seats = (used: number, limit: number) => Array.from({ length: used }, (_, i) => ({ key: String(i), status: i >= limit ? ('failed' as const) : ('done' as const) }));

export function StatusEvidence({ status, evidence }: StatusEvidenceProps) {
  // The version rolls after the first paint.
  const [go, setGo] = useState(false);
  useEffect(() => {
    if (evidence.kind !== 'roll') return;
    let b = 0;
    const a = requestAnimationFrame(() => {
      b = requestAnimationFrame(() => setGo(true));
    });
    return () => {
      cancelAnimationFrame(a);
      cancelAnimationFrame(b);
    };
  }, [evidence.kind]);

  const head = (big: React.ReactNode, name?: string) => (
    <div className={styles.evTop}>
      <IconTile icon={STATUS_ICON[status]} appearance="tone" intent={TILE_INTENT[status]} size={32} shape="rounded" />
      <span className={styles.evK}>{evidence.label}</span>
      <span className={styles.big} role={name ? "img" : undefined} aria-label={name}>
        {big}
      </span>
    </div>
  );

  let inner: React.ReactNode;
  if (evidence.kind === 'meter') {
    inner = (
      <>
        {head(
          <>
            {evidence.used}
            <small>/ {evidence.limit}</small>
          </>,
        )}
        <SegmentedProgress
          className={styles.meter}
          aria-hidden="true"
          segments={seats(evidence.used, evidence.limit)}
        />
        <div className={styles.mlbl}>
          <span>{evidence.leftNote}</span>
          <span className={styles.mOver}>{evidence.rightNote}</span>
        </div>
      </>
    );
  } else if (evidence.kind === 'chips') {
    inner = (
      <>
        {head(
          <>
            {evidence.count}
            <small>{evidence.unit}</small>
          </>,
        )}
        <div className={styles.chips}>
          {evidence.chips.map((c) => (
            <Tag key={c} size="sm">{c}</Tag>
          ))}
          <Tag size="sm" tone="neutral" className={styles.chipMore}>{evidence.more}</Tag>
        </div>
      </>
    );
  } else if (evidence.kind === 'roll') {
    inner = (
      <>
        {head(
          <>
            {evidence.prefix}
            <span className={clsx(styles.roll, go && styles.rollGo)} aria-hidden="true">
              <span>
                <b>{evidence.from}</b>
                <b>{evidence.to}</b>
              </span>
            </span>
          </>,
          evidence.name,
        )}
        <div className={styles.mlbl}>
          <span>{evidence.leftNote}</span>
          <span>{evidence.rightNote}</span>
        </div>
      </>
    );
  } else {
    const pct = (n: number) => `${(n / evidence.span) * 100}%`;
    inner = (
      <>
        {head(
          <>
            {evidence.value}
            <small>{evidence.unit}</small>
          </>,
        )}
        <div className={styles.tbar} role="img" aria-label={evidence.name}>
          {[0.25, 0.5, 0.75].map((p) => (
            <span key={p} className={styles.tk} style={{ left: `${p * 100}%` }} />
          ))}
          <span className={styles.win} style={{ left: pct(evidence.start), width: pct(evidence.length) }} />
        </div>
        <div className={styles.tticks} aria-hidden="true">
          {evidence.ticks.map((tick) => (
            <span key={tick}>{tick}</span>
          ))}
        </div>
      </>
    );
  }
  return (
    <div className={styles.ev} data-status={status}>
      {inner}
    </div>
  );
}
