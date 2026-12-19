<script setup lang="ts">
import { useId, type VNode } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import MegaMenuLink from '../MegaMenuLink/MegaMenuLink.vue';
import type { MegaMenuLinkBadgeTone, MegaMenuSize } from '../MegaMenuLink/MegaMenuLink.vue';
import styles from '@orvain/styles/components/MegaMenuPanel/MegaMenuPanel.module.css';

/** Tile tints: the panels colour-code their columns. */
export type MegaMenuPanelTone = 'neutral' | 'brand' | 'purple' | 'success';

/** One row of a mega-menu column, drawn by `MegaMenuLink`. */
export interface MegaMenuLinkItem {
  label: string;
  description?: string;
  href?: string;
  onSelect?: () => void;
  /** Pill after the label ("New"). */
  badge?: string;
  /** Defaults to `brand`. */
  badgeTone?: MegaMenuLinkBadgeTone;
  /** Brand logo (integrations grid); the row then shows the logo instead of a tile. */
  logoSrc?: string;
  /** A logo node (a `Logo`) for the brand row, in place of `logoSrc`. */
  logo?: VNode;
  /** Glyph in the row's tile (defaults to the chevron). */
  icon?: IconSource;
  /** Tint of the tile. Defaults to `neutral` (`sm` columns: `brand`). */
  tone?: MegaMenuPanelTone;
}

export interface MegaMenuLinkColumnProps {
  /** Column header ("Why teams switch"). Names the list. */
  title?: string;
  /** Keep an empty header row when there is no title (an untitled column next to a titled one). */
  keepHeader?: boolean;
  links: MegaMenuLinkItem[];
  /** Row scale. `sm` (compact): the navbar panels (heading, 53px rows, 2px apart). Defaults to `lg`. */
  size?: MegaMenuSize;
  /** Tile box in px: 40 (grid panels, default) or 48 (list panels). `lg` only. */
  tileSize?: 40 | 48;
}

/*
 * MegaMenuLinkColumn — one column of a mega-menu panel: an optional header and a
 * list of `MegaMenuLink` links (`<ul>` named by its header; WAI-ARIA disclosure
 * navigation, so no menu roles). `size="sm"` is the navbar panels' column:
 * a quiet heading over compact rows. Scoped slot `link` ({ link, index })
 * draws each row instead of the default `MegaMenuLink` (inside the `<li>`): for
 * rows that need their own listeners, data attributes or slots.
 */
const props = withDefaults(defineProps<MegaMenuLinkColumnProps>(), { keepHeader: false, size: 'lg', tileSize: 40 });
defineSlots<{ link?(p: { link: MegaMenuLinkItem; index: number }): unknown }>();

/** Emitted after a row's own `onSelect` (a parent panel uses it to close). */
const emit = defineEmits<{ select: [link: MegaMenuLinkItem] }>();

const headingId = useId();

const tileFor = (l: MegaMenuLinkItem) =>
  props.size === 'sm'
    ? { ...(l.tone && { intent: l.tone }), ...(l.icon && { icon: l.icon }) }
    : { intent: l.tone ?? 'neutral', size: props.tileSize, ...(l.icon && { icon: l.icon }) };

function onRowClick(l: MegaMenuLinkItem) {
  l.onSelect?.();
  emit('select', l);
}
</script>

<template>
  <div :class="clsx(styles.column, size === 'sm' && styles.columnCompact)">
    <p v-if="title" :id="headingId" :class="styles.heading">{{ title }}</p>
    <span v-else-if="keepHeader" :class="clsx(styles.heading, styles.headingSpacer)" aria-hidden="true" />
    <ul :class="styles.list" :aria-labelledby="title ? headingId : undefined">
      <li v-for="(l, i) in links" :key="l.label">
        <slot v-if="$slots.link" name="link" :link="l" :index="i" />
        <MegaMenuLink
          v-else
          :type="l.logoSrc || l.logo ? 'brand' : 'leftIcon'"
          :size="size"
          :tile="tileFor(l)"
          :label="l.label"
          :description="l.description"
          :badge="l.badge"
          :badge-tone="l.badgeTone ?? 'brand'"
          :logo-src="l.logoSrc"
          :href="l.href"
          :on-click="() => onRowClick(l)"
        >
          <template v-if="l.logo" #logo><component :is="() => l.logo" /></template>
        </MegaMenuLink>
      </li>
    </ul>
  </div>
</template>
