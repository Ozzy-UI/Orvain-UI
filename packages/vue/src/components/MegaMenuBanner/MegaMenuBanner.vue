<script setup lang="ts">
import { useId } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import Image from '../Image/Image.vue';
import { iconArrowRightSm, iconLink } from '@orvain/icons';
import FlatButton from '../FlatButton/FlatButton.vue';
import Link from '../Link/Link.vue';
import MegaMenuLink from '../MegaMenuLink/MegaMenuLink.vue';
import styles from '@orvain/styles/components/MegaMenuBanner/MegaMenuBanner.module.css';

/** Figma "🧩 Type" axis of Menu Banners / Contents (7323:83441). */
export type MegaMenuBannerType = 'brandContent' | 'cataloguePreview' | 'blogContent' | 'subList';

/** Catalogue Preview backdrop: the cover photo, or `rings` (brand gradient
 *  with concentric rings, drawn in code). */
export type MegaMenuBannerArtwork = 'photo' | 'rings';

/** A text link (Blog Content CTAs, Sub List header / footer links). */
export interface MegaMenuBannerLink {
  label: string;
  href?: string;
  onClick?: (event: MouseEvent) => void;
  /** Blog Content: `neutral` ("Dismiss") or `brand` ("Changelog"). */
  tone?: 'neutral' | 'brand';
}

/** A Sub List row, drawn by `MegaMenuLink type="image"` (Figma "Image Mega Menu Card [1.0]"). */
export interface MegaMenuBannerItem {
  label: string;
  /** Second line under the label ("Migration · 2 weeks"). */
  description?: string;
  imageSrc?: string;
  href?: string;
}

export interface MegaMenuBannerProps {
  /** Layout. Defaults to the photo banner (Catalogue Preview). */
  type?: MegaMenuBannerType;
  /** Banner heading. Use `\n` to force the two-line treatment shown in Figma. */
  title?: string;
  /** Supporting paragraph under the title. */
  description?: string;
  /** Photo URL (cover photo, Brand Content / Blog Content picture). Falls back to the neutral placeholder fill. */
  imageSrc?: string;
  /** Catalogue Preview backdrop. `rings` replaces the photo (and its dark
   *  gradient) with the brand gradient and concentric rings. Defaults to `photo`. */
  artwork?: MegaMenuBannerArtwork;
  /** Catalogue Preview: dark bottom gradient under the text (default). Turn
   *  off for artwork that already carries its own contrast (website forms). */
  overlay?: boolean;
  /** Brand Content: show the framed photo (default). Figma's Mega Menu
   *  Components v4 panel hides it (title, body and button only). */
  showImage?: boolean;
  /** Brand Content / Catalogue Preview: full-width footer button ("Get started"). Hidden when omitted. */
  actionLabel?: string;
  actionHref?: string;
  /** Blog Content: CTA links ("Dismiss", "Changelog"). */
  links?: MegaMenuBannerLink[];
  /** Sub List: header label ("Features"). */
  heading?: string;
  /** Sub List: header link with the link icon ("Link Label"). */
  headingLink?: MegaMenuBannerLink;
  /** Sub List: rows. */
  items?: MegaMenuBannerItem[];
  /** Sub List: footer link ("View All Links"). */
  footerLink?: MegaMenuBannerLink;
}

withDefaults(defineProps<MegaMenuBannerProps>(), {
  type: 'cataloguePreview',
  artwork: 'photo',
  showImage: true,
  overlay: true,
  links: () => [],
  items: () => [],
});

const emit = defineEmits<{ action: [event: MouseEvent] }>();

/** Concentric rings around the artwork centre: [radius, stroke opacity]. */
const RINGS: ReadonlyArray<readonly [number, number]> = [[18, 0.34], [40, 0.28], [66, 0.22], [96, 0.16], [130, 0.1]];
// Per-instance gradient id: several banners can share a page.
const glowId = `ods-menu-banner-glow-${useId()}`;
</script>

<template>
  <div v-if="type === 'subList'" :class="clsx(styles.root, styles.subList)">
    <!-- Sub List -->
    <div v-if="heading || headingLink" :class="styles.header">
      <p v-if="heading" :class="styles.heading">{{ heading }}</p>
      <Link
        v-if="headingLink"
        variant="standalone"
        :href="headingLink.href"
        trailing-icon="none"
        :class="clsx(styles.link, styles.linkNeutral, styles.headerLink)"
        @click="headingLink.onClick?.($event)"
      >
        {{ headingLink.label }}
        <!-- Figma Icons/link 16px: 12-unit glyph, 0.8 stroke → 1.07px; registry `link` is 24-unit. -->
        <template #leadingIcon><IconBase :icon="iconLink" :size="16" :stroke-width="1.6" /></template>
      </Link>
    </div>
    <ul v-if="items.length" :class="styles.items">
      <li v-for="(item, i) in items" :key="`${item.label}-${i}`">
        <MegaMenuLink type="image" :label="item.label" :description="item.description" :image-src="item.imageSrc" :href="item.href" />
      </li>
    </ul>
    <Link
      v-if="footerLink"
      variant="standalone"
      :href="footerLink.href"
      tone="success"
      leading-icon="none"
      :class="clsx(styles.link, styles.footerLink)"
      @click="footerLink.onClick?.($event)"
    >
      {{ footerLink.label }}
      <!-- Figma Icons/arrow-right 24px: 12-unit glyph, 0.8 stroke → 1.6px (= 1.07 in the 16-grid glyph). -->
      <template #trailingIcon><IconBase :icon="iconArrowRightSm" :size="24" :stroke-width="1.067" /></template>
    </Link>
  </div>

  <div v-else-if="type === 'blogContent'" :class="clsx(styles.root, styles.blogContent)">
    <!-- Blog Content -->
    <span :class="styles.figure" aria-hidden="true">
      <span :class="styles.image"><Image v-if="imageSrc" :class="styles.imageImg" :src="imageSrc" alt="" fill loading="eager" /></span>
    </span>
    <div :class="styles.content">
      <p v-if="title" :class="styles.title">{{ title }}</p>
      <p v-if="description" :class="styles.description">{{ description }}</p>
    </div>
    <div v-if="links.length" :class="styles.links">
      <Link
        v-for="l in links"
        :key="l.label"
        variant="standalone"
        :href="l.href"
        :tone="l.tone === 'brand' ? 'brand' : 'muted'"
        leading-icon="none"
        trailing-icon="none"
        :class="clsx(styles.link, l.tone !== 'brand' && styles.linkNeutral)"
        @click="l.onClick?.($event)"
      >{{ l.label }}</Link>
    </div>
  </div>

  <div v-else-if="type === 'brandContent'" :class="clsx(styles.root, styles.brandContent)">
    <!-- Brand Content -->
    <span :class="styles.circleTop" aria-hidden="true" />
    <span :class="styles.circleBottom" aria-hidden="true" />
    <div :class="styles.content">
      <p v-if="title" :class="styles.title">{{ title }}</p>
      <span v-if="showImage" :class="styles.figure" aria-hidden="true">
        <span :class="styles.image"><Image v-if="imageSrc" :class="styles.imageImg" :src="imageSrc" alt="" fill loading="eager" /></span>
      </span>
      <p v-if="description" :class="styles.description">{{ description }}</p>
    </div>
    <!-- White Flat Button (Inverse On Dark primary) at Figma's 52px scale. -->
    <FlatButton
      v-if="actionLabel"
      :class="styles.action"
      variant="primary"
      intent="inverseOnDark"
      size="md"
      :left-icon="false"
      :right-icon="false"
      :href="actionHref"
      @click="emit('action', $event)"
    >
      {{ actionLabel }}
    </FlatButton>
  </div>

  <div v-else :class="clsx(styles.root, styles.cataloguePreview)">
    <!-- Catalogue Preview (default) -->
    <div v-if="artwork === 'rings'" :class="clsx(styles.media, styles.mediaRings)" aria-hidden="true">
      <!-- Rings centred in the top 54% of the banner; the outer ones run off the edges. -->
      <svg :class="styles.rings" viewBox="108 14 192 124" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient :id="glowId">
            <stop offset="0" stop-color="currentColor" stop-opacity="0.16" />
            <stop offset="1" stop-color="currentColor" stop-opacity="0" />
          </radialGradient>
        </defs>
        <circle cx="204" cy="76" r="76" :fill="`url(#${glowId})`" />
        <circle
          v-for="[r, opacity] in RINGS"
          :key="r"
          cx="204"
          cy="76"
          :r="r"
          fill="none"
          stroke="currentColor"
          :stroke-opacity="opacity"
          stroke-width="0.75"
        />
        <circle cx="204" cy="76" r="3" fill="currentColor" />
      </svg>
    </div>
    <div v-else :class="styles.media" aria-hidden="true">
      <span :class="styles.image"><Image v-if="imageSrc" :class="styles.imageImg" :src="imageSrc" alt="" fill loading="eager" /></span>
      <div v-if="overlay" :class="styles.overlay" />
    </div>
    <p v-if="title" :class="styles.title">{{ title }}</p>
    <p v-if="description" :class="styles.description">{{ description }}</p>
    <!-- White Flat Button (Inverse On Dark primary) at Figma's 52px scale. -->
    <FlatButton
      v-if="actionLabel"
      :class="styles.action"
      variant="primary"
      intent="inverseOnDark"
      size="md"
      :left-icon="false"
      :right-icon="false"
      :href="actionHref"
      @click="emit('action', $event)"
    >
      {{ actionLabel }}
    </FlatButton>
  </div>
</template>
