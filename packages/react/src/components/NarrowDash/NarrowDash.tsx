import { Fragment, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/NarrowDash/NarrowDash.module.css';

export interface NarrowDashProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** A text whose en dashes are all drawn narrow ("9:00 – 10:30"). Without it, one dash. */
  text?: string | undefined;
  /** A thin space either side of each dash; a space next to a dash in `text` is taken in. */
  spaced?: boolean | undefined;
  /** Hides the dashes from screen readers; the words either side still read. */
  decorative?: boolean | undefined;
  /** With `text`, only the dashes of a range of figures ("9–5", "$10k–50k") are drawn narrow; other dashes stay as typed. */
  figures?: boolean | undefined;
}

/** Where `text` is cut: every en dash, or (`figures`) one that joins two figures; `spaced` takes in a space either side. */
const dashSplit = (spaced: boolean, figures: boolean) =>
  figures ? (spaced ? /(?<=\d\w*)\s?–\s?(?=\$?\d)/ : /(?<=\d\w*)–(?=\$?\d)/) : spaced ? /\s?–\s?/ : '–';

/**
 * NarrowDash — an en dash drawn narrow. Satoshi draws its en dash as long as an
 * em dash, so a range ("9:00–10:30", "A–Z") gets one squeezed to about half.
 * Give it `text` to draw every dash in a run of text this way.
 */
export function NarrowDash({ text, spaced = false, decorative = false, figures = false, className, ...rest }: NarrowDashProps) {
  const dash = (
    <span className={clsx(styles.root, className)} aria-hidden={decorative || undefined} {...rest}>
      –
    </span>
  );
  const piece = spaced ? (
    <>
      {' '}
      {dash}
      {' '}
    </>
  ) : (
    dash
  );
  if (text === undefined) return piece;
  return (
    <>
      {text.split(dashSplit(spaced, figures)).map((part, i) => (
        <Fragment key={i}>
          {i > 0 ? piece : null}
          {part}
        </Fragment>
      ))}
    </>
  );
}
