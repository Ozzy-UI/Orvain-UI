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
 * MegaMenuCtaLink — the ink links at the end of a panel footer ("▷ Watch
 * now"): standalone Links.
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
      tone="ink"
      leading-icon="none"
      trailing-icon="none"
      @click="l.onSelect?.()"
    >
      {{ l.label }}
      <template #leadingIcon><IconBase :icon="l.icon ?? iconLink" /></template>
    </Link>
  </div>
</template>
