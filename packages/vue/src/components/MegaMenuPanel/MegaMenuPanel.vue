<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import MegaMenuBanner from '../MegaMenuBanner/MegaMenuBanner.vue';
import type { MegaMenuBannerProps } from '../MegaMenuBanner/MegaMenuBanner.vue';
import type { MegaMenuSize } from '../MegaMenuLink/MegaMenuLink.vue';
import MegaMenuFooterBar from './MegaMenuFooterBar.vue';
import type { MegaMenuFooterBarProps } from './MegaMenuFooterBar.vue';
import MegaMenuLinkColumn from './MegaMenuLinkColumn.vue';
import type { MegaMenuLinkItem } from './MegaMenuLinkColumn.vue';
import styles from '@orvain/styles/components/MegaMenuPanel/MegaMenuPanel.module.css';

/** One column: an optional header over its rows. */
export interface MegaMenuPanelColumn {
  title?: string;
  links: MegaMenuLinkItem[];
}

/** What a panel shows; `Navbar` mega items take the same shape. */
export interface MegaMenuPanelContent {
  columns: MegaMenuPanelColumn[];
  /** Tile box of the rows in px: 40 (grid panels, default) or 48 (list panels). */
  tileSize?: 40 | 48;
  /** Banner beside the lists: Blog Content (flush, right) or Sub List (boxed). */
  aside?: MegaMenuBannerProps;
  footer?: MegaMenuFooterBarProps;
}

export interface MegaMenuPanelProps extends Omit<MegaMenuPanelContent, 'columns'> {
  /** The columns (leave out when the default slot draws the body). */
  columns?: MegaMenuPanelColumn[];
  /**
   * Scale. `sm` (compact): the navbar panels (780px, compact columns 6px apart with
   * no dividers, a hairline footer strip). Defaults to `lg`.
   */
  size?: MegaMenuSize;
  /** No card (border, fill, radius, shadow, padding, enter motion): for a panel inside a nav popover that draws the card. */
  bare?: boolean;
}

/*
 * MegaMenuPanel — the mega-menu panel of the Navbar (orvain.dev navbar blocks): a
 * 32px-radius card of `MegaMenuLinkColumn` columns split by dividers, an optional
 * `MegaMenuBanner` and a `MegaMenuFooterBar`. The Navbar renders its panels with it,
 * so a standalone MegaMenuPanel is the same panel. It is panel content for a
 * WAI-ARIA disclosure navigation: links in labelled lists, no menu roles.
 *
 * `size="sm"` is the navbar panels' scale; `bare` drops the card for a
 * panel inside a nav popover, and the default slot can draw the body (it
 * replaces the columns and the banner).
 *
 * Narrow layouts follow the nearest `orvain-mega-menu` size container (the
 * Navbar is one): below 760px the columns wrap and the banner moves under them.
 */
const props = withDefaults(defineProps<MegaMenuPanelProps>(), { columns: () => [], size: 'lg', bare: false });
defineSlots<{ default?(): unknown }>();

/** Emitted after a row's own `onSelect` (the Navbar closes the panel with it). */
const emit = defineEmits<{ select: [link: MegaMenuLinkItem] }>();

const titled = computed(() => props.columns.some((c) => c.title));
const logos = computed(() => props.columns.length > 0 && props.columns.every((c) => c.links.every((l) => l.logoSrc || l.logo)));
</script>

<template>
  <div
    :class="
      clsx(
        styles.menu,
        size === 'sm' && styles.menuCompact,
        bare && styles.bare,
        logos && styles.logos,
        aside && styles.withAside,
        aside?.type === 'blogContent' && styles.flushAside,
      )
    "
  >
    <slot v-if="$slots.default" />
    <div v-else :class="styles.body">
      <div :class="styles.columns">
        <MegaMenuLinkColumn
          v-for="(col, i) in columns"
          :key="col.title ?? i"
          :title="col.title"
          :keep-header="titled"
          :links="col.links"
          :size="size"
          :tile-size="tileSize"
          @select="(l) => emit('select', l)"
        />
      </div>
      <div v-if="aside" :class="styles.aside"><MegaMenuBanner v-bind="aside" /></div>
    </div>
    <MegaMenuFooterBar v-if="footer" :size="size" v-bind="footer" />
  </div>
</template>
