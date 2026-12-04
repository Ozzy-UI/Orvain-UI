<script setup lang="ts">
import { titleWhenCut } from '@orvain/utils';
import { computed } from 'vue';
import { clsx } from 'clsx';
import { chartColorVar, type ChartPaint } from '@orvain/utils';
import Divider from '../Divider/Divider.vue';
import LegendMarker from '../LegendMarker/LegendMarker.vue';
import styles from '@orvain/styles/components/ChartTooltip/ChartTooltip.module.css';

/** Where the card sits relative to the anchor dot. */
export type ChartTooltipSide = 'top' | 'right' | 'bottom' | 'left';
/** How the card lines up with the dot along that side. */
export type ChartTooltipAlign = 'start' | 'center' | 'end';

/**
 * The card's look:
 * - `default`: the Figma "ForceTip Banner" (radius 16, padding 12, an anchor dot);
 * - `compact`: the chart value card (radius 8, padding 8 / 10, 150–260px wide,
 *   rows of dot · label · value), the look of every metric chart's hover card;
 * - `dark`: a dark inverse tip (radius 10, 12.5px semibold), one line of text
 *   with an optional `<small>` note or `<KbdKey size="2xs" surface="ink">` key after it.
 */
export type ChartTooltipVariant = 'default' | 'compact' | 'dark';

/** One "Chart Legends" row in the card. */
export interface ChartTooltipItem {
  /** Series name (Figma "Revenue"). */
  label: string;
  /** Formatted value (Figma "$6.8k"). */
  value: string;
  /**
   * Legend dot colour (default `green`, as drawn). In the `compact` card a
   * row without `color` or `marker` has no dot.
   */
  color?: ChartPaint;
  /** `compact`: the row draws the `marker` slot (your own 8px marker, a texture swatch) instead of the dot. */
  marker?: boolean;
  /** `compact`: the row the pointer is on; its label turns primary and semibold. */
  active?: boolean | undefined;
}

export interface ChartTooltipProps {
  /** The card's look (default `default`, the Figma ForceTip). */
  variant?: ChartTooltipVariant;
  /** Card heading (Figma "May 2026"); the text of a `dark` tip. */
  title?: string;
  /** Legend rows. */
  items?: ChartTooltipItem[];
  /** Footer line under a divider (Figma "Selected"). Omit to hide both. */
  footer?: string;
  /** Card position relative to the dot (default `top`). */
  side?: ChartTooltipSide;
  /** Card alignment along that side (default `center`). */
  align?: ChartTooltipAlign;
  /** Show the anchor dot (Figma "Legend"; default true for `default`, false for `compact` and `dark`). */
  anchor?: boolean;
  /** Anchor dot colour (default `blue`). */
  anchorColor?: ChartPaint;
  /** ARIA role (default `tooltip`). */
  role?: string;
}

const props = withDefaults(defineProps<ChartTooltipProps>(), {
  variant: 'default',
  title: undefined,
  items: () => [],
  footer: undefined,
  side: 'top',
  align: 'center',
  anchor: undefined,
  anchorColor: 'blue',
  role: 'tooltip',
});

defineSlots<{
  /** Extra content after the rows (after the title in a `dark` tip). */
  default?: () => unknown;
  /** `compact`: the marker of a row whose item sets `marker` (your own 8px swatch). */
  marker?: (props: { item: ChartTooltipItem; index: number }) => unknown;
}>();

const SIDE_CLASS: Record<ChartTooltipSide, string> = {
  top: styles.sideTop!,
  right: styles.sideRight!,
  bottom: styles.sideBottom!,
  left: styles.sideLeft!,
};

const ALIGN_CLASS: Record<ChartTooltipAlign, string | undefined> = {
  start: styles.alignStart,
  center: undefined,
  end: styles.alignEnd,
};

const showAnchor = computed(() => props.anchor ?? props.variant === 'default');

const rootClass = computed(() =>
  clsx(styles.root, SIDE_CLASS[props.side], ALIGN_CLASS[props.align]),
);

const dotStyle = (color: ChartPaint) => ({ '--chart-tooltip-dot': chartColorVar(color, 'dot') });
</script>

<template>
  <span v-if="variant === 'dark'" :role="role" :class="[styles.root, styles.dark]">{{ title }}<slot /></span>
  <div v-else-if="variant === 'compact'" :role="role" :class="[styles.root, styles.compact]">
    <p v-if="title != null" :class="styles.title">{{ title }}</p>
    <ul v-if="items.length > 0" :class="styles.items">
      <li
        v-for="(item, i) in items"
        :key="`${item.label}-${i}`"
        :class="[styles.item, !(item.marker || item.color) && styles.itemPlain, item.active && styles.itemActive]"
      >
        <slot v-if="item.marker" name="marker" :item="item" :index="i" />
        <span v-else-if="item.color" :class="styles.compactDot" :style="dotStyle(item.color)" aria-hidden="true" />
        <span :class="styles.itemLabel">{{ item.label }}</span>
        <span :class="styles.itemValue">{{ item.value }}</span>
      </li>
    </ul>
    <slot />
    <template v-if="footer">
      <Divider :decorative="false" />
      <p :class="styles.footer">{{ footer }}</p>
    </template>
  </div>
  <div v-else :role="role" :class="rootClass">
    <div :class="styles.card">
      <p v-if="title" :class="styles.title" @pointerenter="titleWhenCut">{{ title }}</p>
      <ul v-if="items.length > 0" :class="styles.items">
        <li v-for="(item, i) in items" :key="`${item.label}-${i}`" :class="styles.item">
          <span :class="styles.itemBody">
            <LegendMarker type="dot" :color="item.color ?? 'green'" :class="styles.dot" />
            <span :class="styles.itemValue">{{ item.value }}</span>
          </span>
          <span :class="styles.itemLabel">{{ item.label }}</span>
        </li>
      </ul>
      <slot />
      <template v-if="footer">
        <Divider :decorative="false" />
        <p :class="styles.footer" @pointerenter="titleWhenCut">{{ footer }}</p>
      </template>
    </div>
    <LegendMarker
      v-if="showAnchor"
      type="dot"
      :color="anchorColor"
      :class="styles.dot"
      data-anchor=""
    />
  </div>
</template>
