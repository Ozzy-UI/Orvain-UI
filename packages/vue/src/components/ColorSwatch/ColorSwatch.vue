<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/ColorSwatch/ColorSwatch.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export type ColorDotColor =
  | 'gray'
  | 'blue'
  | 'orange'
  | 'red'
  | 'green'
  | 'yellow'
  | 'purple'
  | 'sky'
  | 'pink'
  | 'teal'
  /* Website-match swatch ramp (orvain.dev colour pickers): blue primitives 50…950 + black. */
  | 'blue50'
  | 'blue100'
  | 'blue300'
  | 'blue600'
  | 'blue800'
  | 'navy'
  | 'black';

/** Swatch size: `md` = Figma Color Dots 24px, `lg` = 32px (orvain.dev colour pickers). */
export type ColorDotSize = 'md' | 'lg';

export interface ColorSwatchProps {
  /** Figma "Color" — swatch palette (default `gray`). */
  color?: ColorDotColor;
  /** Swatch size: `md` 24px (Figma, default) or `lg` 32px (orvain.dev colour pickers). */
  size?: ColorDotSize;
  /** Any CSS colour drawn in place of the palette fill (e.g. a colour being edited).
   *  `color` still names the swatch for assistive tech. */
  fill?: string;
  /** Controlled selected state (Figma "State=Selected") — use with v-model:checked. */
  checked?: boolean;
  /** Uncontrolled initial selected state — ignored when `checked` is provided. */
  defaultChecked?: boolean;
  disabled?: boolean;
  name?: string;
  value?: string | number;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
  id?: string;
}

const props = withDefaults(defineProps<ColorSwatchProps>(), {
  color: 'gray',
  size: 'md',
  /* Keep `checked` undefined when absent: Vue's Boolean casting would turn it
     into `false`, and `checked ?? defaultChecked` would never reach the default. */
  checked: undefined,
  defaultChecked: false,
  disabled: false,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'change', event: Event): void;
}>();

/** Figma "Color" → root modifier class. */
const COLOR_CLASS: Record<ColorDotColor, string> = {
  gray: styles.colorGray!,
  blue: styles.colorBlue!,
  orange: styles.colorOrange!,
  red: styles.colorRed!,
  green: styles.colorGreen!,
  yellow: styles.colorYellow!,
  purple: styles.colorPurple!,
  sky: styles.colorSky!,
  pink: styles.colorPink!,
  teal: styles.colorTeal!,
  blue50: styles.colorBlue50!,
  blue100: styles.colorBlue100!,
  blue300: styles.colorBlue300!,
  blue600: styles.colorBlue600!,
  blue800: styles.colorBlue800!,
  navy: styles.colorNavy!,
  black: styles.colorBlack!,
};

/** Human label fallback for the icon-only swatch (capitalised colour name). */
const COLOR_LABEL: Record<ColorDotColor, string> = {
  gray: 'Gray',
  blue: 'Blue',
  orange: 'Orange',
  red: 'Red',
  green: 'Green',
  yellow: 'Yellow',
  purple: 'Purple',
  sky: 'Sky',
  pink: 'Pink',
  teal: 'Teal',
  blue50: 'Blue 50',
  blue100: 'Blue 100',
  blue300: 'Blue 300',
  blue600: 'Blue 600',
  blue800: 'Blue 800',
  navy: 'Navy',
  black: 'Black',
};

const colorClass = computed(() => COLOR_CLASS[props.color]);
const resolvedAriaLabel = computed(() =>
  ariaLabel.value ?? (props.ariaLabelledby ? undefined : COLOR_LABEL[props.color]),
);

function onChange(event: Event) {
  const target = event.target as HTMLInputElement;
  emit('update:checked', target.checked);
  emit('checkedChange', target.checked);
  emit('change', event);
}
</script>

<template>
  <span
    :class="clsx(styles.root, colorClass, size === 'lg' && styles.sizeLg, $attrs.class as string)"
    :style="fill ? { '--cmp-fill': fill } : undefined"
    v-bind="restAttrs()"
  >
    <input
      :id="id"
      type="radio"
      :class="styles.input"
      :checked="checked ?? defaultChecked"
      :disabled="disabled || undefined"
      :name="name"
      :value="value"
      :aria-label="resolvedAriaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-describedby="ariaDescribedby"
      @change="onChange"
    />
    <span :class="styles.dot" aria-hidden="true" />
  </span>
</template>
