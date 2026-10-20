import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import { iconCheckCircle, iconCircle, iconCloseCircle, iconStrengthHappy, iconStrengthSad, iconStrengthSmile } from '@orvain/icons';
import styles from '@orvain/styles/components/PasswordStrength/PasswordStrength.module.css';

/** Figma "Type" axis — Icon + Text vs the four Smiley flavours. */
export type PasswordStrengthType =
  | 'iconText'
  | 'smiley'
  | 'smileyShadow'
  | 'smileyPill'
  | 'smileyShadowPill';

/** Figma "Strength" axis — overall password score. */
export type PasswordStrengthStrength = 'empty' | 'weak' | 'moderate' | 'strong';

export interface PasswordStrengthProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma "Type" axis. */
  type?: PasswordStrengthType;
  /** Figma "Strength" axis. Drives bar fills + per-criterion glyph state. */
  strength?: PasswordStrengthStrength;
  /** Header text above the criteria list. Figma copy = "Must contain at least;". */
  header?: string;
  /** Criterion labels. Figma renders 4; pass fewer to hide trailing rows. */
  criteria?: readonly string[];
}

type CriterionState = 'idle' | 'success' | 'warning' | 'error';
type BarState = 'idle' | 'success' | 'warning';

/* Strength → fixed pattern across the 4 positions. Indexed [0..3]. */
const BAR_PATTERN: Record<PasswordStrengthStrength, readonly BarState[]> = {
  empty:    ['idle',    'idle',    'idle', 'idle'],
  weak:     ['success', 'warning', 'idle', 'idle'],
  moderate: ['success', 'success', 'idle', 'idle'],
  strong:   ['success', 'success', 'success', 'success'],
};

const CRITERION_PATTERN: Record<PasswordStrengthStrength, readonly CriterionState[]> = {
  empty:    ['idle',    'idle',    'idle',  'idle'],
  weak:     ['success', 'warning', 'error', 'error'],
  moderate: ['success', 'success', 'error', 'error'],
  strong:   ['success', 'success', 'success', 'success'],
};

const TYPE_CLASS: Record<PasswordStrengthType, string | undefined> = {
  iconText:          undefined,
  smiley:            styles.typeSmiley,
  smileyShadow:      styles.typeSmileyShadow,
  smileyPill:        styles.typeSmileyPill,
  smileyShadowPill:  styles.typeSmileyShadowPill,
};

const STATE_CLASS: Record<CriterionState, string | undefined> = {
  idle:    styles.stateIdle,
  success: styles.stateSuccess,
  warning: styles.stateWarning,
  error:   styles.stateError,
};

const BAR_STATE_CLASS: Record<BarState, string | undefined> = {
  idle:    styles.stateIdle,
  success: styles.stateSuccess,
  warning: styles.stateWarning,
};

const STATE_SR_TEXT: Record<CriterionState, string> = {
  idle:    'Not yet met',
  success: 'Met',
  warning: 'Met with warning',
  error:   'Not met',
};

/* Icon + Text glyphs are Figma "Icons/check-circle" / "Icons/close-circle"
   (14px, 1px stroke → 24/14 in the 24-unit registry viewBox). Smiley glyphs are
   Figma "Icons/happy" / "Icons/smile" / "Icons/sad" (16px, native 16-unit). */
const ICON_STROKE = 24 / 14;

function CriterionGlyph({
  type,
  state,
}: {
  type: PasswordStrengthType;
  state: CriterionState;
}) {
  if (type === 'iconText') {
    /* error = outlined circle with an X; idle = empty outlined circle (website
       glyph, design-approved); success / warning = filled disc (Figma's check is
       drawn in the disc colour, so it doesn't show). */
    return (
      <span className={styles.iconWrap}>
        {state === 'error' ? (
          <IconBase icon={iconCloseCircle} size={14} strokeWidth={ICON_STROKE} fill="none" />
        ) : state === 'idle' ? (
          <IconBase icon={iconCircle} size={14} strokeWidth={ICON_STROKE} />
        ) : (
          <IconBase icon={iconCheckCircle} size={14} strokeWidth={ICON_STROKE} />
        )}
      </span>
    );
  }

  /* Smiley types: idle/error → sad; success → happy; warning → smile. */
  const name =
    state === 'success' ? iconStrengthHappy : state === 'warning' ? iconStrengthSmile : iconStrengthSad;

  return (
    <span className={styles.smileyWrap}>
      <IconBase icon={name} size={16} />
    </span>
  );
}

export const PasswordStrength = forwardRef<HTMLDivElement, PasswordStrengthProps>(
  (
    {
      type = 'iconText',
      strength = 'empty',
      header = 'Must contain at least;',
      criteria = [],
      'aria-label': ariaLabel = 'Password requirements',
      className,
      ...rest
    },
    ref,
  ) => {
    const showStages = type === 'iconText';
    const barPattern = BAR_PATTERN[strength];
    const criterionPattern = CRITERION_PATTERN[strength];
    const labels = criteria.slice(0, 4);

    return (
      <section
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        aria-live="polite"
        className={clsx(styles.root, TYPE_CLASS[type], className)}
        data-type={type}
        data-strength={strength}
        {...rest}
      >
        {showStages && (
          <ul className={styles.stages} aria-hidden="true">
            {labels.map((_, i) => {
              const state = barPattern[i] ?? 'idle';
              return (
                <li
                  key={i}
                  className={clsx(styles.bar, BAR_STATE_CLASS[state])}
                  data-state={state}
                />
              );
            })}
          </ul>
        )}

        <p className={styles.header}>{header}</p>

        <ul className={styles.conditions}>
          {labels.map((label, i) => {
            const state = criterionPattern[i] ?? 'idle';
            return (
              <li
                key={i}
                className={clsx(styles.condition, STATE_CLASS[state])}
                data-state={state}
              >
                {type === 'iconText' ? (
                  <>
                    <CriterionGlyph type={type} state={state} />
                    <span className={styles.label}>{label}</span>
                  </>
                ) : (
                  <>
                    <span className={styles.label}>{label}</span>
                    <CriterionGlyph type={type} state={state} />
                  </>
                )}
                <span className={styles.srOnly}>{`: ${STATE_SR_TEXT[state]}`}</span>
              </li>
            );
          })}
        </ul>
      </section>
    );
  },
);

PasswordStrength.displayName = 'PasswordStrength';
