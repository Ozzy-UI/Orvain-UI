import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import { iconCheckCircle, iconCircle, iconCloseCircle, iconStrengthHappy, iconStrengthSad, iconStrengthSmile } from '@orvain/icons';
import type { OrvainMessageKey } from '@orvain/utils';
import { enFormsPasswordStrength } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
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

/** How many of the four bars are filled: `1` red, `2` and `3` amber, `4` green. */
export type PasswordStrengthScore = 0 | 1 | 2 | 3 | 4;

/** One password rule for the `rules` checklist. */
export interface PasswordStrengthRule {
  /** Stable key for the row. */
  id: string;
  /** Visible rule text, e.g. "8 or more characters". */
  label: string;
  /** Whether the rule is met. Wins over `test`. */
  met?: boolean | undefined;
  /** Checked against `value` when `met` is unset. */
  test?: ((value: string) => boolean) | undefined;
}

export interface PasswordStrengthProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Figma "Type" axis. */
  type?: PasswordStrengthType;
  /** Figma "Strength" axis. Drives bar fills + per-criterion glyph state. */
  strength?: PasswordStrengthStrength;
  /** Header text above the criteria list. Figma copy = "Must contain at least;". Default `forms.passwordStrength.header`. */
  header?: string;
  /** Criterion labels. Figma renders 4; pass fewer to hide trailing rows. Ignored when `rules` is set. */
  criteria?: readonly string[];
  /**
   * Per-rule checks: each row shows met / not met from its own `met` flag or its
   * `test(value)`, instead of the `strength` pattern. The bars still follow `strength`.
   */
  rules?: readonly PasswordStrengthRule[] | undefined;
  /** The password the rules' `test` functions check. */
  value?: string | undefined;
  /** Accessible name of the rules list. Default `forms.passwordStrength.requirements` ("Requirements"). */
  listLabel?: string | undefined;
  /** Visually hidden text after a met rule. Default `forms.passwordStrength.met` (", met"). */
  metText?: string | undefined;
  /** Visually hidden text after an unmet rule. Default `forms.passwordStrength.notMet` (", not met"). */
  notMetText?: string | undefined;
  /** Unmet rules show as failed (cross glyph), e.g. once the field is left. */
  invalid?: boolean | undefined;
  /** Verdict text beside the bars, e.g. "Strong"; coloured by `strength`. */
  verdict?: string | undefined;
  /** Code only: fills this many of the four bars (`1` red, `2` and `3` amber, `4` green),
   *  instead of the `strength` pattern. First used by the sign-in blocks. */
  score?: PasswordStrengthScore | undefined;
  /** Code only: lays the `rules` list out in two columns. Default `1`. */
  columns?: 1 | 2 | undefined;
  /** Code only: `md` sets the rules at 14px with a wider icon gap, for forms that read at 14px. Default `sm`. */
  textSize?: 'sm' | 'md' | undefined;
  /** @deprecated Use `textSize` (the same values). */
  size?: 'sm' | 'md' | undefined;
}

type CriterionState = 'idle' | 'success' | 'warning' | 'error';
type BarState = 'idle' | 'success' | 'warning' | 'error';

const SCORE_STATE: Record<PasswordStrengthScore, BarState> = { 0: 'idle', 1: 'error', 2: 'warning', 3: 'warning', 4: 'success' };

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
  error:   styles.stateError,
};

const STATE_SR_KEY = {
  idle:    'forms.passwordStrength.idle',
  success: 'forms.passwordStrength.success',
  warning: 'forms.passwordStrength.warning',
  error:   'forms.passwordStrength.error',
} as const satisfies Record<CriterionState, OrvainMessageKey>;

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
      header: headerProp,
      criteria = [],
      rules,
      value = '',
      listLabel,
      metText,
      notMetText,
      invalid = false,
      verdict,
      score,
      columns = 1,
      textSize,
      size,
      'aria-label': ariaLabelProp,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enFormsPasswordStrength);
    const header = headerProp ?? t('forms.passwordStrength.header');
    const ariaLabel = ariaLabelProp ?? t('forms.passwordStrength.label');
    const showStages = type === 'iconText';
    const barPattern = BAR_PATTERN[strength];
    const criterionPattern = CRITERION_PATTERN[strength];
    const labels = criteria.slice(0, 4);
    const barCount = rules || score !== undefined ? 4 : labels.length;
    const hasVerdict = verdict != null && verdict !== '';
    const ruleMet = (rule: PasswordStrengthRule) => rule.met ?? (rule.test ? rule.test(value) : false);
    const bars = showStages && (
      <ul className={styles.stages} aria-hidden="true">
        {Array.from({ length: barCount }, (_, i) => {
          const state = score !== undefined ? (i < score ? SCORE_STATE[score] : 'idle') : (barPattern[i] ?? 'idle');
          return <li key={i} className={clsx(styles.bar, BAR_STATE_CLASS[state])} data-state={state} />;
        })}
      </ul>
    );

    return (
      <section
        ref={ref}
        role="group"
        aria-label={ariaLabel}
        aria-live="polite"
        className={clsx(styles.root, TYPE_CLASS[type], (textSize ?? size) === 'md' && styles.sizeMd, className)}
        data-type={type}
        data-strength={strength}
        {...rest}
      >
        {hasVerdict ? (
          <div className={styles.meter}>
            {bars}
            <p className={styles.verdict}>{verdict}</p>
          </div>
        ) : (
          bars
        )}

        {header !== '' && <p className={styles.header}>{header}</p>}

        {rules ? (
          <ul className={clsx(styles.conditions, columns === 2 && styles.columns2)} aria-label={listLabel ?? t('forms.passwordStrength.requirements')}>
            {rules.map((rule) => {
              const met = ruleMet(rule);
              const state: CriterionState = met ? 'success' : invalid ? 'error' : 'idle';
              return (
                <li key={rule.id} className={clsx(styles.condition, STATE_CLASS[state])} data-state={state} data-met={met}>
                  {type === 'iconText' ? (
                    <>
                      <CriterionGlyph type={type} state={state} />
                      <span className={styles.label}>{rule.label}</span>
                    </>
                  ) : (
                    <>
                      <span className={styles.label}>{rule.label}</span>
                      <CriterionGlyph type={type} state={state} />
                    </>
                  )}
                  <span className={styles.srOnly}>
                    {met ? (metText ?? t('forms.passwordStrength.met')) : (notMetText ?? t('forms.passwordStrength.notMet'))}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : (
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
                <span className={styles.srOnly}>{`: ${t(STATE_SR_KEY[state])}`}</span>
              </li>
            );
          })}
        </ul>
        )}
      </section>
    );
  },
);

PasswordStrength.displayName = 'PasswordStrength';
