import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { AiMark, type AiMarkState } from '../../../AiMark';
import { AiShimmerText } from '../../../AiShimmerText';
import { FlatButton } from '../../../FlatButton';
import { Text } from '../../../Text';
import { aiModelTint, type AiModelTintSource } from '../AiModelMark';
import styles from '@orvain/styles/components/blocks/ai/AiAnswerHead/AiAnswerHead.module.css';

const STAR: Record<string, AiMarkState> = {
  // working things out
  working: 'thinking',
  thinking: 'thinking',
  searching: 'thinking',
  reading: 'thinking',
  checking: 'thinking',
  rechecking: 'thinking',
  applying: 'thinking',
  adding: 'thinking',
  revising: 'thinking',
  running: 'thinking',
  stopping: 'thinking',
  // putting the answer on the page
  writing: 'responding',
  rendering: 'responding',
  streaming: 'responding',
  responding: 'responding',
  building: 'responding',
  editing: 'responding',
  // finished
  done: 'done',
  applied: 'done',
  added: 'done',
  ready: 'done',
  review: 'done',
  draft: 'done',
  kept: 'done',
  // needs the person
  waiting: 'waiting',
  needs: 'waiting',
  yours: 'waiting',
  blocked: 'waiting',
  // listening
  listening: 'listening',
};

/**
 * aiStarState — the one status to Star state map. Working words (`thinking`,
 * `searching`, `reading`, `checking`, `applying`...) think; writing words
 * (`writing`, `rendering`, `streaming`...) respond; `done`, `applied`, `review`,
 * `ready` close the eyes; `waiting` / `needs` look out with the warm dot;
 * `listening` listens. Anything else (`idle`, `empty`, `failed`, `stopped`,
 * `paused`) rests.
 */
export function aiStarState(status: string | null | undefined): AiMarkState {
  return (status && STAR[status]) || 'idle';
}

export interface AiAnswerHeadProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The block's status word; `aiStarState(status)` picks the Star's state. */
  status?: string | undefined;
  /** The Star's state when the status map is not the one you want. */
  state?: AiMarkState | undefined;
  /** The Star in a model's colour (a tint or a model). Default `sky`. */
  model?: AiModelTintSource;
  /** Star size. Default `sm`. */
  size?: 'xsm' | 'sm' | undefined;
  /** The status line ("Searching the web", "Read 6 sites"). */
  label: ReactNode;
  /** The line shimmers while the assistant works. Default: while the Star thinks or responds. */
  working?: boolean | undefined;
  /** After the line, quieter: a count, a time, an AiSourceStack. */
  meta?: ReactNode;
  /** Makes the line a disclosure toggle (a tertiary pill button with a chevron). Gets no toggle without it. */
  onToggle?: (() => void) | undefined;
  /** With `onToggle`: whether the panel it controls is open (turns the chevron, sets `aria-expanded`). */
  open?: boolean | undefined;
  /** With `onToggle`: the id of the panel it controls. */
  controls?: string | undefined;
  /** With `onToggle`: not pressable now (the answer is still being written). The look stays. */
  toggleDisabled?: boolean | undefined;
}

/**
 * AiAnswerHead — the head of an assistant answer: the Star (its state from
 * `status`), the status line (AiShimmerText while it works), an optional
 * `meta`, and an optional disclosure toggle for the panel below. The shared
 * row of the answer cards: search, tool calls, run controls, model usage...
 */
export const AiAnswerHead = forwardRef<HTMLDivElement, AiAnswerHeadProps>(
  ({ status, state, model, size = 'sm', label, working, meta, onToggle, open = false, controls, toggleDisabled = false, className, ...rest }, ref) => {
    const star = state ?? aiStarState(status);
    const shimmer = working ?? (star === 'thinking' || star === 'responding');
    const text = (
      <>
        <Text as="span" variant="body" size={14} tone="secondary" className={styles.label}>
          <AiShimmerText active={shimmer}>{label}</AiShimmerText>
        </Text>
        {meta != null && (
          <Text as="span" variant="caption" size={12} className={styles.meta}>
            {meta}
          </Text>
        )}
      </>
    );
    return (
      <div ref={ref} className={clsx(styles.root, className)} data-status={status} data-state={star} {...rest}>
        <AiMark appearance="star" shape="round" size={size} state={star} tint={aiModelTint(model)} />
        {onToggle ? (
          <FlatButton
            className={styles.toggle}
            variant="tertiary"
            intent="neutral"
            size="xs"
            pill
            leftIcon={false}
            chevron
            expanded={open}
            aria-controls={controls}
            disabled={toggleDisabled}
            onClick={onToggle}
          >
            <span className={styles.line}>{text}</span>
          </FlatButton>
        ) : (
          <span className={styles.line}>{text}</span>
        )}
      </div>
    );
  },
);
AiAnswerHead.displayName = 'AiAnswerHead';
