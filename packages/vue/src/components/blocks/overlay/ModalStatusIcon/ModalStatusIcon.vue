<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../../../Icon/IconBase.vue';
import { iconModalConfigure, iconStatusError, iconStatusInfo, iconStatusSuccess, iconStatusWarning, type IconDefinition } from '@orvain/icons';
import styles from '@orvain/styles/components/blocks/overlay/ModalStatusIcon/ModalStatusIcon.module.css';

/** Figma "Modal Icons" Type axis. `default` is the neutral (settings) glyph. */
export type ModalStatusIconType = 'default' | 'error' | 'warning' | 'success' | 'info';

export interface ModalStatusIconProps {
  /** Figma Type — neutral `default` or a status tone. Defaults to 'default'. */
  type?: ModalStatusIconType;
  /** Figma Container — `true` draws the 40px circle (20px glyph); `false` the bare 24px glyph. Defaults to false. */
  container?: boolean;
  /** With `container`: 'circle' (Modal Icons, default) or 'tile' (the Status Modals 40px
   *  radius-12 header tile, one tone per type). */
  shape?: 'circle' | 'tile';
  /** With shape="tile": 'status' draws the status dialog tile (44px, radius 13, 22px glyph,
   *  notice tints). Defaults to 'default'. */
  look?: 'default' | 'status';
}

const props = withDefaults(defineProps<ModalStatusIconProps>(), {
  type: 'default',
  container: false,
  shape: 'circle',
  look: 'default',
});

defineSlots<{
  /** Replaces the type's glyph (Figma "swap icon") — mirrors the React `icon` prop. Size it to 20px (container) or 24px (bare). */
  icon?(): unknown;
}>();

/* Status types draw the website's 1.5px outline glyphs (approved
   website-blocks change; Figma draws filled ones): 20px in the
   container, 24px bare. `default` keeps Figma's 20-unit settings glyph. */
const GLYPH: Record<ModalStatusIconType, { name: IconDefinition; bare: IconDefinition; bareSize: number }> = {
  default: { name: iconModalConfigure, bare: iconModalConfigure, bareSize: 20 },
  error:   { name: iconStatusError,    bare: iconStatusError,    bareSize: 24 },
  warning: { name: iconStatusWarning,  bare: iconStatusWarning,  bareSize: 24 },
  success: { name: iconStatusSuccess,  bare: iconStatusSuccess,  bareSize: 24 },
  info:    { name: iconStatusInfo,     bare: iconStatusInfo,     bareSize: 24 },
};

const glyphName = computed(() => (props.container ? GLYPH[props.type].name : GLYPH[props.type].bare));
const glyphSize = computed(() => (props.container ? 20 : GLYPH[props.type].bareSize));
</script>

<!-- Figma "Modal Icons" — the decorative glyph a modal header leads with.
     Hidden from assistive tech: the tone must also be conveyed by the title. -->
<template>
  <span
    :class="clsx(
      styles.root,
      container && shape === 'circle' && styles.container,
      container && shape === 'tile' && styles.iconTile,
      container && shape === 'tile' && look === 'status' && styles.status,
    )"
    :data-type="type"
    aria-hidden="true"
  >
    <slot name="icon"><IconBase :icon="glyphName" :size="glyphSize" /></slot>
  </span>
</template>
