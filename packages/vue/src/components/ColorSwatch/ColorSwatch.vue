<script setup lang="ts">
import { computed, inject } from 'vue';
import { clsx } from 'clsx';
import { RADIO_GROUP_KEY } from '../RadioGroup/context';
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

/** Swatch size: `md` = Figma Color Dots 24px, `lg` = 32px (orvain.dev colour pickers), `sm` = a 14px disc in a 28px box,
 *  `xs` = 16px, for a swatch inside a chip or a line of text. */
export type ColorDotSize = 'xs' | 'sm' | 'md' | 'lg';

/** Swatch shape: `circle` (default) or `tile`, a rounded square that can also be stretched wide (a gradient preset). */
export type ColorSwatchShape = 'circle' | 'tile';

/** Colour of the ring round the chosen swatch: `color` (its own colour, default) or `ink`.
 *  Use `ink` with a `fill` that is not one plain colour (a gradient, a see-through colour). */
export type ColorSwatchRing = 'color' | 'ink';

export interface ColorSwatchProps {
  /** Figma "Color" — swatch palette (default `gray`). */
  color?: ColorDotColor;
  /** Swatch size: `md` 24px (Figma, default), `lg` 32px (orvain.dev colour pickers), `sm`, a 14px disc in a 28px box, or `xs` 16px. */
  size?: ColorDotSize;
  /** Any CSS colour drawn in place of the palette fill (e.g. a colour being edited).
   *  `color` still names the swatch for assistive tech. */
  fill?: string;
  /** Swatch shape: `circle` (default) or `tile`, a rounded square. A tile always wears the ink ring. */
  shape?: ColorSwatchShape;
  /** Ring round the chosen swatch: its own `color` (default) or `ink`. */
  ring?: ColorSwatchRing;
  /** Button mode: the swatch is a plain `<button>` (not a radio) that opens something, such as a
   *  colour picker in a popover. Give it an `aria-label`; it emits `click`, and `aria-haspopup`
   *  and `aria-expanded` pass through. Default `false`. */
  button?: boolean;
  /** Button mode only: draws the ink ring, for a swatch whose popover is open. */
  selected?: boolean;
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
  /** Menu mode: the swatch is a `menuitemradio` button (not a native radio), for a colour
   *  grid inside a menu. Pass `checked` for the chosen colour; a click emits
   *  `update:checked` / `checkedChange` with `true`. Roving focus and arrow keys stay with
   *  the menu; the swatch is `tabindex="-1"`. Default `false`. */
  menuItem?: boolean;
  /** Display mode: `false` draws a plain swatch in a `<span>` (no radio, no button), for a colour
   *  shown inside another control such as a DropdownMenuItem. It is hidden from assistive tech
   *  unless you give it an `aria-label` (then it is an image with that name). Default `true`. */
  interactive?: boolean;
}

const props = withDefaults(defineProps<ColorSwatchProps>(), {
  color: 'gray',
  size: 'md',
  shape: 'circle',
  ring: 'color',
  button: false,
  selected: false,
  /* Keep `checked` undefined when absent: Vue's Boolean casting would turn it
     into `false`, and `checked ?? defaultChecked` would never reach the default. */
  checked: undefined,
  defaultChecked: false,
  disabled: false,
  menuItem: false,
  interactive: true,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  (e: 'update:checked', value: boolean): void;
  (e: 'checkedChange', value: boolean): void;
  (e: 'change', event: Event): void;
  /** The swatch was pressed (every mode; in button mode it is the only event). */
  (e: 'click', event: MouseEvent): void;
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

const lookClass = computed(() =>
  clsx(
    styles.root,
    COLOR_CLASS[props.color],
    props.size === 'lg' && styles.sizeLg,
    props.size === 'sm' && styles.sizeSm,
    props.size === 'xs' && styles.sizeXs,
    props.shape === 'tile' && styles.shapeTile,
    (props.ring === 'ink' || props.shape === 'tile') && styles.ringInk,
  ),
);
const resolvedAriaLabel = computed(() =>
  ariaLabel.value ?? (props.ariaLabelledby ? undefined : COLOR_LABEL[props.color]),
);

function onMenuClick(event: MouseEvent) {
  emit('click', event);
  emit('update:checked', true);
  emit('checkedChange', true);
  emit('change', event);
}

// Radio-group mode: inside a <RadioGroup>, a swatch with a `value` takes the group's
// name, checked state and disabled flag, and selects its value on change (as <Radio> does).
const group = inject(RADIO_GROUP_KEY, null);
const inGroup = computed(() => group != null && props.value !== undefined);
const isChecked = computed(() =>
  inGroup.value && group != null ? group.value.value === String(props.value) : (props.checked ?? props.defaultChecked),
);
const inputName = computed(() => (inGroup.value && group != null ? group.name.value : props.name));
const isDisabled = computed(() => props.disabled || (group?.disabled.value ?? false));

function onChange(event: Event) {
  const target = event.target as HTMLInputElement;
  emit('update:checked', target.checked);
  emit('checkedChange', target.checked);
  emit('change', event);
  if (inGroup.value && group != null && target.checked) group.select(String(props.value));
}
</script>

<template>
  <span
    v-if="!interactive"
    :id="id"
    :class="clsx(lookClass, styles.display, $attrs.class as string)"
    :style="fill ? { '--cmp-fill': fill } : undefined"
    :role="ariaLabel ? 'img' : undefined"
    :aria-label="ariaLabel"
    :aria-hidden="ariaLabel ? undefined : 'true'"
  >
    <span :class="styles.dot" aria-hidden="true" />
  </span>
  <button
    v-else-if="button"
    :id="id"
    type="button"
    :class="clsx(lookClass, styles.button, selected && styles.selected, $attrs.class as string)"
    :style="fill ? { '--cmp-fill': fill } : undefined"
    :aria-label="resolvedAriaLabel"
    :aria-labelledby="ariaLabelledby"
    :aria-describedby="ariaDescribedby"
    :disabled="disabled || undefined"
    v-bind="restAttrs()"
    @click="emit('click', $event)"
  >
    <span :class="styles.dot" aria-hidden="true" />
  </button>
  <button
    v-else-if="menuItem"
    :id="id"
    type="button"
    role="menuitemradio"
    tabindex="-1"
    :class="clsx(lookClass, styles.menuItem, $attrs.class as string)"
    :style="fill ? { '--cmp-fill': fill } : undefined"
    :aria-checked="checked ? 'true' : 'false'"
    :aria-label="resolvedAriaLabel"
    :aria-labelledby="ariaLabelledby"
    :aria-describedby="ariaDescribedby"
    :disabled="disabled || undefined"
    v-bind="restAttrs()"
    @click="onMenuClick"
  >
    <span :class="styles.dot" aria-hidden="true" />
  </button>
  <span
    v-else
    :class="clsx(lookClass, $attrs.class as string)"
    :style="fill ? { '--cmp-fill': fill } : undefined"
    v-bind="restAttrs()"
  >
    <input
      :id="id"
      type="radio"
      :class="styles.input"
      :checked="isChecked"
      :disabled="isDisabled || undefined"
      :name="inputName"
      :value="value"
      :aria-label="resolvedAriaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-describedby="ariaDescribedby"
      @change="onChange"
      @click="emit('click', $event)"
    />
    <span :class="styles.dot" aria-hidden="true" />
  </span>
</template>
