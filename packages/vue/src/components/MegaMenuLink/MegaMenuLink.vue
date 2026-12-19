<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { iconMegaChevronRight } from '@orvain/icons';
import Badge, { type BadgeIntent } from '../Badge/Badge.vue';
import IconTile from '../IconTile/IconTile.vue';
import Image from '../Image/Image.vue';
import IconBase from '../Icon/IconBase.vue';
import type { IconTileProps } from '../IconTile/IconTile.vue';
import styles from '@orvain/styles/components/MegaMenuLink/MegaMenuLink.module.css';

/**
 * Row kinds of the mega-menu panels:
 * - `leftIcon`: tinted icon tile, label, description (product and resource lists)
 * - `brand`: brand logo, name, domain (integrations grid)
 * - `image`: small picture tile over a title and a meta line (Sub List banner rows)
 */
export type MegaMenuLinkType = 'leftIcon' | 'brand' | 'image';

/**
 * Row scale: `lg` (default; 74px rows, 18px titles, 40px tinted tile) or
 * `sm`, the compact scale (the navbar panels: 53px rows, 14px titles, 36px solid tile).
 */
export type MegaMenuSize = 'lg' | 'sm';

/** `leftIcon` tile, drawn by `IconTile`. */
export type MegaMenuLinkTile = Pick<IconTileProps, 'appearance' | 'intent' | 'size' | 'shape' | 'icon'> & {
  /** A custom fill (a brand colour); wins over the intent. */
  color?: string;
  /** A hairline inside the tile, so a dark fill holds on a dark card. */
  ring?: boolean;
  /** Glyph stroke on the 24 grid (`sm` only; default 1.6). */
  strokeWidth?: number;
};

export type MegaMenuLinkBadgeTone = 'brand' | 'success' | 'neutral';

export interface MegaMenuLinkProps {
  type?: MegaMenuLinkType;
  /** Row scale. Defaults to `lg`. */
  size?: MegaMenuSize;
  label: string;
  /** Line under the label. */
  description?: string;
  /** Pill badge after the label ("New"). */
  badge?: string;
  badgeTone?: MegaMenuLinkBadgeTone;
  /**
   * `leftIcon`: the tile. Defaults to a 40px solid neutral tile with the chevron
   * (`sm`: a 36px solid brand tile, IconTile `tone`).
   */
  tile?: Partial<MegaMenuLinkTile>;
  /** `brand`: logo image URL (decorative). The `logo` slot draws a node (a `Logo`) instead. */
  logoSrc?: string;
  /** `image`: picture URL (decorative). The `media` slot draws a node (an `Avatar`, an `Image`) instead. */
  imageSrc?: string;
  /** Renders a link. */
  href?: string;
  /** Renders a button (when there is no `href`). */
  onClick?: (event: MouseEvent) => void;
  /** The element, when it is not given by `href` / `onClick` (a button whose clicks a parent handles). */
  as?: 'a' | 'button' | 'div';
  /** A parent draws one hover highlight for all rows (a glider), so the row itself stays clear on hover. */
  sharedHighlight?: boolean;
  id?: string;
}

/*
 * MegaMenuLink — one row of a mega-menu panel: a leading visual (icon tile,
 * logo or picture), the label with an optional badge, and a description.
 * `href` renders a link, `onClick` a button (or `as` picks the element);
 * otherwise a static row. Hover washes the row in the lightest grey;
 * focus draws the focus ring. `size="sm"` is the navbar panels' scale.
 * Other attributes (data-*, pointer and focus listeners, tabindex) reach the row.
 * Slot `titleEnd`: content right after the title, in the title line (a "New" tag).
 * Slot `logo` (`brand`): a logo node in the visual box; slot `media` (`image`): a node in the picture frame.
 */
const props = withDefaults(defineProps<MegaMenuLinkProps>(), { type: 'leftIcon', size: 'lg', badgeTone: 'brand', sharedHighlight: false });
defineSlots<{ titleEnd?(): unknown; logo?(): unknown; media?(): unknown }>();

const BADGE_INTENT: Record<MegaMenuLinkBadgeTone, BadgeIntent> = { brand: 'brand', success: 'success', neutral: 'neutral' };

const DEFAULT_TILE: MegaMenuLinkTile = { appearance: 'tone', intent: 'neutral', size: 40, shape: 'rounded', icon: iconMegaChevronRight };
/* Compact: the solid squares of the navbar panels (IconTile `tone`, 36px, 10px corners, 18px glyph). */
const COMPACT_TILE: MegaMenuLinkTile = { appearance: 'tone', intent: 'brand', size: 36, shape: 'rounded', icon: iconMegaChevronRight };

const compact = computed(() => props.size === 'sm');
const tag = computed(() => props.as ?? (props.href !== undefined ? 'a' : props.onClick !== undefined ? 'button' : 'div'));
const tile = computed(() => ({ ...(compact.value ? COMPACT_TILE : DEFAULT_TILE), ...props.tile }));
const tileProps = computed(() => {
  const t = tile.value;
  return { appearance: t.appearance, intent: t.intent, size: t.size, shape: t.shape, icon: t.icon };
});
const tileClass = computed(() => clsx(styles.visual, tile.value.ring && styles.tileRing));
const tileStyle = computed(() => (tile.value.color ? { '--icon-tile-bg': tile.value.color } : undefined));
const picture = computed(() => (props.type === 'image' ? props.imageSrc : props.logoSrc));

const rootClass = computed(() =>
  clsx(styles.root, compact.value && styles.compact, props.type === 'image' && styles.image, tag.value !== 'div' && styles.interactive),
);
const attrs = computed(() => (tag.value === 'a' ? { href: props.href } : tag.value === 'button' ? { type: 'button' } : {}));
</script>

<template>
  <component
    :is="tag"
    :id="id"
    :class="rootClass"
    :data-type="type"
    :data-shared-highlight="sharedHighlight ? '' : undefined"
    v-bind="attrs"
    @click="onClick?.($event)"
  >
    <IconTile v-if="type === 'leftIcon' && compact" v-bind="tileProps" :class="tileClass" :style="tileStyle">
      <IconBase :icon="tile.icon" :size="18" :stroke-width="tile.strokeWidth ?? 1.6" />
    </IconTile>
    <IconTile v-else-if="type === 'leftIcon'" v-bind="tileProps" :class="tileClass" :style="tileStyle" />
    <span v-else :class="clsx(styles.visual, type === 'image' ? ($slots.media ? styles.mediaFrame : styles.imageFrame) : styles.logo)" aria-hidden="true">
      <template v-if="type === 'image'">
        <slot name="media"><Image v-if="picture" :src="picture" alt="" loading="eager" /></slot>
      </template>
      <slot v-else name="logo"><img v-if="picture" :src="picture" alt="" /></slot>
    </span>
    <span :class="styles.text">
      <template v-if="type === 'image'">
        <Badge v-if="badge" appearance="soft" :intent="BADGE_INTENT[badgeTone]" size="2xs" pill>{{ badge }}</Badge>
        <span :class="styles.label">{{ label }}</span>
      </template>
      <span v-else :class="styles.title">
        <span :class="styles.label">{{ label }}</span>
        <Badge v-if="badge" appearance="soft" :intent="BADGE_INTENT[badgeTone]" size="2xs" pill>{{ badge }}</Badge>
        <slot name="titleEnd" />
      </span>
      <span v-if="description" :class="styles.description">{{ description }}</span>
    </span>
  </component>
</template>
