<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import type { ChartPaint } from '@orvain/utils';
import FlatButton from '../FlatButton/FlatButton.vue';
import LegendMarker from '../LegendMarker/LegendMarker.vue';
import type { LegendMarkerSize, LegendMarkerTheme, LegendMarkerType } from '../LegendMarker/LegendMarker.vue';
import styles from '@orvain/styles/components/LegendItem/LegendItem.module.css';

/**
 * Figma "Size": Large (16px text), Medium (14px), Small (12px), plus `xs`, the
 * flat look of the block legends: 12.5px, a weight-500 muted label, a weight-600
 * value in tabular figures, 6px between marker, label and value. `xs` takes its
 * font family, line height and letter spacing from the surrounding text.
 */
export type LegendItemSize = 'lg' | 'md' | 'sm' | 'xs';

/**
 * Which text is bold when a `value` is shown.
 * - `label`: Figma Type v2 (bold label, muted value). Without a value this is Type v1.
 * - `value`: Figma Type v3 (secondary label, bold value).
 */
export type LegendItemEmphasis = 'label' | 'value';

/**
 * How the item is laid out:
 * - `inline`: marker, label and value hug their content (default).
 * - `row`: a full-width table row: marker and label, then the value and an
 *   optional `share`, each right-aligned in its own column. Made for size `xs`.
 */
export type LegendItemLayout = 'inline' | 'row';

export interface LegendItemProps {
  /** Series name. The `label` slot takes any content instead, e.g. a label with drawn dashes. */
  label?: string | undefined;
  /** Optional figure after the label (Figma "Stats", e.g. "0%"). The `value` slot takes any content instead, e.g. rolling digits. */
  value?: string | undefined;
  /** Bold text when `value` is set (default `label`). */
  emphasis?: LegendItemEmphasis;
  /** Puts the `value` before the label, right after the marker ("3 Syncing"). Default `false`. */
  valueFirst?: boolean;
  /** Figma "Size" (default `md`). */
  size?: LegendItemSize;
  /** `row` layout: a muted figure in a last column ("59%"). Pass an empty string to keep the column in a list where only some rows have one. */
  share?: string | undefined;
  /** `inline` (default) or `row`, a full-width row with value and share columns. */
  layout?: LegendItemLayout;
  /** Figma "Legend Type": `dot` v1, `swatch` v2, `bar` Border (default `dot`), one of the flat keys (`flat-dot`, `flat-square`, `flat-tick` and the rest, see LegendMarker), or `none` for a key without a marker. The `art` slot takes your own drawing in place of the marker. */
  marker?: LegendMarkerType | 'none';
  /** Series colour of the marker, or a `var(--…)` paint (default `grey`). */
  color?: ChartPaint;
  /** `swatch` marker only: Figma Theme (default `solid`). */
  theme?: LegendMarkerTheme;
  /** `swatch` marker only: round swatch (default `false`). */
  rounded?: boolean;
  /**
   * Makes the item a toggle: a `<button>` with `aria-pressed` (shown series
   * `true`, hidden `false`, drawn at the chart "off" opacity). Leave unset for a plain key.
   * Emits `update:pressed` and `pressedChange` with the next state.
   */
  pressed?: boolean | undefined;
}

/**
 * One series key: marker, label and an optional value.
 *
 * Size `xs` reads these custom properties, which a block may set on the item or
 * any ancestor to match its own type:
 * - `--legend-text-size` (12.5px), `--legend-item-gap` (6px, marker to label to value);
 * - `--legend-label-color` (content muted), `--legend-label-weight` (500);
 * - `--legend-value-color` (content primary), `--legend-value-weight` (600).
 * The flat markers read `--legend-marker-size` and `--legend-marker-radius` (see LegendMarker).
 */

const props = withDefaults(defineProps<LegendItemProps>(), {
  label: undefined,
  value: undefined,
  emphasis: 'label',
  valueFirst: false,
  size: 'md',
  share: undefined,
  layout: 'inline',
  marker: 'dot',
  color: 'grey',
  theme: 'solid',
  rounded: false,
  pressed: undefined,
});
const emit = defineEmits<{
  (e: 'update:pressed', pressed: boolean): void;
  (e: 'pressedChange', pressed: boolean): void;
}>();
const slots = defineSlots<{ label?(): unknown; value?(): unknown; art?(): unknown }>();

const SIZE_CLASS: Record<LegendItemSize, string> = {
  lg: styles.sizeLg!,
  md: styles.sizeMd!,
  sm: styles.sizeSm!,
  xs: styles.sizeXs!,
};

/** Every `flat-*` key (and no marker) spaces like the flat keys. */
const markerTypeClass = (marker: LegendMarkerType | 'none'): string =>
  marker === 'dot' ? styles.markerTypeDot! : marker === 'swatch' ? styles.markerTypeSwatch! : marker === 'bar' ? styles.markerTypeBar! : styles.markerTypeFlat!;

/** FlatButton size of a toggle item, by the key's text size. */
const BUTTON_SIZE = { lg: 'sm', md: 'sm', sm: 'xs', xs: 'xs' } as const;

/** Figma: the v1 dot is the 20px frame at every size; the v2 swatch is 20 / 16 / 12. */
const SWATCH_SIZE: Record<LegendItemSize, LegendMarkerSize> = { lg: 'md', md: 'sm', sm: 'xs', xs: 'xs' };

const isToggle = computed(() => props.pressed !== undefined);
const rootClass = computed(() =>
  clsx(
    styles.root,
    SIZE_CLASS[props.size],
    markerTypeClass(props.marker),
    props.emphasis === 'value' && styles.emphasisValue,
    props.layout === 'row' && styles.layoutRow,
    props.layout === 'row' && props.share !== undefined && styles.hasShare,
    isToggle.value && styles.toggle,
  ),
);
const markerSize = computed<LegendMarkerSize>(() =>
  props.marker === 'swatch' ? SWATCH_SIZE[props.size] : 'md',
);
const markerClass = computed(() => clsx(styles.marker, props.marker === 'bar' && styles.markerBar));
// A toggle is a DS FlatButton (tertiary, pill): the pressed look is a shown series.
const rootTag = computed(() => (isToggle.value ? FlatButton : 'span'));
const rootProps = computed(() =>
  isToggle.value
    ? { variant: 'tertiary', intent: 'neutral', pill: true, customContent: true, leftIcon: false, rightIcon: false, size: BUTTON_SIZE[props.size], pressed: props.pressed }
    : {},
);
const hasLabel = computed(() => !!slots.label || (props.label != null && props.label !== ''));
const hasValue = computed(() => !!slots.value || (props.value != null && props.value !== ''));
function onPress() {
  if (!isToggle.value) return;
  emit('update:pressed', !props.pressed);
  emit('pressedChange', !props.pressed);
}
</script>

<template>
  <component :is="rootTag" v-bind="rootProps" :class="rootClass" @click="onPress">
    <span :class="styles.body">
      <span v-if="slots.art" :class="styles.art" aria-hidden="true"><slot name="art" /></span>
      <LegendMarker
        v-else-if="marker !== 'none'"
        :type="marker"
        :color="color"
        :size="markerSize"
        :theme="theme"
        :rounded="rounded"
        :class="markerClass"
      />
      <span v-if="hasValue && valueFirst && layout !== 'row'" :class="styles.value"><slot name="value">{{ value }}</slot></span>
      <span v-if="hasLabel" :class="styles.label"><slot name="label">{{ label }}</slot></span>
    </span>
    <span v-if="layout === 'row' || (hasValue && !valueFirst)" :class="styles.value"><slot name="value">{{ value }}</slot></span>
    <span v-if="layout === 'row' && share !== undefined" :class="styles.share">{{ share }}</span>
  </component>
</template>
