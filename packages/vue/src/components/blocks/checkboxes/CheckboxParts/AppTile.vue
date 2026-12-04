<script setup lang="ts">
import { computed } from 'vue';
import Logo from '../../../Asset/Logo.vue';
import type { LogoTileSize } from '../../../Asset/logoTile';
import { appMark } from './logos';
import tile from '@orvain/styles/components/Asset/LogoTile.module.css';
// The class map itself, not './styles': through that module the build would make every Logo load the checkbox parts' stylesheets first.
import styles from '@orvain/styles/components/blocks/checkboxes/CheckboxParts/CheckboxParts.module.css';

/** An app's logo on the shared Logo tile, by built-in key, or a picture on a white tile. */
const props = withDefaults(defineProps<{ app?: string | undefined; src?: string | undefined; size?: 20 | 22 | 24 | 28 | 36 | 40 | 46 | 52 }>(), { app: undefined, src: undefined, size: 40 });
const mark = computed(() => appMark(props.app));
/** The asked size on the Logo tile scale (18 / 24 / 30 / 36 / 40 / 48 / 52); 20 and 22 were both drawn at 20px. */
const TILE_SIZE: Record<20 | 22 | 24 | 28 | 36 | 40 | 46 | 52, LogoTileSize> = { 20: 'xs', 22: 'xs', 24: 'sm', 28: 'md', 36: 'lg', 40: 'xl', 46: '3xl', 52: '4xl' };
const SIZE_CLASS: Partial<Record<LogoTileSize, string | undefined>> = { xs: tile.sizeXs, sm: tile.sizeSm, md: tile.sizeMd, lg: tile.sizeLg, xl: tile.sizeXl, '3xl': tile.size3xl, '4xl': tile.size4xl };
</script>

<template>
  <span v-if="!mark" :class="[tile.tile, SIZE_CLASS[TILE_SIZE[size]], styles.tile, styles.tileW]" aria-hidden="true">
    <img v-if="src" :src="src" alt="" :width="size" :height="size" />
  </span>
  <Logo v-else :name="mark.logo" appearance="tile" :tile-size="TILE_SIZE[size]" :class="styles.tile" aria-hidden="true" />
</template>
