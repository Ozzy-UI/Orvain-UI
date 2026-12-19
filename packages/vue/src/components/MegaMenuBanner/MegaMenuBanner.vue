<script setup lang="ts">
import type { VNode } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import Image from '../Image/Image.vue';
import { iconLink } from '@orvain/icons';
import Link from '../Link/Link.vue';
import MegaMenuLink from '../MegaMenuLink/MegaMenuLink.vue';
import styles from '@orvain/styles/components/MegaMenuBanner/MegaMenuBanner.module.css';

/** Figma "🧩 Type" axis of Menu Banners / Contents (7323:83441). */
export type MegaMenuBannerType = 'blogContent' | 'subList';

/** A text link (Blog Content CTAs, Sub List header / footer links). */
export interface MegaMenuBannerLink {
  label: string;
  href?: string;
  onClick?: (event: MouseEvent) => void;
  /** Blog Content: `neutral` ("Dismiss", quiet) or `brand` ("Changelog", the emphasised ink link). */
  tone?: 'neutral' | 'brand';
}

/** A Sub List row, drawn by `MegaMenuLink type="image"` (Figma "Image Mega Menu Card [1.0]"). */
export interface MegaMenuBannerItem {
  label: string;
  /** Second line under the label ("Migration · 2 weeks"). */
  description?: string;
  imageSrc?: string;
  /** A node in the picture frame (an `Avatar`), in place of `imageSrc`. */
  media?: VNode;
  href?: string;
}

export interface MegaMenuBannerProps {
  /** Layout. Defaults to Blog Content. */
  type?: MegaMenuBannerType;
  /** Banner heading. Use `\n` to force the two-line treatment shown in Figma. */
  title?: string;
  /** Supporting paragraph under the title. */
  description?: string;
  /** Photo URL (Blog Content picture). Falls back to the neutral placeholder fill. */
  imageSrc?: string;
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
  type: 'blogContent',
  links: () => [],
  items: () => [],
});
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
        <template #leadingIcon><IconBase :icon="iconLink" :size="16" /></template>
      </Link>
    </div>
    <ul v-if="items.length" :class="styles.items">
      <li v-for="(item, i) in items" :key="`${item.label}-${i}`">
        <MegaMenuLink type="image" :label="item.label" :description="item.description" :image-src="item.imageSrc" :href="item.href">
          <template v-if="item.media" #media><component :is="() => item.media" /></template>
        </MegaMenuLink>
      </li>
    </ul>
    <Link
      v-if="footerLink"
      variant="standalone"
      :href="footerLink.href"
      tone="ink"
      leading-icon="none"
      trailing-icon="arrow"
      :class="clsx(styles.link, styles.footerLink)"
      @click="footerLink.onClick?.($event)"
    >
      {{ footerLink.label }}
    </Link>
  </div>

  <div v-else :class="clsx(styles.root, styles.blogContent)">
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
        :tone="l.tone === 'brand' ? 'ink' : 'muted'"
        leading-icon="none"
        trailing-icon="none"
        :class="clsx(styles.link, l.tone !== 'brand' && styles.linkNeutral)"
        @click="l.onClick?.($event)"
      >{{ l.label }}</Link>
    </div>
  </div>
</template>
