<script setup lang="ts">
import { computed, type CSSProperties } from 'vue';
import { clsx } from 'clsx';
import { clamp } from '@orvain/utils';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/ColorSpectrum/ColorSpectrum.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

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
}

const props = withDefaults(defineProps<ColorSpectrumProps>(), {
  border: false,
  disabled: false,
});
const { ariaLabel } = useAriaLabel();

const emit = defineEmits<{
  (e: 'update:modelValue', value: ColorSpectrumValue): void;
  (e: 'valueChange', value: ColorSpectrumValue): void;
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

const valueText = computed(
  () =>
    `Saturation ${Math.round(current.value.x * 100)}%, brightness ${Math.round(
      (1 - current.value.y) * 100,
    )}%`,
);

const rootStyle = computed<CSSProperties>(() => ({
  '--cmp-x': String(current.value.x),
  '--cmp-y': String(current.value.y),
  ...(props.color ? { '--cmp-spectrum': props.color } : null),
  ...(props.handleColor ? { '--cmp-handle-fill': props.handleColor } : null),
  ...(props.hue !== undefined ? { '--cmp-hue': String(props.hue) } : null),
}));

function updateFromPointer(clientX: number, clientY: number, el: HTMLElement): void {
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;
  commit({
    x: clamp((clientX - rect.left) / rect.width, 0, 1),
    y: clamp((clientY - rect.top) / rect.height, 0, 1),
  });
}

function onPointerDown(event: PointerEvent): void {
  if (props.disabled || event.button !== 0) return;
  const el = event.currentTarget as HTMLElement;
  el.setPointerCapture(event.pointerId);
  el.focus();
  updateFromPointer(event.clientX, event.clientY, el);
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
    :class="
      clsx(
        styles.root,
        hue !== undefined && styles.hsv,
        border && styles.bordered,
        disabled && styles.disabled,
        $attrs.class as string,
      )
    "
    role="slider"
    :aria-label="ariaLabel ?? 'Color spectrum'"
    :aria-valuemin="0"
    :aria-valuemax="100"
    :aria-valuenow="Math.round(current.x * 100)"
    :aria-valuetext="valueText"
    :aria-disabled="disabled || undefined"
    :tabindex="disabled ? -1 : 0"
    :style="rootStyle"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @keydown="onKeyDown"
  >
    <div :class="styles.overlay" aria-hidden="true" />
    <div :class="styles.handle" aria-hidden="true" />
  </div>
</template>
