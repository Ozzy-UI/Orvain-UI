<script setup lang="ts">
import { computed, nextTick, ref, type CSSProperties } from 'vue';
import { clsx } from 'clsx';
import { areaKeyStep, clamp, enFormsColorSpectrum } from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/ColorSpectrum/ColorSpectrum.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { useMessages } from '../../internal/useMessages';

/** Thumb position as fractions of the field (0 = left/top, 1 = right/bottom). */
export interface ColorSpectrumValue {
  /** Horizontal position — maps to saturation (0 left → 1 right). */
  x: number;
  /** Vertical position — maps to inverse brightness (0 top → 1 bottom). */
  y: number;
}

export interface ColorSpectrumProps {
  /** Figma "Border" — draw the 1.2px subtle outer border (default `false`). */
  border?: boolean;
  /** Spectrum hue — the saturated corner of the field (default Brand/Surface/Base). */
  color?: string;
  /** Thumb inner fill — the selected colour (default Brand/Surface/Strong). */
  handleColor?: string;
  /** Hue in degrees (0–360). When set, the field is drawn as a true HSV
   *  saturation × brightness plane for that hue, so the pixel under the handle
   *  equals the selected colour. Unset keeps the static Figma drawing. */
  hue?: number;
  /** Controlled thumb position. Use with v-model. */
  modelValue?: ColorSpectrumValue;
  /** Uncontrolled initial thumb position (defaults to the Figma position). */
  defaultValue?: ColorSpectrumValue;
  /** Disable interaction (role-implied — no Figma variant). */
  disabled?: boolean;
  /** `panel`: the field of the colour blocks. It fills the width of its
   *  container at `height`, has the 12px corner and a hairline edge, and a 20px
   *  handle that stays whole inside the field and grows while it is dragged.
   *  @default 'default' */
  look?: ColorSpectrumLook;
  /** Panel look only: the field height in px. @default 176 */
  height?: number;
  /** `pair`: the handle carries two sliders, saturation and brightness, each
   *  with its own name. The axis moved last holds the tab stop.
   *  @default 'single' */
  sliders?: ColorSpectrumSliders;
  /** Pair only: name of the saturation slider. Default: the field's label. */
  saturationLabel?: string;
  /** Pair only: name of the brightness slider. Default: the field's label. */
  brightnessLabel?: string;
  /** Pair only: spoken value of the saturation slider. */
  saturationValueText?: string;
  /** Pair only: spoken value of the brightness slider. */
  brightnessValueText?: string;
  /** The handle slides to its new place (set it while the colour is changed
   *  from outside, by a swatch for example). @default false */
  glide?: boolean;
}

/** Look of the field. */
export type ColorSpectrumLook = 'default' | 'panel';

/** One slider on the field, or a pair on the handle. */
export type ColorSpectrumSliders = 'single' | 'pair';

const props = withDefaults(defineProps<ColorSpectrumProps>(), {
  border: false,
  disabled: false,
  look: 'default',
  sliders: 'single',
  glide: false,
});
defineSlots<{
  /** Drawn over the field and under the handle (a contrast map). */
  overlay?: () => unknown;
  /** Drawn over the field and the handle (labels). */
  default?: () => unknown;
}>();

/** Panel look: the handle centre stays this far (half a handle) inside the field. */
const PANEL_INSET = 10;
const inset = computed(() => (props.look === 'panel' ? PANEL_INSET : 0));
const axis = ref<'x' | 'y'>('x');
const dragging = ref(false);
const xEl = ref<HTMLSpanElement | null>(null);
const yEl = ref<HTMLSpanElement | null>(null);
const t = useMessages(enFormsColorSpectrum);
const { ariaLabel } = useAriaLabel(() => t('forms.colorSpectrum.label'));

const emit = defineEmits<{
  (e: 'update:modelValue', value: ColorSpectrumValue): void;
  (e: 'valueChange', value: ColorSpectrumValue): void;
  /** A pointer drag ended (released or cancelled). */
  (e: 'dragEnd'): void;
}>();

/** Figma default thumb position: left `calc(50% + 84px)`, top `calc(50% - 11px)` in a 232px field. */
const DEFAULT_VALUE: ColorSpectrumValue = { x: 200 / 232, y: 105 / 232 };

/** Arrow-key increment (1% of the field per press). */
const STEP = 0.01;

/** PageUp/PageDown and Shift+Arrow increment (10% of the field). */
const BIG_STEP = 0.1;

const [current, commit] = useControllableState<ColorSpectrumValue>({
  value: () => props.modelValue,
  defaultValue: () => props.defaultValue ?? DEFAULT_VALUE,
  onChange: (next) => {
    emit('update:modelValue', next);
    emit('valueChange', next);
  },
  name: 'ColorSpectrum value',
});

const valueText = computed(() =>
  t('forms.colorSpectrum.value', {
    saturation: Math.round(current.value.x * 100),
    brightness: Math.round((1 - current.value.y) * 100),
  }),
);

const rootStyle = computed<CSSProperties>(() => ({
  '--cmp-x': String(current.value.x),
  '--cmp-y': String(current.value.y),
  ...(props.color ? { '--cmp-spectrum': props.color } : null),
  ...(props.handleColor ? { '--cmp-handle-fill': props.handleColor } : null),
  ...(props.hue !== undefined ? { '--cmp-hue': String(props.hue) } : null),
  ...(props.height !== undefined ? { '--cmp-height': `${props.height}px` } : null),
}));

function updateFromPointer(clientX: number, clientY: number, el: HTMLElement): void {
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  commit({
    x: clamp((clientX - rect.left - inset.value) / (rect.width - 2 * inset.value), 0, 1),
    y: clamp((clientY - rect.top - inset.value) / (rect.height - 2 * inset.value), 0, 1),
  });
}

function onPointerDown(event: PointerEvent): void {
  if (props.disabled || event.button !== 0) return;
  const el = event.currentTarget as HTMLElement;
  try {
    el.setPointerCapture(event.pointerId);
  } catch {
    /* the pointer is already gone */
  }
  dragging.value = true;
  if (props.sliders === 'pair') {
    // The root is not focusable here: keep the press from moving focus to the page.
    event.preventDefault();
    axis.value = 'x';
    xEl.value?.focus({ preventScroll: true });
  } else {
    el.focus();
  }
  updateFromPointer(event.clientX, event.clientY, el);
}

function onPointerEnd(): void {
  if (!dragging.value) return;
  dragging.value = false;
  emit('dragEnd');
}

/* Pair: each axis is its own slider on the handle; the one moved last takes focus. */
async function onPairKeyDown(event: KeyboardEvent): Promise<void> {
  if (props.disabled) return;
  const next = areaKeyStep(event.key, event.shiftKey, { s: current.value.x, v: 1 - current.value.y });
  if (!next) return;
  event.preventDefault();
  commit({ x: next.s, y: 1 - next.v });
  if (next.axis !== axis.value) {
    axis.value = next.axis;
    await nextTick();
    (next.axis === 'x' ? xEl : yEl).value?.focus({ preventScroll: true });
  }
}

function onPointerMove(event: PointerEvent): void {
  const el = event.currentTarget as HTMLElement;
  if (props.disabled || !el.hasPointerCapture(event.pointerId)) return;
  updateFromPointer(event.clientX, event.clientY, el);
}

function onKeyDown(event: KeyboardEvent): void {
  if (props.disabled) return;
  let { x, y } = current.value;
  const step = event.shiftKey ? BIG_STEP : STEP;
  switch (event.key) {
    case 'ArrowLeft':
      x -= step;
      break;
    case 'ArrowRight':
      x += step;
      break;
    case 'ArrowUp':
      y -= step;
      break;
    case 'ArrowDown':
      y += step;
      break;
    case 'PageUp':
      y -= BIG_STEP;
      break;
    case 'PageDown':
      y += BIG_STEP;
      break;
    case 'Home':
      x = 0;
      break;
    case 'End':
      x = 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  commit({ x: clamp(x, 0, 1), y: clamp(y, 0, 1) });
}
</script>

<template>
  <div
    v-if="sliders === 'pair'"
    :class="
      clsx(
        styles.root,
        hue !== undefined && styles.hsv,
        border && styles.bordered,
        look === 'panel' && styles.panel,
        dragging && styles.dragging,
        glide && styles.glide,
        disabled && styles.disabled,
        $attrs.class as string,
      )
    "
    :style="rootStyle"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerEnd"
    @pointercancel="onPointerEnd"
  >
    <div :class="styles.overlay" aria-hidden="true" />
    <slot name="overlay" />
    <div :class="styles.handle">
      <span
        ref="xEl"
        :class="styles.axis"
        role="slider"
        :tabindex="disabled ? -1 : axis === 'x' ? 0 : -1"
        :aria-label="saturationLabel ?? ariaLabel"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :aria-valuenow="Math.round(current.x * 100)"
        :aria-valuetext="saturationValueText ?? valueText"
        :aria-disabled="disabled || undefined"
        @keydown="onPairKeyDown"
        @focus="axis = 'x'"
      />
      <span
        ref="yEl"
        :class="styles.axis"
        role="slider"
        :tabindex="disabled ? -1 : axis === 'y' ? 0 : -1"
        :aria-label="brightnessLabel ?? ariaLabel"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :aria-valuenow="Math.round((1 - current.y) * 100)"
        :aria-valuetext="brightnessValueText ?? valueText"
        :aria-disabled="disabled || undefined"
        @keydown="onPairKeyDown"
        @focus="axis = 'y'"
      />
    </div>
    <slot />
  </div>
  <div
    v-else
    :class="
      clsx(
        styles.root,
        hue !== undefined && styles.hsv,
        border && styles.bordered,
        look === 'panel' && styles.panel,
        dragging && styles.dragging,
        glide && styles.glide,
        disabled && styles.disabled,
        $attrs.class as string,
      )
    "
    role="slider"
    :aria-label="ariaLabel"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="Math.round(current.x * 100)"
    :aria-valuetext="valueText"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : 0"
    :style="rootStyle"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerEnd"
    @pointercancel="onPointerEnd"
    @keydown="onKeyDown"
  >
    <div :class="styles.overlay" aria-hidden="true" />
    <slot name="overlay" />
    <div :class="styles.handle" aria-hidden="true" />
    <slot />
  </div>
</template>
