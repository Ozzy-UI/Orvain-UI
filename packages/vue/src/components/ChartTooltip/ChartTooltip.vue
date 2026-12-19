<script setup lang="ts">
import { chartConstants, titleWhenCut } from '@orvain/utils';
import { computed, ref, useSlots } from 'vue';
import { type ChartPaint } from '@orvain/utils';
import { floatingClass, useFloating } from '../../internal/useFloating';
import Badge from '../Badge/Badge.vue';
import LegendMarker from '../LegendMarker/LegendMarker.vue';
import styles from '@orvain/styles/components/ChartTooltip/ChartTooltip.module.css';

/** Where the floating card sits next to the element that holds it. */
export type ChartTooltipSide = 'top' | 'right' | 'bottom' | 'left';
/** How the floating card lines up with that element along its side. */
export type ChartTooltipAlign = 'start' | 'center' | 'end';
/** Tone of the header badge: the soft Badge intents a chart state uses. */
export type ChartTooltipBadgeIntent = 'brand' | 'neutral' | 'success' | 'warning' | 'error';

/** A soft Badge at the end of the header band ("Selected", "Biggest drop"). */
export interface ChartTooltipBadge {
  label: string;
  /** Default `brand`. */
  intent?: ChartTooltipBadgeIntent | undefined;
}

/** One row of the card: key · name · value. */
export interface ChartTooltipItem {
  /** Series name ("Revenue"). */
  label: string;
  /** Formatted value ("$6.8k"), or the text that says it is missing ("No data") when `missing` is set. */
  value: string;
  /** Series colour of the key. A row without `color` or `marker` has no key. */
  color?: ChartPaint | undefined;
  /** The row draws the `marker` slot (your own 8px key, a texture swatch) instead of the dot. */
  marker?: boolean | undefined;
  /** The row the pointer is on: its value takes the brand colour. */
  active?: boolean | undefined;
  /** The point has no value: a hollow grey key and a muted value. */
  missing?: boolean | undefined;
  /** The sum of the rows above: set apart by a hairline, label and value in primary ink. */
  total?: boolean | undefined;
}

export interface ChartTooltipProps {
  /** Header band text ("May 2026"). Without a title or badge there is no band. */
  title?: string | undefined;
  /** Soft badge at the end of the header band. */
  badge?: ChartTooltipBadge | undefined;
  /** Rows. */
  items?: ChartTooltipItem[] | undefined;
  /** Floating card position next to its element (default `top`). */
  side?: ChartTooltipSide;
  /** Floating card alignment along that side (default `center`). */
  align?: ChartTooltipAlign;
  /**
   * Float the card: it goes to the top layer and is placed next to the element
   * that holds it, flipping and shifting at the viewport edge, and fades in.
   * Mount it only while it is shown.
   */
  floating?: boolean | undefined;
  /** ARIA role (default `tooltip`). */
  role?: string;
}

/**
 * The chart hover card, ONE look in both themes: a surface-light card with the
 * lightest hairline, radius lg and the one soft shadow; a header band on
 * surface-softer (title, optional soft badge) over the rows (key · name · value).
 */
const props = withDefaults(defineProps<ChartTooltipProps>(), {
  title: undefined,
  badge: undefined,
  items: () => [],
  side: 'top',
  align: 'center',
  floating: false,
  role: 'tooltip',
});

defineSlots<{
  /** Free content in the body, after the rows (a sentence, a note in `<small>`). */
  default?: () => unknown;
  /** The key of a row whose item sets `marker` (your own 8px swatch). */
  marker?: (props: { item: ChartTooltipItem; index: number }) => unknown;
}>();

const slots = useSlots();

const root = ref<HTMLElement | null>(null);
// Places the card next to the element it sits in (the cell, bar or column it describes).
useFloating({
  open: () => props.floating,
  anchor: () => root.value?.parentElement ?? null,
  floating: () => root.value,
  options: () => ({ side: props.side, align: props.align, offset: chartConstants.CHART_SIZE.floatOffset, flip: true, shift: true }),
});

const head = computed(() => !!props.title || !!props.badge);
const body = computed(() => props.items.length > 0 || !!slots.default);
</script>

<template>
  <div ref="root" :role="role" :class="[styles.root, floating && [floatingClass, styles.float]]">
    <div v-if="head" :class="styles.head">
      <p v-if="title" :class="styles.title" @pointerenter="titleWhenCut">{{ title }}</p>
      <Badge v-if="badge" :class="styles.badge" appearance="soft" pill size="2xs" :intent="badge.intent ?? 'brand'" :label="badge.label" />
    </div>
    <div v-if="body" :class="styles.body">
      <ul v-if="items.length > 0" :class="styles.items">
        <li
          v-for="(item, i) in items"
          :key="`${item.label}-${i}`"
          :class="[
            styles.item,
            !(item.missing || item.marker || item.color) && styles.itemPlain,
            item.active && styles.itemActive,
            item.missing && styles.itemMissing,
            item.total && styles.itemTotal,
          ]"
        >
          <LegendMarker v-if="item.missing" type="flat-ring" color="grey" />
          <slot v-else-if="item.marker" name="marker" :item="item" :index="i" />
          <LegendMarker v-else-if="item.color" type="flat-dot" :color="item.color" />
          <span :class="styles.itemLabel">{{ item.label }}</span>
          <span :class="styles.itemValue">{{ item.value }}</span>
        </li>
      </ul>
      <div v-if="$slots.default" :class="styles.note"><slot /></div>
    </div>
  </div>
</template>
