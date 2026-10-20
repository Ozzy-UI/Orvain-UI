<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import { iconMegaChevronRight } from '@orvain/icons';
import IconTile from '../IconTile/IconTile.vue';
import type { IconTileProps } from '../IconTile/IconTile.vue';
import styles from '@orvain/styles/components/MegaMenuLink/MegaMenuLink.module.css';

/**
 * Row kinds of the mega-menu panels:
 * - `leftIcon`: tinted icon tile, label, description (product and resource lists)
 * - `brand`: brand logo, name, domain (integrations grid)
 * - `image`: small picture tile over a title and a meta line (Sub List banner rows)
 */
export type MegaMenuLinkType = 'leftIcon' | 'brand' | 'image';

/** `leftIcon` tile, drawn by `IconTile`. */
export type MegaMenuLinkTile = Pick<IconTileProps, 'appearance' | 'intent' | 'size' | 'shape' | 'icon'>;

export type MegaMenuLinkBadgeTone = 'brand' | 'success' | 'neutral';

export interface MegaMenuLinkProps {
  type?: MegaMenuLinkType;
  label: string;
  /** Line under the label. */
  description?: string;
  /** Pill badge after the label ("New"). */
  badge?: string;
  badgeTone?: MegaMenuLinkBadgeTone;
  /** `leftIcon`: the tile. Defaults to a 40px neutral ghost tile with the chevron. */
  tile?: Partial<MegaMenuLinkTile>;
  /** `brand`: logo image URL (decorative). */
  logoSrc?: string;
  /** `image`: picture URL (decorative). */
  imageSrc?: string;
  /** Renders a link. */
  href?: string;
  /** Renders a button (when there is no `href`). */
  onClick?: (event: MouseEvent) => void;
  id?: string;
}

/*
 * MegaMenuLink — one row of a mega-menu panel: a leading visual (icon tile,
 * logo or picture), the label with an optional badge, and a description.
 * `href` renders a link, `onClick` a button; otherwise a static row. Hover
 * washes the row and grows its visual a little; focus draws the #1A6EF8 ring.
 */
const props = withDefaults(defineProps<MegaMenuLinkProps>(), { type: 'leftIcon', badgeTone: 'success' });

const BADGE_CLASS: Record<MegaMenuLinkBadgeTone, string | undefined> = {
  brand: styles.badgeBrand,
  success: styles.badgeSuccess,
  neutral: styles.badgeNeutral,
};

const DEFAULT_TILE: MegaMenuLinkTile = { appearance: 'ghost', intent: 'neutral', size: 40, shape: 'rounded', icon: iconMegaChevronRight };

const isLink = computed(() => props.href !== undefined);
const isButton = computed(() => !isLink.value && props.onClick !== undefined);
const tag = computed(() => (isLink.value ? 'a' : isButton.value ? 'button' : 'div'));
const tileProps = computed(() => ({ ...DEFAULT_TILE, ...props.tile }));
const picture = computed(() => (props.type === 'image' ? props.imageSrc : props.logoSrc));

const rootClass = computed(() =>
  clsx(styles.root, props.type === 'image' && styles.image, (isLink.value || isButton.value) && styles.interactive),
);
const attrs = computed(() => (isLink.value ? { href: props.href } : isButton.value ? { type: 'button' } : {}));
</script>

<template>
  <component :is="tag" :id="id" :class="rootClass" :data-type="type" v-bind="attrs" @click="onClick?.($event)">
    <IconTile v-if="type === 'leftIcon'" v-bind="tileProps" :class="styles.visual" />
    <span v-else :class="clsx(styles.visual, type === 'image' ? styles.imageFrame : styles.logo)" aria-hidden="true">
      <img v-if="picture" :src="picture" alt="" />
    </span>
    <span :class="styles.text">
      <template v-if="type === 'image'">
        <span v-if="badge" :class="clsx(styles.badge, BADGE_CLASS[badgeTone])">{{ badge }}</span>
        <span :class="styles.label">{{ label }}</span>
      </template>
      <span v-else :class="styles.title">
        <span :class="styles.label">{{ label }}</span>
        <span v-if="badge" :class="clsx(styles.badge, BADGE_CLASS[badgeTone])">{{ badge }}</span>
      </span>
      <span v-if="description" :class="styles.description">{{ description }}</span>
    </span>
  </component>
</template>
