<script setup lang="ts">
import { computed, nextTick, useId } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconKbdChevronLeft, iconKbdChevronRight, iconSliderGrip } from '@orvain/icons';
import { useControllableState } from '../../internal/useControllableState';
import stepStyles from '@orvain/styles/components/SteppedSlider/SteppedSlider.module.css';
import railStyles from '@orvain/styles/components/Slider/Slider.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { enCommon } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import type { SliderEmits, SliderProps } from './types';
import SliderFields from './SliderFields.vue';

export type SliderStepsProps = SliderProps;

/**
 * The rail look with discrete stops (Figma "Range Slider Items"): a 32px track, a native range input from
 * `min` to `max` (0..steps-1 by default) and the `stepStyle` dots / gradient / chevron thumb.
 */
const props = withDefaults(defineProps<SliderStepsProps>(), {
  stepStyle: 'dots',
  steps: 5,
  optional: false,
  showValue: true,
  disabled: false,
  readOnly: false,
  editable: false,
});
const t = useMessages(enCommon);
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<SliderEmits>();

defineSlots<{
  /** Overrides `label`. */
  label?(): unknown;
}>();

function clamp(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, n));
}

// Read-only: focusable and announced, but the value never changes (disabled wins).
const locked = computed(() => props.readOnly && !props.disabled);

const safeSteps = computed(() => Math.max(2, Math.floor(props.steps ?? 5)));
// Stop i of `steps` is min + i * step; by default the stops are 0..steps-1.
const step = computed(() => props.step ?? 1);
const min = computed(() => props.min ?? 0);
const max = computed(() => props.max ?? min.value + (safeSteps.value - 1) * step.value);

const [stored, store, isControlled] = useControllableState<number>({
  value: () => props.modelValue as number | undefined,
  defaultValue: (props.defaultValue as number | undefined) ?? props.min ?? 0,
  name: 'SteppedSlider value',
});

const current = computed(() => clamp(stored.value, min.value, max.value));
const index = computed(() => Math.round((current.value - min.value) / step.value));
const last = computed(() => Math.max(1, Math.round((max.value - min.value) / step.value)));
const pos = computed(() => index.value / last.value);

const stateName = computed<'empty' | 'entry' | 'half' | 'full'>(() => {
  if (index.value === 0) return 'empty';
  if (index.value >= last.value) return 'full';
  return pos.value < 0.5 ? 'entry' : 'half';
});

const generated = useId();
const inputId = computed(() => props.id ?? `orvain-stepped-slider-${generated}`);
const labelId = computed(() => `${inputId.value}-label`);

const variantClass = computed(() =>
  props.stepStyle === 'gradient'
    ? stepStyles.variantGradient
    : props.stepStyle === 'chevron'
      ? stepStyles.variantChevron
      : undefined,
);

const showDots = computed(() => props.stepStyle !== 'gradient');

// Figma Cuts: Type 01 draws one dot per step; Type 03 always draws three
// (start / middle / end). Fractions along the dot row (0..1).
const dotFractions = computed(() =>
  props.stepStyle === 'chevron'
    ? [0, 0.5, 1]
    : Array.from({ length: last.value + 1 }, (_, i) => i / last.value),
);

const rootStyle = computed(() => ({
  '--ss-pos': String(pos.value),
  '--ss-steps': String(safeSteps.value),
}));

const ariaValueText = computed(() =>
  props.formatValue
    ? props.formatValue(current.value)
    : t('common.stepOf', { current: index.value + 1, total: last.value + 1 }),
);

function setValue(next: number) {
  const prev = current.value;
  if (next === prev) return;
  store(next);
  emit('update:modelValue', next);
  emit('valueChange', next, { thumb: 'single', dir: next > prev ? 1 : -1 });
}

function onInput(event: Event) {
  const target = event.target as HTMLInputElement;
  if (locked.value) {
    // Put the native thumb back: the value is read-only.
    target.value = String(current.value);
    return;
  }
  setValue(clamp(Number(target.value), min.value, max.value));
  // A controlled slider only moves when the parent applies the value.
  if (isControlled.value) {
    void nextTick(() => {
      const shown = String(current.value);
      if (target.value !== shown) target.value = shown;
    });
  }
}

function onFieldCommit(_: number, n: number) {
  setValue(n);
  emit('valueCommit', n);
}
/** Keys that move a native range input. */
const VALUE_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End']);
function onLockedKey(event: KeyboardEvent) {
  if (locked.value && VALUE_KEYS.has(event.key)) event.preventDefault();
}
</script>

<template>
  <div
    v-if="label != null || $slots.label || editable"
    :class="clsx(railStyles.root, disabled && railStyles.disabled, locked && railStyles.readOnly)"
    :data-readonly="locked || undefined"
    :aria-disabled="disabled || undefined"
    v-bind="restAttrs()"
  >
    <div
      v-if="label != null || $slots.label"
      :class="railStyles.header"
    >
      <span :id="labelId" :class="railStyles.label"><slot name="label">{{ label }}</slot><template v-if="optional"><span :class="railStyles.srOnly">{{ ' ' }}</span><span :class="railStyles.optional">(Optional)</span></template></span>
      <span
        v-if="showValue"
        :class="railStyles.value"
        aria-hidden="true"
      >
        {{ formatValue ? formatValue(current) : index + 1 }}
      </span>
    </div>
    <div
      :class="clsx(stepStyles.root, variantClass, disabled && stepStyles.disabled, locked && stepStyles.readOnly)"
      :data-readonly="locked || undefined"
      :data-variant="stepStyle"
      :data-state="stateName"
      :data-value="index === 0 ? 'zero' : 'positive'"
      :style="rootStyle"
    >
      <div :class="stepStyles.track">
        <div :class="stepStyles.trackFill" />
        <div v-if="showDots" :class="stepStyles.dots" aria-hidden="true">
          <span
            v-for="(f, i) in dotFractions"
            :key="i"
            :class="stepStyles.dot"
            :data-on="f <= pos ? 'true' : undefined"
          />
        </div>
      </div>
      <div :class="stepStyles.thumb" aria-hidden="true">
        <span v-if="stepStyle === 'gradient'" :class="stepStyles.thumbIcon">
          <IconBase :icon="iconSliderGrip" :size="16" v-bind="iconProps ?? {}" />
        </span>
        <span v-else-if="stepStyle === 'chevron'" :class="stepStyles.thumbIcon">
          <IconBase :icon="iconKbdChevronLeft" :size="14" :stroke-width="16 / 14" v-bind="iconProps ?? {}" />
          <IconBase :icon="iconKbdChevronRight" :size="14" :stroke-width="16 / 14" v-bind="iconProps ?? {}" />
        </span>
      </div>
      <input
        :id="inputId"
        type="range"
        :class="stepStyles.input"
        :min="min"
        :max="max"
        :step="step"
        :value="current"
        :disabled="disabled || undefined"
        :aria-readonly="locked || undefined"
        :name="name"
        :aria-labelledby="label != null || $slots.label ? labelId : ariaLabelledby"
        :aria-label="label != null || $slots.label ? undefined : ariaLabel"
        :aria-valuetext="ariaValueText"
        @input="onInput"
        @keydown="onLockedKey"
        @change="!locked && emit('valueCommit', Number(($event.target as HTMLInputElement).value))"
      />
    </div>
    <SliderFields
      v-if="editable"
      :values="[current]"
      :labels="[label ?? ariaLabel ?? '']"
      :min="min"
      :max="max"
      :step="step"
      :disabled="disabled"
      :read-only="locked"
      @commit="onFieldCommit"
    />
  </div>
  <div
    v-else
    :class="clsx(stepStyles.root, variantClass, disabled && stepStyles.disabled, locked && stepStyles.readOnly)"
    :data-readonly="locked || undefined"
    :data-variant="stepStyle"
    :data-state="stateName"
    :data-value="index === 0 ? 'zero' : 'positive'"
    :style="rootStyle"
    v-bind="restAttrs()"
  >
    <div :class="stepStyles.track">
      <div :class="stepStyles.trackFill" />
      <div
        v-if="showDots"
        :class="stepStyles.dots"
        aria-hidden="true"
      >
        <span
          v-for="(f, i) in dotFractions"
          :key="i"
          :class="stepStyles.dot"
          :data-on="f <= pos ? 'true' : undefined"
        />
      </div>
    </div>

    <div :class="stepStyles.thumb" aria-hidden="true">
      <span v-if="stepStyle === 'gradient'" :class="stepStyles.thumbIcon">
        <IconBase :icon="iconSliderGrip" :size="16" v-bind="iconProps ?? {}" />
      </span>
      <span v-else-if="stepStyle === 'chevron'" :class="stepStyles.thumbIcon">
        <!-- Figma Icons/arrow-left|right: 14px, 1px stroke (16-grid glyph → 16/14). -->
        <IconBase :icon="iconKbdChevronLeft" :size="14" :stroke-width="16 / 14" v-bind="iconProps ?? {}" />
        <IconBase :icon="iconKbdChevronRight" :size="14" :stroke-width="16 / 14" v-bind="iconProps ?? {}" />
      </span>
    </div>

    <input
      :id="inputId"
      type="range"
      :class="stepStyles.input"
      :min="min"
      :max="max"
      :step="step"
      :value="current"
      :disabled="disabled || undefined"
      :aria-readonly="locked || undefined"
      :name="name"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-valuetext="ariaValueText"
      @input="onInput"
      @keydown="onLockedKey"
      @change="!locked && emit('valueCommit', Number(($event.target as HTMLInputElement).value))"
    />
  </div>
</template>
