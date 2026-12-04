<script setup lang="ts">
import { clsx } from 'clsx';
import { iconLink } from '@orvain/icons';
import FlatButton from '../FlatButton/FlatButton.vue';
import IconBase from '../Icon/IconBase.vue';
import MegaMenuCtaLink from './MegaMenuCtaLink.vue';
import type { MegaMenuSize } from '../MegaMenuLink/MegaMenuLink.vue';
import type { MegaMenuCtaLinkItem } from './MegaMenuCtaLink.vue';
import styles from '@orvain/styles/components/MegaMenuPanel/MegaMenuPanel.module.css';

/** A footer button. */
export interface MegaMenuFooterBarAction {
  label: string;
  onSelect?: () => void;
  /** `action` only: `brand` = blue, `neutral` = dark. Defaults to `brand`. */
  tone?: 'neutral' | 'brand';
}

export interface MegaMenuFooterBarProps {
  /**
   * `sm` (compact): the navbar panels' footer, a hairline strip 16px in from the
   * panel edges with quiet links (pass them in the default slot: FlatButtons, keys).
   * Defaults to `lg`.
   */
  size?: MegaMenuSize;
  /** Rounded box inside the panel padding (grid panels) instead of a full-bleed strip. */
  inset?: boolean;
  /** Bold label ("Want the tour?"). */
  label?: string;
  /** Muted line under the label. */
  text?: string;
  /** Outline button with the link icon, at the start ("Browse all 212 blocks"). */
  leadingAction?: MegaMenuFooterBarAction;
  /** Links at the end ("Watch now"). */
  links?: MegaMenuCtaLinkItem[];
  /** Solid button at the end ("Get the Figma file"). */
  action?: MegaMenuFooterBarAction;
}

/*
 * MegaMenuFooterBar — the grey strip at the bottom of a mega-menu panel: a label
 * over a muted line with links at the end, or (inset) an outline button and a
 * solid one, both the bar's 40px Skeuomorphic pills. The default slot follows them.
 */
withDefaults(defineProps<MegaMenuFooterBarProps>(), { size: 'lg', inset: false });
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <div :class="clsx(styles.footer, inset && styles.footerInset, size === 'sm' && styles.footerCompact)">
    <FlatButton
      v-if="leadingAction"
      depth="raised"
      variant="secondary"
      intent="neutral"
      :label="leadingAction.label"
      :left-icon="false"
      :right-icon="false"
      :class="clsx(styles.button, styles.buttonLead)"
      @click="leadingAction.onSelect?.()"
    >
      <!-- The link glyph fills the 28px icon slot. -->
      <template #swapLeftIcon><IconBase :icon="iconLink" :size="28" :stroke-width="0.86" /></template>
    </FlatButton>
    <p v-if="label || text" :class="styles.footerText">
      <span v-if="label" :class="styles.footerLabel">{{ label }}</span>
      <span v-if="text" :class="styles.footerMuted">{{ text }}</span>
    </p>
    <MegaMenuCtaLink v-if="links?.length" :links="links" />
    <FlatButton
      v-if="action"
      depth="raised"
      variant="primary"
      :intent="action.tone === 'neutral' ? 'neutral' : 'brand'"
      :label="action.label"
      :left-icon="false"
      :right-icon="false"
      :class="styles.button"
      @click="action.onSelect?.()"
    />
    <slot />
  </div>
</template>
