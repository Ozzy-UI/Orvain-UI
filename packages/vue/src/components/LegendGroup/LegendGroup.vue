<script setup lang="ts">
import { getCurrentInstance, useId } from 'vue';
import type { ChartPaint } from '@orvain/utils';
import LegendItem from '../LegendItem/LegendItem.vue';
import type { LegendItemEmphasis, LegendItemSize } from '../LegendItem/LegendItem.vue';
import type { LegendMarkerTheme, LegendMarkerType } from '../LegendMarker/LegendMarker.vue';
import styles from '@orvain/styles/components/LegendGroup/LegendGroup.module.css';

/** One legend entry of the group. */
export interface LegendGroupItem {
  /** Identifies the entry for `hidden` and the `toggle` event (default: the label). */
  key?: string | undefined;
  label: string;
  /** The figure after the label. The `value` slot takes any content instead, e.g. rolling digits. */
  value?: string;
  /** Series colour or a `var(--…)` paint (default `green`). */
  color?: ChartPaint;
  /** Swatch theme (Figma draws Ghost 8%, Ghost 20% and Solid side by side). */
  theme?: LegendMarkerTheme;
  rounded?: boolean;
  /** This entry's marker, in place of the group's `marker` (`none` for a key without one). */
  marker?: LegendMarkerType | 'none' | undefined;
  /** The `art` slot draws this entry's own drawing (e.g. a small chart glyph) in place of its marker. */
  art?: boolean | undefined;
  /** `false` keeps this entry a plain key even when the group has a `toggle` listener (default `true`). */
  toggle?: boolean | undefined;
  /** Class on the entry's LegendItem, e.g. to set its colour or the `--legend-*` hooks. */
  className?: string | undefined;
}

export interface LegendGroupProps {
  /**
   * Group title (Figma "Comparison"). Also names the group for assistive tech.
   * Leave it out for a bare row of legends: the root is then the list itself,
   * named by `aria-label` when it needs a name.
   */
  title?: string | undefined;
  /** The legends; Figma "Legend Count" is their number (Figma shows 2–3). */
  items: LegendGroupItem[];
  /** Legend size (default `lg`, as drawn). */
  size?: LegendItemSize;
  /** Legend marker (default `swatch`, Figma Legend Type v2). */
  marker?: LegendMarkerType;
  /** Bold text when items have a value (default `label`). */
  emphasis?: LegendItemEmphasis;
  /** Puts each value before its label, right after the marker ("3 Syncing"). Default `false`. */
  valueFirst?: boolean;
  /** Keys of the hidden series; with a `toggle` listener the legends become toggle buttons (`aria-pressed`). */
  hidden?: ReadonlySet<string> | undefined;
}

/**
 * A row of legends, with or without a title. The row wraps; its gaps come from
 * the `--legend-group-gap` custom property (default 12px), which a block may set
 * as `<row> <column>` to match its own spacing.
 */
withDefaults(defineProps<LegendGroupProps>(), {
  title: undefined,
  size: 'lg',
  marker: 'swatch',
  emphasis: 'label',
  valueFirst: false,
  hidden: undefined,
});
const emit = defineEmits<{ (e: 'toggle', key: string): void }>();
defineSlots<{ value?(props: { item: LegendGroupItem; index: number }): unknown; art?(props: { item: LegendGroupItem; index: number }): unknown }>();
const inst = getCurrentInstance();
// Legends are toggles only when the parent listens (read on every render, so a listener added later counts).
const listens = () => !!inst?.vnode.props?.onToggle;
const keyOf = (item: LegendGroupItem) => item.key ?? item.label;

const titleId = `orvain-grouped-legend-${useId()}`;
</script>

<template>
  <div v-if="title" role="group" :aria-labelledby="titleId" :class="styles.root">
    <p :id="titleId" :class="styles.title">{{ title }}</p>
    <ul :class="styles.list">
      <li v-for="(item, i) in items" :key="`${keyOf(item)}-${i}`" :class="styles.item">
        <LegendItem
          :label="item.label"
          :value="item.value"
          :color="item.color ?? 'green'"
          :theme="item.theme ?? 'solid'"
          :rounded="item.rounded ?? false"
          :size="size"
          :marker="item.marker ?? marker"
          :emphasis="emphasis"
          :value-first="valueFirst"
          :class="item.className"
          :pressed="listens() && item.toggle !== false ? !hidden?.has(keyOf(item)) : undefined"
          @pressed-change="emit('toggle', keyOf(item))"
        >
          <template v-if="$slots.value" #value><slot name="value" :item="item" :index="i" /></template>
          <template v-if="item.art && $slots.art" #art><slot name="art" :item="item" :index="i" /></template>
        </LegendItem>
      </li>
    </ul>
  </div>
  <ul v-else :class="styles.list">
    <li v-for="(item, i) in items" :key="`${keyOf(item)}-${i}`" :class="styles.item">
      <LegendItem
        :label="item.label"
        :value="item.value"
        :color="item.color ?? 'green'"
        :theme="item.theme ?? 'solid'"
        :rounded="item.rounded ?? false"
        :size="size"
        :marker="item.marker ?? marker"
        :emphasis="emphasis"
        :value-first="valueFirst"
        :class="item.className"
        :pressed="listens() && item.toggle !== false ? !hidden?.has(keyOf(item)) : undefined"
        @pressed-change="emit('toggle', keyOf(item))"
      >
        <template v-if="$slots.value" #value><slot name="value" :item="item" :index="i" /></template>
          <template v-if="item.art && $slots.art" #art><slot name="art" :item="item" :index="i" /></template>
      </LegendItem>
    </li>
  </ul>
</template>
