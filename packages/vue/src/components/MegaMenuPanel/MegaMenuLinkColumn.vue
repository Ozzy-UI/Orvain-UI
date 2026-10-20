<script setup lang="ts">
import { useId } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import MegaMenuLink from '../MegaMenuLink/MegaMenuLink.vue';
import type { MegaMenuLinkBadgeTone } from '../MegaMenuLink/MegaMenuLink.vue';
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
  /** Defaults to `success`. */
  badgeTone?: MegaMenuLinkBadgeTone;
  /** Brand logo (integrations grid); the row then shows the logo instead of a tile. */
  logoSrc?: string;
  /** Glyph in the row's tile (defaults to the chevron). */
  icon?: IconSource;
  /** Tint of the tile. Defaults to `neutral`. */
  tone?: MegaMenuPanelTone;
}

export interface MegaMenuLinkColumnProps {
  /** Column header ("Why teams switch"). Names the list. */
  title?: string;
  /** Keep an empty header row when there is no title (an untitled column next to a titled one). */
  keepHeader?: boolean;
  links: MegaMenuLinkItem[];
  /** Tile box in px: 40 (grid panels, default) or 48 (list panels). */
  tileSize?: 40 | 48;
}

/*
 * MegaMenuLinkColumn — one column of a mega-menu panel: an optional header and a
 * list of `MegaMenuLink` links (`<ul>` named by its header; WAI-ARIA disclosure
 * navigation, so no menu roles).
 */
const props = withDefaults(defineProps<MegaMenuLinkColumnProps>(), { keepHeader: false, tileSize: 40 });

/** Emitted after a row's own `onSelect` (a parent panel uses it to close). */
const emit = defineEmits<{ select: [link: MegaMenuLinkItem] }>();

const headingId = useId();

const tileFor = (l: MegaMenuLinkItem) => ({ intent: l.tone ?? 'neutral', size: props.tileSize, ...(l.icon && { icon: l.icon }) });

function onRowClick(l: MegaMenuLinkItem) {
  l.onSelect?.();
  emit('select', l);
}
</script>

<template>
  <div :class="styles.column">
    <p v-if="title" :id="headingId" :class="styles.heading">{{ title }}</p>
    <span v-else-if="keepHeader" :class="clsx(styles.heading, styles.headingSpacer)" aria-hidden="true" />
    <ul :class="styles.list" :aria-labelledby="title ? headingId : undefined">
      <li v-for="l in links" :key="l.label">
        <MegaMenuLink
          :type="l.logoSrc ? 'brand' : 'leftIcon'"
          :tile="tileFor(l)"
          :label="l.label"
          :description="l.description"
          :badge="l.badge"
          :badge-tone="l.badgeTone ?? 'success'"
          :logo-src="l.logoSrc"
          :href="l.href"
          :on-click="() => onRowClick(l)"
        />
      </li>
    </ul>
  </div>
</template>
