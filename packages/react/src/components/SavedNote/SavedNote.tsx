import { forwardRef, useEffect, useState, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconCheck } from '@orvain/icons';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/SavedNote/SavedNote.module.css';
import { motionMs } from '@orvain/utils';
const PHASE_MS = 1500;

/** `tick` (default): the quiet green tick and word. `chip`: a raised pill
 *  under a field that says what was set ("Location set to **Lisbon**"), with
 *  room for one action such as Undo. `dot`: a 7px status dot and the word in
 *  the text style around it (a settings footer, a form header, an editor's
 *  status bar); while `saving` the dot greys and breathes. */
export type SavedNoteVariant = 'tick' | 'chip' | 'dot';

export interface SavedNoteProps {
  /** The words beside the mark, for example "Saved". In a `chip` a `<b>` in
   *  it (the thing that was set) takes the primary ink. */
  label: ReactNode;
  /** The "Saving…" step: the mark turns into a grey dot that breathes and
   *  `savingLabel` (when given) replaces `label`. Default false. */
  saving?: boolean | undefined;
  /** The words while `saving`, for example "Saving…". */
  savingLabel?: string | undefined;
  /** Fades out after a moment and then leaves the page. Default false. */
  autoHide?: boolean | undefined;
  /** Default `tick`. */
  variant?: SavedNoteVariant | undefined;
  /** A control after the words, for example an Undo button. */
  action?: ReactNode;
  /** `chip` only: plays the chip's way out (a fade); remove it afterwards. */
  leaving?: boolean | undefined;
  /** For example `status`, so the change is announced. */
  role?: string | undefined;
  /** Announces the words when they change (a polite live region on the words
   *  only, so an action beside them is not part of it). */
  live?: boolean | undefined;
  className?: string | undefined;
}

/**
 * SavedNote — the quiet "Saved" note that settles beside a heading or a row
 * after a change is stored. With `autoHide` it fades and leaves by itself.
 * `saving` shows the step before it; `action` holds an Undo. The `chip`
 * variant raises it into a pill, `dot` draws a status dot.
 */
export const SavedNote = forwardRef<HTMLSpanElement, SavedNoteProps>(function SavedNote(
  { label, saving = false, savingLabel, autoHide = false, variant = 'tick', action, leaving = false, role, live = false, className },
  ref,
) {
  const [phase, setPhase] = useState<'in' | 'out' | 'gone'>('in');
  useEffect(() => {
    if (!autoHide) return;
    const a = setTimeout(() => setPhase('out'), PHASE_MS);
    const b = setTimeout(() => setPhase('gone'), PHASE_MS + motionMs(undefined, 'slowest'));
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [autoHide]);
  if (phase === 'gone') return null;
  const chip = variant === 'chip';
  const dot = variant === 'dot';
  const words = saving && savingLabel !== undefined ? savingLabel : label;
  return (
    <span
      ref={ref}
      role={role}
      className={clsx(dot ? styles.dot : styles.root, chip && styles.chip, saving && styles.saving, phase === 'out' && styles.out, chip && leaving && styles.leaving, className)}
    >
      {dot || saving ? <i className={styles.mark} aria-hidden="true" /> : <IconBase icon={iconCheck} aria-hidden="true" />}
      {chip || dot || live || action != null ? (
        <span className={chip ? styles.msg : undefined} aria-live={live ? 'polite' : undefined}>
          {words}
        </span>
      ) : (
        words
      )}
      {action}
    </span>
  );
});
