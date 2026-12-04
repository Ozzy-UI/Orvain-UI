<script setup lang="ts">
import { iconLink, type IconSource } from '@orvain/icons';
import Link from '../Link/Link.vue';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/MegaMenuPanel/MegaMenuPanel.module.css';

/** A link of the footer group ("Watch now"). */
export interface MegaMenuCtaLinkItem {
  label: string;
  href?: string;
  onSelect?: () => void;
  /** Glyph before the label. Defaults to the link icon. */
  icon?: IconSource;
}

export interface MegaMenuCtaLinkProps {
  links: MegaMenuCtaLinkItem[];
}

/*
 * MegaMenuCtaLink — the blue links at the end of a panel footer ("▷ Watch
 * now"): Link Based Buttons at the bar's 16px bold label size.
 */
defineProps<MegaMenuCtaLinkProps>();
</script>

<template>
  <div :class="styles.cta">
    <Link
      v-for="l in links"
      :key="l.label"
      variant="standalone"
      :href="l.href"
      tone="brand"
      leading-icon="none"
      trailing-icon="none"
      :class="styles.ctaLink"
      @click="l.onSelect?.()"
    >
      {{ l.label }}
      <!-- Icons/link: 12-unit glyph, 0.8 stroke → 1.07px; registry `link` is 24-unit. -->
      <template #leadingIcon><IconBase :icon="l.icon ?? iconLink" :size="16" :stroke-width="l.icon ? 1.5 : 1.6" /></template>
    </Link>
  </div>
</template>
