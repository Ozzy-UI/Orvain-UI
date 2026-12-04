import { highlightParts } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import { Highlight } from '../../../Highlight';
import { NarrowDash } from '../../../NarrowDash';

export interface CmTextProps {
  title: string;
  meta?: string | undefined;
  query: string;
}

/** A row's title (the match in bold) and its muted line. */
export function CmText({ title, meta, query }: CmTextProps) {
  return (
    <span className={styles.t}>
      <span className={styles.nm}>
        {highlightParts(title, query).map((p, i) =>
          p.match ? (
            <Highlight key={i} tone="strong">
              {p.text}
            </Highlight>
          ) : (
            <span key={i}>{p.text}</span>
          ),
        )}
      </span>
      {meta ? (
        <span className={styles.m}>
          <NarrowDash text={meta} spaced decorative />
        </span>
      ) : null}
    </span>
  );
}
