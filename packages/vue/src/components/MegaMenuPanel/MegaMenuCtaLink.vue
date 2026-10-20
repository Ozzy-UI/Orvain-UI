<script setup lang="ts">
import { iconLink, type IconSource } from '@orvain/icons';
import LinkButton from '../LinkButton/LinkButton.vue';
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
    <LinkButton
      v-for="l in links"
      :key="l.label"
      :href="l.href"
      :label="l.label"
      intent="brand"
      :left-icon="false"
      :right-icon="false"
      :class="styles.ctaLink"
      @click="l.onSelect?.()"
    >
      <!-- Icons/link: 12-unit glyph, 0.8 stroke → 1.07px; registry `link` is 24-unit. -->
      <template #swapLeftIcon><IconBase :icon="l.icon ?? iconLink" :size="16" :stroke-width="l.icon ? 1.5 : 1.6" /></template>
    </LinkButton>
  </div>
</template>
