<script setup lang="ts">
import { computed, getCurrentInstance, ref } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { enCommon, enNavigationStepIndicator } from '@orvain/utils';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { useMessages } from '../../internal/useMessages';
import StepBullet from '../StepBullet/StepBullet.vue';
import type { StepBulletState } from '../StepBullet/StepBullet.vue';
import StepConnector from '../StepConnector/StepConnector.vue';
import StepCopy from '../StepCopy/StepCopy.vue';
import SegmentedProgress from '../SegmentedProgress/SegmentedProgress.vue';
import type { SegmentedProgressSegment } from '../SegmentedProgress/SegmentedProgress.vue';
import styles from '@orvain/styles/components/StepIndicator/StepIndicator.module.css';
import StepIndicatorRail from './StepIndicatorRail.vue';

export interface StepIndicatorStep {
  label: string;
  description?: string;
  /** Shown in the step's bullet instead of its number, while the step is not done. */
  icon?: IconSource;
  /** Stable list key (defaults to the index). */
  key?: string;
  /** variant="rail": the step is a link to this URL. */
  href?: string;
  /** A line shown instead of `description`, in secondary ink and clamped to two lines, such as
   *  the answer of a finished step. */
  summary?: string;
  /** variant="rail": the step can't be opened yet (`aria-disabled`, presses do nothing). */
  disabled?: boolean;
}

/**
 * Visual variant.
 * - `numbered`: a StepBullet (the step's number, or its `icon`; a check once done), a label and a
 *   description, joined by grey hairlines. Horizontal puts the label under the bullet, vertical
 *   beside it.
 * - `ring`: the same track with the copy beside the bullet in a row.
 * - `rail`: a vertical navigation rail. Each step is a button (`@step-click`) or a link (`href`);
 *   the current one is `aria-current="step"`. Use `as="nav"` when the rail is the page's step
 *   navigation. `fold` turns it into a row of bullets in a narrow container.
 * - `dot`: step dots, the SegmentedProgress dots; documented under Segmented Progress.
 */
export type StepIndicatorVariant = 'numbered' | 'ring' | 'rail' | 'dot';
export type StepIndicatorOrientation = 'horizontal' | 'vertical';
export type StepIndicatorStepState = 'default' | 'active' | 'completed' | 'error';
/** The bullet's size: `md` 28px (default) or `sm` 24px. */
export type StepIndicatorSize = 'md' | 'sm';

export interface StepIndicatorProps {
  steps: StepIndicatorStep[];
  /** Index of the current step (0-based). */
  activeStep?: number;
  /** Indices of steps that have been completed (rendered with a checkmark). */
  completedSteps?: number[];
  /** Indices of steps that are in an error state (takes priority over completed/active). */
  errorSteps?: number[];
  /** Visual variant. Defaults to `'numbered'`. */
  variant?: StepIndicatorVariant;
  orientation?: StepIndicatorOrientation;
  /** The bullet's size (not for variant="dot"). Default `md`. */
  size?: StepIndicatorSize;
  /** The root element. `nav` names the navigation landmark with `aria-label` (the list then
   *  goes unnamed). Defaults to `div`. */
  as?: 'div' | 'nav';
  /** variant="rail": fold into a row of bullets when the surrounding container (the nearest
   *  `container-type: inline-size` ancestor) is under 560px wide. */
  fold?: boolean;
}

const props = withDefaults(defineProps<StepIndicatorProps>(), {
  activeStep: 0,
  completedSteps: () => [],
  errorSteps: () => [],
  variant: 'numbered',
  orientation: 'horizontal',
  size: 'md',
  as: 'div',
  fold: false,
});

// The native `aria-label` (default `common.progress`) names the step list, or the
// dot summary group, so it is bound there instead of falling through.
defineOptions({ inheritAttrs: false });
const t = useMessages(enCommon, enNavigationStepIndicator);
const { ariaLabel, restAttrs } = useAriaLabel(() => t('common.progress'));

const emit = defineEmits<{
  (e: 'stepClick', index: number): void;
}>();

// Mirrors React's `onStepClick` presence check: markers are buttons only
// when a `@step-click` listener is bound (declared emits are stripped from
// $attrs, so inspect the raw vnode props); otherwise they're static.
const instance = getCurrentInstance();
const clickable = computed(() => !!instance?.vnode.props?.onStepClick);
const isDot = computed(() => props.variant === 'dot');
// Static dots = progress indicator: one sentence for AT, dots hidden.
const dotSummary = computed(() => isDot.value && !clickable.value);

// Roving tabindex for clickable dots: one Tab stop; Arrow keys / Home /
// End move focus, Enter / Space activate. The tab stop is the focused dot
// while focus is inside the list, otherwise the active step.
const markerRefs: (HTMLButtonElement | null)[] = [];
const focusIndex = ref<number | null>(null);
const tabStop = computed(
  () => focusIndex.value ?? Math.min(Math.max(props.activeStep, 0), props.steps.length - 1),
);

function setMarkerRef(el: unknown, index: number) {
  markerRefs[index] = (el as HTMLButtonElement | null) ?? null;
}

function onRovingKeydown(e: KeyboardEvent, i: number) {
  const last = props.steps.length - 1;
  let next: number | null = null;
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = i === last ? 0 : i + 1;
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = i === 0 ? last : i - 1;
  else if (e.key === 'Home') next = 0;
  else if (e.key === 'End') next = last;
  if (next === null) return;
  e.preventDefault();
  markerRefs[next]?.focus();
}

function onListFocusout(e: FocusEvent) {
  const list = e.currentTarget as HTMLElement;
  if (!list.contains(e.relatedTarget as Node | null)) focusIndex.value = null;
}

function stepState(index: number): StepIndicatorStepState {
  if (props.errorSteps.includes(index)) return 'error';
  if (props.completedSteps.includes(index)) return 'completed';
  if (index === props.activeStep) return 'active';
  return 'default';
}

const BULLET_STATE: Record<StepIndicatorStepState, StepBulletState> = {
  default: 'upcoming',
  active: 'current',
  completed: 'done',
  error: 'error',
};

const bulletStates = computed<StepBulletState[]>(() => props.steps.map((_, i) => BULLET_STATE[stepState(i)]));

function markerLabel(step: StepIndicatorStep, index: number): string {
  const state = stepState(index);
  return t(
    state === 'completed'
      ? 'navigation.stepIndicator.markerCompleted'
      : state === 'error'
        ? 'navigation.stepIndicator.markerError'
        : 'navigation.stepIndicator.marker',
    { label: step.label, current: index + 1, total: props.steps.length },
  );
}

const dotSegments = computed<SegmentedProgressSegment[]>(() =>
  props.steps.map((_, i) => {
    const s = stepState(i);
    return { key: String(i), status: s === 'completed' ? 'done' : s === 'active' ? 'running' : 'pending' };
  }),
);

const vertical = computed(() => props.orientation === 'vertical');

function onMarkerClick(index: number) {
  if (clickable.value) emit('stepClick', index);
}
</script>

<template>
  <component
    :is="isDot ? 'div' : as"
    :class="clsx(styles.root, variant === 'ring' && styles.ring, variant !== 'rail' && !isDot && vertical && styles.vertical)"
    :data-style="variant"
    :data-orientation="variant === 'rail' ? 'vertical' : orientation"
    :data-size="isDot ? undefined : size"
    :role="dotSummary ? 'group' : undefined"
    :aria-label="dotSummary || (!isDot && as === 'nav') ? ariaLabel : undefined"
    v-bind="restAttrs()"
  >
    <!-- dot -->
    <template v-if="isDot">
      <template v-if="dotSummary">
        <span :class="styles.srOnly" aria-live="polite">{{
          t('common.stepOf', { current: activeStep + 1, total: steps.length })
        }}</span>
        <SegmentedProgress appearance="dots" :segments="dotSegments" aria-hidden="true" />
      </template>
      <ol v-else :class="styles.dotList" :aria-label="ariaLabel" @focusout="onListFocusout">
        <li v-for="(step, i) in steps" :key="step.key ?? i" :class="styles.dotStep">
          <button
            :ref="(el) => setMarkerRef(el, i)"
            type="button"
            :class="clsx(styles.dotButton, stepState(i) === 'active' && styles.dotCurrent, stepState(i) === 'completed' && styles.dotDone)"
            :tabindex="i === tabStop ? 0 : -1"
            :aria-current="stepState(i) === 'active' ? 'step' : undefined"
            :aria-label="markerLabel(step, i)"
            @focus="focusIndex = i"
            @keydown="onRovingKeydown($event, i)"
            @click="onMarkerClick(i)"
          />
        </li>
      </ol>
    </template>
    <!-- rail -->
    <StepIndicatorRail
      v-else-if="variant === 'rail'"
      :steps="steps"
      :states="bulletStates"
      :fold="fold"
      :size="size"
      :clickable="clickable"
      :aria-label="as === 'nav' ? undefined : ariaLabel"
      :done-word="t('navigation.stepIndicator.srCompleted')"
      :current-word="t('navigation.stepIndicator.srCurrent')"
      @step-click="onMarkerClick"
    />
    <!-- numbered / ring -->
    <ol v-else :class="styles.list" :aria-label="as === 'nav' ? undefined : ariaLabel">
      <li v-for="(step, i) in steps" :key="step.key ?? i" :class="styles.step">
        <StepConnector v-if="i > 0" :orientation="vertical ? 'vertical' : 'horizontal'" :class="styles.before" />
        <StepBullet
          :as="clickable ? 'button' : 'span'"
          :class="styles.bullet"
          :number="i + 1"
          :state="bulletStates[i]"
          :size="size"
          :icon="step.icon"
          :aria-label="clickable ? markerLabel(step, i) : undefined"
          :aria-disabled="clickable && step.disabled ? true : undefined"
          @click="!step.disabled && onMarkerClick(i)"
        />
        <StepCopy
          :class="styles.copy"
          :label="step.label"
          :state="bulletStates[i]"
          :align="variant === 'ring' || vertical ? 'start' : 'center'"
          :summary="step.summary"
          :description="step.description"
        />
        <StepConnector v-if="i < steps.length - 1" :orientation="vertical ? 'vertical' : 'horizontal'" :class="styles.after" />
      </li>
    </ol>
  </component>
</template>
