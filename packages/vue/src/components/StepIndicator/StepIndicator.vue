<script setup lang="ts">
import { computed, getCurrentInstance, ref } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconAlert, iconCheck, iconTagInputCheck } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import { moduleClass, enCommon, enNavigationStepIndicator } from '@orvain/utils';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/StepIndicator/StepIndicator.module.css';
import StepIndicatorRing from './StepIndicatorRing.vue';
import StepIndicatorRail from './StepIndicatorRail.vue';
import type { StepRailState } from './StepIndicatorRail.vue';

export interface StepIndicatorStep {
  label: string;
  description?: string;
  icon?: IconSource;
  /** Stable list key (defaults to the index). */
  key?: string;
  /** variant="rail": the step is a link to this URL. */
  href?: string;
  /** variant="rail": a line shown instead of `description`, in secondary ink and clamped to two
   *  lines, such as the answer of a finished step. */
  summary?: string;
  /** variant="rail": the step can't be opened yet (`aria-disabled`, presses do nothing). */
  disabled?: boolean;
}

/**
 * Visual variant.
 * - `ring`: the 28px StepBullet look (a brand ring while current, a brand fill and a check once
 *   done) with a 14/600 label, a description line and a connector; horizontal or vertical.
 *   StepProgress is this look. Error steps draw as upcoming.
 * - `rail`: a vertical navigation rail of 28px ring bullets (the step's `icon`, else its number;
 *   a check once done). Each step is a button (`@step-click`) or a link (`href`); the current one
 *   is `aria-current="step"`. Use `as="nav"` when the rail is the page's step navigation.
 *   Error steps draw as upcoming.
 * - `dot`: step dots; documented under Segmented Progress.
 */
export type StepIndicatorVariant = 'default' | 'numbered' | 'icon' | 'dot' | 'line' | 'ring' | 'rail';
export type StepIndicatorShape = 'circle' | 'square';
export type StepIndicatorOrientation = 'horizontal' | 'vertical';
export type StepIndicatorStepState = 'default' | 'active' | 'completed' | 'error';
/** Dot size (variant="dot" only) — Figma "Size": Small = 8px dot / 10px gap, X-Small = 4px / 6px. */
export type StepIndicatorDotSize = 'sm' | 'xs';
/**
 * Figma "Size". Markers (default / numbered / icon), "Form Stepper Items":
 * md = Medium 40px, sm = Small 32px, xs = x-Small 24px. Dots: sm / xs (md = sm).
 * Unset: dots are Small, markers stay viewport-driven (24 → 48px).
 */
export type StepIndicatorSize = 'md' | 'sm' | 'xs';
/** Figma "Vertical/Horizontal": label under the marker (No) or beside it (Yes). */
export type StepIndicatorLabelPosition = 'below' | 'beside';

export interface StepIndicatorProps {
  steps: StepIndicatorStep[];
  /** Index of the current step (0-based). */
  activeStep?: number;
  /** Indices of steps that have been completed (rendered with a checkmark). */
  completedSteps?: number[];
  /** Indices of steps that are in an error state (takes priority over completed/active). */
  errorSteps?: number[];
  /** Visual variant. Defaults to `'default'`. */
  variant?: StepIndicatorVariant;
  /** Marker shape. Ignored by variant="dot" — Figma dots are always round. */
  shape?: StepIndicatorShape;
  orientation?: StepIndicatorOrientation;
  /** Adds a glow ring around the active marker. */
  fancy?: boolean;
  /** Figma "Size" — see `StepIndicatorSize`. Ignored by variant="line". */
  size?: StepIndicatorSize;
  /** variant="dot" only, code only: `ink` draws completed dots in the primary text colour and
   *  the rest as hollow rings (a "2 of 4 filled" count rather than a stepper). Default `brand`. */
  dotTone?: 'brand' | 'ink';
  /** Label under (default) or beside the marker — Figma "Vertical/Horizontal".
   *  Horizontal orientation only (vertical steps always put it beside). */
  labelPosition?: StepIndicatorLabelPosition;
  /** The root element. `nav` names the navigation landmark with `aria-label` (the list then
   *  goes unnamed). Defaults to `div`. */
  as?: 'div' | 'nav';
  /** variant="rail": fold into a row of bullets when the surrounding container (the nearest
   *  `container-type: inline-size` ancestor) is under 700px wide. */
  fold?: boolean;
}

const props = withDefaults(defineProps<StepIndicatorProps>(), {
  activeStep: 0,
  completedSteps: () => [],
  errorSteps: () => [],
  variant: 'default',
  shape: 'circle',
  orientation: 'horizontal',
  fancy: false,
  size: undefined,
  dotTone: 'brand',
  labelPosition: 'below',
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
/** Figma "Form Stepper Items" glyph sizes: [step icon, check / alert]. */
const ICON_PX: Record<StepIndicatorSize, [number, number]> = {
  md: [24, 20],
  sm: [24, 14],
  xs: [16, 12],
};

const variant = computed<StepIndicatorVariant>(() => props.variant);

const instance = getCurrentInstance();
const clickable = computed(() => !!instance?.vnode.props?.onStepClick);
const isDot = computed(() => variant.value === 'dot');
const hasMarker = computed(() => !isDot.value && variant.value !== 'line');
const markerSize = computed(() => (hasMarker.value ? props.size : undefined));
const dotSize = computed<StepIndicatorDotSize>(() => (props.size === 'xs' ? 'xs' : 'sm'));
// Static dots = progress indicator: one sentence for AT, dots hidden.
const dotSummary = computed(() => isDot.value && !clickable.value);
// Figma dots are always round — `shape` doesn't apply to them.
const effectiveShape = computed<StepIndicatorShape>(() => (isDot.value ? 'circle' : props.shape));

// Roving tabindex for clickable dots: one Tab stop; Arrow keys / Home /
// End move focus, Enter / Space activate. The tab stop is the focused dot
// while focus is inside the list, otherwise the active step.
const roving = computed(() => isDot.value && clickable.value);
const markerRefs: (HTMLButtonElement | null)[] = [];
const focusIndex = ref<number | null>(null);
const tabStop = computed(
  () => focusIndex.value ?? Math.min(Math.max(props.activeStep, 0), props.steps.length - 1),
);

function setMarkerRef(el: unknown, index: number) {
  markerRefs[index] = (el as HTMLButtonElement | null) ?? null;
}

function onRovingKeydown(e: KeyboardEvent, i: number) {
  if (!roving.value) return;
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

function onMarkerFocus(i: number) {
  if (roving.value) focusIndex.value = i;
}

function onListFocusout(e: FocusEvent) {
  if (!roving.value) return;
  const list = e.currentTarget as HTMLElement;
  if (!list.contains(e.relatedTarget as Node | null)) focusIndex.value = null;
}

function stepState(index: number): StepIndicatorStepState {
  if (props.errorSteps.includes(index)) return 'error';
  if (props.completedSteps.includes(index)) return 'completed';
  if (index === props.activeStep) return 'active';
  return 'default';
}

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

function markerIcon(
  step: StepIndicatorStep,
  index: number,
): { name: IconSource; size: number; strokeWidth?: number } | null {
  const state = stepState(index);
  if (!hasMarker.value) return null;
  const [glyphPx, statusPx] = markerSize.value ? ICON_PX[markerSize.value] : [16, 16];
  // numbered / icon follow Figma "Form Stepper Items", whose check is the
  // exact "Icons/check" vector (registry `tag-input-check`).
  const figma = variant.value === 'numbered' || variant.value === 'icon';
  if (state === 'error') return { name: iconAlert, size: statusPx };
  if (state === 'completed') return { name: figma ? iconTagInputCheck : iconCheck, size: statusPx };
  // Figma draws the step glyph ("Icons/home") with a 1-unit stroke.
  if (variant.value === 'icon' && step.icon) return { name: step.icon, size: glyphPx, strokeWidth: 1 };
  return null;
}

function showNumber(step: StepIndicatorStep, index: number): boolean {
  return markerIcon(step, index) == null && hasMarker.value;
}

// ── ring / rail: the StepBullet looks ──
const bulletLook = computed(() => variant.value === 'ring' || variant.value === 'rail');
const bulletStates = computed<StepRailState[]>(() =>
  props.steps.map((_, i) => {
    const s = stepState(i);
    return s === 'completed' ? 'done' : s === 'active' ? 'current' : 'upcoming';
  }),
);
const ringNames = computed(() =>
  props.steps.map((step, i) =>
    t(
      bulletStates.value[i] === 'done' ? 'navigation.stepIndicator.markerCompleted' : 'navigation.stepIndicator.marker',
      { label: step.label, current: i + 1, total: props.steps.length },
    ),
  ),
);

function onMarkerClick(index: number) {
  if (clickable.value) emit('stepClick', index);
}

function onMarkerKeydown(index: number, e: KeyboardEvent) {
  if (!clickable.value) return;
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    emit('stepClick', index);
  }
}
</script>

<template>
  <component
    :is="as"
    v-if="bulletLook"
    :class="styles.root"
    :data-style="variant"
    :data-orientation="variant === 'rail' ? 'vertical' : orientation"
    :aria-label="as === 'nav' ? ariaLabel : undefined"
    v-bind="restAttrs()"
  >
    <StepIndicatorRing
      v-if="variant === 'ring'"
      :steps="steps"
      :states="bulletStates"
      :names="ringNames"
      :orientation="orientation"
      :clickable="clickable"
      :aria-label="as === 'nav' ? undefined : ariaLabel"
      @step-click="onMarkerClick"
    />
    <StepIndicatorRail
      v-else
      :steps="steps"
      :states="bulletStates"
      :fold="fold"
      :clickable="clickable"
      :aria-label="as === 'nav' ? undefined : ariaLabel"
      :done-word="t('navigation.stepIndicator.srCompleted')"
      :current-word="t('navigation.stepIndicator.srCurrent')"
      @step-click="onMarkerClick"
    />
  </component>
  <div
    v-else
    :class="clsx(
      styles.root,
      moduleClass(styles, `style-${variant}`),
      styles[`shape-${effectiveShape}`],
      orientation === 'vertical' && styles.orientationVertical,
      markerSize && styles[`size-${markerSize}`],
      hasMarker && labelPosition === 'beside' && styles.labelBeside,
      fancy && styles.fancy,
    )"
    :data-style="variant"
    :data-shape="effectiveShape"
    :data-orientation="orientation"
    :data-size="isDot ? dotSize : markerSize"
    :data-dot-tone="isDot && dotTone === 'ink' ? 'ink' : undefined"
    :role="dotSummary ? 'group' : undefined"
    :aria-label="dotSummary ? ariaLabel : undefined"
    v-bind="restAttrs()"
  >
    <span v-if="dotSummary" :class="styles.srOnly" aria-live="polite">{{
      t('common.stepOf', { current: activeStep + 1, total: steps.length })
    }}</span>
    <ol
      :class="styles.list"
      :aria-label="dotSummary ? undefined : ariaLabel"
      :aria-hidden="dotSummary || undefined"
      @focusout="onListFocusout"
    >
      <li
        v-for="(step, i) in steps"
        :key="i"
        :class="clsx(styles.step, styles[`state-${stepState(i)}`])"
      >
        <span :class="styles.markerSlot">
          <span
            v-if="variant === 'line' && clickable"
            :class="styles.lineBar"
            role="button"
            tabindex="0"
            :aria-label="markerLabel(step, i)"
            :aria-current="stepState(i) === 'active' ? 'step' : undefined"
            @click="onMarkerClick(i)"
            @keydown="onMarkerKeydown(i, $event)"
          />
          <span
            v-else-if="variant === 'line'"
            :class="styles.lineBar"
            :aria-current="stepState(i) === 'active' ? 'step' : undefined"
          />
          <button
            v-else-if="clickable"
            :ref="(el) => setMarkerRef(el, i)"
            type="button"
            :class="styles.marker"
            :tabindex="roving ? (i === tabStop ? 0 : -1) : undefined"
            :aria-current="stepState(i) === 'active' ? 'step' : undefined"
            :aria-label="markerLabel(step, i)"
            @focus="onMarkerFocus(i)"
            @keydown="onRovingKeydown($event, i)"
            @click="onMarkerClick(i)"
          >
            <IconBase v-if="markerIcon(step, i)" :icon="markerIcon(step, i)!.name" :size="markerIcon(step, i)!.size" :stroke-width="markerIcon(step, i)!.strokeWidth" aria-hidden="true" />
            <span v-else-if="showNumber(step, i)">{{ i + 1 }}</span>
          </button>
          <span
            v-else
            :class="styles.marker"
            :aria-current="stepState(i) === 'active' ? 'step' : undefined"
          >
            <IconBase v-if="markerIcon(step, i)" :icon="markerIcon(step, i)!.name" :size="markerIcon(step, i)!.size" :stroke-width="markerIcon(step, i)!.strokeWidth" aria-hidden="true" />
            <span v-else-if="showNumber(step, i)">{{ i + 1 }}</span>
          </span>
          <!-- Dots have no connector — Figma spaces them with a plain gap. -->
          <span v-if="i < steps.length - 1 && !isDot" :class="styles.connector" aria-hidden="true" />
        </span>

        <span v-if="!isDot" :class="styles.copy">
          <span :class="styles.label">{{ step.label }}</span>
          <span v-if="step.description" :class="styles.description">{{ step.description }}</span>
        </span>
      </li>
    </ol>
  </div>
</template>
