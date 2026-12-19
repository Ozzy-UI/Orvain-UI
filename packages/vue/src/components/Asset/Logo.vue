<script setup lang="ts">
// A brand logo, loaded by name (only that logo is downloaded). For synchronous
// rendering pass the definition to `<Asset :asset="logoGoogle" />`. With
// `appearance="tile"` it sits on a squircle app tile.
import { computed } from 'vue';
import { clsx } from 'clsx';
import { logoLoaders, type LogoName } from '@orvain/assets';
import styles from '@orvain/styles/components/Asset/LogoTile.module.css';
import AssetBase from './AssetBase.vue';
import { useAssetLoader } from './useAssetLoader';
import { logoTileArt, logoTileBrandInset, logoTileMono, logoTileTone, type LogoAppearance, type LogoTileSize, type LogoTileTone } from './logoTile';

export type { LogoAppearance, LogoTileSize, LogoTileTone } from './logoTile';

export interface LogoProps {
  /** Brand logo name (`google`, `card-visa`). */
  name: LogoName;
  /** Rendered height in px; the width follows the artwork's aspect ratio. */
  size?: number | undefined;
  /** Explicit box width in px. */
  width?: number | undefined;
  /** Explicit box height in px. Wins over `size`. */
  height?: number | undefined;
  /** Accessible name. Without it the artwork is decorative (`aria-hidden`). */
  label?: string | undefined;
  /** `plain` (default): the artwork alone. `tile`: the logo on a squircle app
   *  tile, the way agent blocks and Connected apps show an app. */
  appearance?: LogoAppearance;
  /** `appearance="tile"` only: `xs` 18px, `sm` 24px, `md` 30px (default), `lg` 36px,
   *  `xl` 40px, `2xl` 44px, `3xl` 48px, `4xl` 52px, or `fill`: the tile takes its parent's size and corner radius. */
  tileSize?: LogoTileSize;
  /** `appearance="tile"` only: `light` (a white tile), `ink` (a dark tile, for
   *  marks drawn in black such as GitHub and Figma) or `brand` (the artwork is the
   *  whole tile, such as Stripe's glass tile). Default `auto` picks per logo. */
  tileTone?: LogoTileTone;
  /** `appearance="tile"` only: greys the logo out (an app not in play yet). */
  muted?: boolean;
  /** One-colour mode: the logo is drawn in `currentColor` (plain or on a tile). */
  mono?: boolean;
}

const props = withDefaults(defineProps<LogoProps>(), {
  appearance: 'plain',
  tileSize: 'md',
  tileTone: 'auto',
});
const TILE_SIZE: Record<LogoTileSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
  '2xl': styles.size2xl,
  '3xl': styles.size3xl,
  '4xl': styles.size4xl,
  fill: styles.sizeFill,
};
const tile = computed(() => props.appearance === 'tile');
const tone = computed(() => (tile.value ? logoTileTone(props.name, props.tileTone) : null));
const asset = useAssetLoader(logoLoaders, () => (tone.value ? logoTileArt(props.name, tone.value) : props.name));
const tileClass = computed(() =>
  clsx(
    styles.tile,
    TILE_SIZE[props.tileSize],
    tone.value === 'ink' && styles.ink,
    tone.value === 'brand' && styles.brand,
    tone.value === 'brand' && logoTileBrandInset(props.name) && styles.brandInset,
    tone.value === 'ink' && logoTileMono(props.name) && styles.mono,
    props.muted && styles.muted,
    props.mono && styles.monoArt,
  ),
);
</script>

<template>
  <span v-if="tile" :class="tileClass" :data-tone="tone" :data-size="tileSize">
    <AssetBase
      :asset="asset"
      :placeholder="{ width: 28, height: 28 }"
      :size="size"
      :width="width"
      :height="height"
      :label="label"
    />
  </span>
  <AssetBase
    v-else
    :class="mono ? styles.monoArt : undefined"
    :asset="asset"
    :placeholder="{ width: 28, height: 28 }"
    :size="size"
    :width="width"
    :height="height"
    :label="label"
  />
</template>
