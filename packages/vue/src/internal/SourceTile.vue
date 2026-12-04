<script setup lang="ts">
// A source's app tile: its Logo tile, or a monogram tile (its first letter on
// the light tile) for a site without a logo. Decorative.
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import Logo from '../components/Asset/Logo.vue';
import type { LogoTileSize } from '../components/Asset/logoTile';
import styles from '@orvain/styles/components/Asset/LogoTile.module.css';

withDefaults(defineProps<{ app?: LogoName | undefined; monogram?: string | undefined; size?: LogoTileSize; muted?: boolean }>(), {
  app: undefined,
  monogram: undefined,
  size: 'md',
});
const SIZE: Record<LogoTileSize, string | undefined> = { xs: styles.sizeXs, sm: styles.sizeSm, md: styles.sizeMd, lg: styles.sizeLg, xl: styles.sizeXl, '2xl': styles.size2xl, '3xl': styles.size3xl, '4xl': styles.size4xl, fill: styles.sizeFill };
</script>

<template>
  <Logo v-if="app" :name="app" appearance="tile" :tile-size="size" :muted="muted" />
  <span v-else :class="clsx(styles.tile, SIZE[size], styles.monogram)" :data-size="size" aria-hidden="true">{{ (monogram ?? '·').slice(0, 1) }}</span>
</template>
