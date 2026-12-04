<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconCheckCircle, iconCircle, iconCloseCircle, iconStrengthHappy, iconStrengthSad, iconStrengthSmile } from '@orvain/icons';
import type { OrvainMessageKey } from '@orvain/utils';
import { enFormsPasswordStrength } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/PasswordStrength/PasswordStrength.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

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

export interface PasswordStrengthProps {
  /** Figma "Type" axis. */
  type?: PasswordStrengthType;
  /** Figma "Strength" axis. Drives bar fills + per-criterion glyph state. */
  strength?: PasswordStrengthStrength;
  /** Header text above the criteria list. Default `forms.passwordStrength.header` ("Must contain at least;"). */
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

const props = withDefaults(defineProps<PasswordStrengthProps>(), {
  criteria: () => [],
  type: 'iconText',
  strength: 'empty',
  header: undefined,
  rules: undefined,
  value: '',
  listLabel: undefined,
  metText: undefined,
  notMetText: undefined,
  invalid: false,
  verdict: undefined,
  score: undefined,
  columns: 1,
  textSize: undefined,
  size: undefined,
});
const t = useMessages(enFormsPasswordStrength);
const { ariaLabel } = useAriaLabel(() => t('forms.passwordStrength.label'));
const headerText = computed(() => props.header ?? t('forms.passwordStrength.header'));

type CriterionState = 'idle' | 'success' | 'warning' | 'error';
type BarState = 'idle' | 'success' | 'warning' | 'error';

const SCORE_STATE: Record<PasswordStrengthScore, BarState> = { 0: 'idle', 1: 'error', 2: 'warning', 3: 'warning', 4: 'success' };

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
  iconText:         undefined,
  smiley:           styles.typeSmiley,
  smileyShadow:     styles.typeSmileyShadow,
  smileyPill:       styles.typeSmileyPill,
  smileyShadowPill: styles.typeSmileyShadowPill,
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

const labels = computed(() => props.criteria.slice(0, 4));
const barCount = computed(() => (props.rules || props.score !== undefined ? 4 : labels.value.length));
const hasVerdict = computed(() => props.verdict != null && props.verdict !== '');
const ruleRows = computed(() =>
  (props.rules ?? []).map((rule) => {
    const met = rule.met ?? (rule.test ? rule.test(props.value) : false);
    const state: CriterionState = met ? 'success' : props.invalid ? 'error' : 'idle';
    return { rule, met, state };
  }),
);
const showStages = computed(() => props.type === 'iconText');
const barPattern = computed(() => BAR_PATTERN[props.strength]);
const criterionPattern = computed(() => CRITERION_PATTERN[props.strength]);

const rootClass = computed(() => clsx(styles.root, TYPE_CLASS[props.type], (props.textSize ?? props.size) === 'md' && styles.sizeMd));

function criterionStateAt(i: number): CriterionState {
  return criterionPattern.value[i] ?? 'idle';
}
function barStateAt(i: number): BarState {
  if (props.score !== undefined) return i < props.score ? SCORE_STATE[props.score] : 'idle';
  return barPattern.value[i] ?? 'idle';
}

/* Icon + Text glyphs are Figma "Icons/check-circle" / "Icons/close-circle"
   (14px, 1px stroke → 24/14 in the 24-unit registry viewBox). Smiley glyphs are
   Figma "Icons/happy" / "Icons/smile" / "Icons/sad" (16px, native 16-unit). */
const ICON_STROKE = 24 / 14;

function smileyName(state: CriterionState) {
  return state === 'success'
    ? iconStrengthHappy
    : state === 'warning'
      ? iconStrengthSmile
      : iconStrengthSad;
}
</script>

<template>
  <section
    role="group"
    :aria-label="ariaLabel"
    aria-live="polite"
    :class="rootClass"
    :data-type="type"
    :data-strength="strength"
  >
    <div v-if="hasVerdict" :class="styles.meter">
      <ul v-if="showStages" :class="styles.stages" aria-hidden="true">
        <li
          v-for="i in barCount"
          :key="i"
          :class="[styles.bar, BAR_STATE_CLASS[barStateAt(i - 1)]]"
          :data-state="barStateAt(i - 1)"
        />
      </ul>
      <p :class="styles.verdict">{{ verdict }}</p>
    </div>
    <ul v-else-if="showStages" :class="styles.stages" aria-hidden="true">
      <li
        v-for="i in barCount"
        :key="i"
        :class="[styles.bar, BAR_STATE_CLASS[barStateAt(i - 1)]]"
        :data-state="barStateAt(i - 1)"
      />
    </ul>

    <p v-if="headerText !== ''" :class="styles.header">{{ headerText }}</p>

    <ul v-if="rules" :class="[styles.conditions, columns === 2 && styles.columns2]" :aria-label="listLabel ?? t('forms.passwordStrength.requirements')">
      <li
        v-for="row in ruleRows"
        :key="row.rule.id"
        :class="[styles.condition, STATE_CLASS[row.state]]"
        :data-state="row.state"
        :data-met="row.met"
      >
        <template v-if="type === 'iconText'">
          <span :class="styles.iconWrap">
            <IconBase v-if="row.state === 'error'" :icon="iconCloseCircle" :size="14" :stroke-width="ICON_STROKE" fill="none" />
            <IconBase v-else-if="row.state === 'idle'" :icon="iconCircle" :size="14" :stroke-width="ICON_STROKE" />
            <IconBase v-else :icon="iconCheckCircle" :size="14" :stroke-width="ICON_STROKE" />
          </span>
          <span :class="styles.label">{{ row.rule.label }}</span>
        </template>
        <template v-else>
          <span :class="styles.label">{{ row.rule.label }}</span>
          <span :class="styles.smileyWrap">
            <IconBase :icon="smileyName(row.state)" :size="16" />
          </span>
        </template>
        <span :class="styles.srOnly">{{
          row.met ? (metText ?? t('forms.passwordStrength.met')) : (notMetText ?? t('forms.passwordStrength.notMet'))
        }}</span>
      </li>
    </ul>

    <ul v-else :class="styles.conditions">
      <li
        v-for="(label, i) in labels"
        :key="i"
        :class="[styles.condition, STATE_CLASS[criterionStateAt(i)]]"
        :data-state="criterionStateAt(i)"
      >
        <template v-if="type === 'iconText'">
          <!-- error → outlined circle with an X; idle → empty outlined circle (website
               glyph, design-approved); success / warning → filled disc (Figma's check is
               drawn in the disc colour, so it doesn't show). -->
          <span :class="styles.iconWrap">
            <IconBase
              v-if="criterionStateAt(i) === 'error'"
              :icon="iconCloseCircle"
              :size="14"
              :stroke-width="ICON_STROKE"
              fill="none"
            />
            <IconBase
              v-else-if="criterionStateAt(i) === 'idle'"
              :icon="iconCircle"
              :size="14"
              :stroke-width="ICON_STROKE"
            />
            <IconBase
              v-else
              :icon="iconCheckCircle"
              :size="14"
              :stroke-width="ICON_STROKE"
            />
          </span>
          <span :class="styles.label">{{ label }}</span>
        </template>

        <template v-else>
          <span :class="styles.label">{{ label }}</span>
          <!-- success → happy ; warning → smile ; idle/error → sad -->
          <span :class="styles.smileyWrap">
            <IconBase :icon="smileyName(criterionStateAt(i))" :size="16" />
          </span>
        </template>
        <span :class="styles.srOnly">{{ `: ${t(STATE_SR_KEY[criterionStateAt(i)])}` }}</span>
      </li>
    </ul>
  </section>
</template>
