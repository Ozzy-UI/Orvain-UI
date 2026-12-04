<script setup lang="ts">
import styles from '@orvain/styles/components/Scrim/Scrim.module.css';

/**
 * Scrim — the dim behind a modal surface (Modal Overlay: overlay-heavy + 5px
 * blur). It fills its positioned parent, so a dialog or sheet shown inside a
 * block, or a phone stage, dims that box and not the whole window. Decorative:
 * hidden from screen readers; a press on it is the surface's "outside".
 */
export interface ScrimProps {
  /** Plays the fade-out while the surface over it leaves. */
  closing?: boolean | undefined;
}

const props = defineProps<ScrimProps>();
</script>

<template>
  <div aria-hidden="true" data-scrim="" :data-closing="props.closing ? '' : undefined" :class="styles.root" />
</template>
