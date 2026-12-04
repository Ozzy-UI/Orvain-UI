<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import { iconProfile } from '@orvain/icons';
import styles from '@orvain/styles/components/IconTile/IconTile.module.css';

/**
 * Four main looks (`outline`, `soft`, `solid`, `bare`) plus four supported
 * special looks for specific squares, each with its own per-intent faces:
 * `flat` (menu, dropdown and command-menu squares), `app` (command-menu app
 * marks), `lit` (settings-panel squares) and `tone` (calendar category squares).
 * The other names are deprecated aliases of a main look.
 */
export type IconTileAppearance =
  | 'outline' | 'soft' | 'solid' | 'bare'
  /**
   * Special look: the menus' solid icon squares (dropdowns, command menus,
   * navbar panels). 8px corners, a flat fill per intent (black ink with an
   * inner highlight, brand, green, orange, purple; neutral is a grey wash with
   * a secondary-ink glyph) and a white glyph passed as content at `iconSize`.
   */
  | 'flat'
  /**
   * Special look: an app icon (command menus). A dark tile or a gradient in
   * `--icon-tile-app-bg` (glyph colour `--icon-tile-app-fg`) under a soft top
   * light and a hairline; intent `light` is a white tile with a 1px ring and
   * the page ink. The mark is the content at 54% of the box.
   */
  | 'app'
  /**
   * Special look: the settings panels' squares. A hard fill per intent (ink,
   * brand, purple, success, warning) under a 20% top light and a hairline;
   * intent `light` is a white square with a quiet ring and the page ink. The
   * glyph is passed as content; sizes 36 / 32 / 28 / 22. `--icon-tile-lit-bg`
   * swaps the fill.
   */
  | 'lit'
  /**
   * Special look: the calendar's category square. A solid fill and a white
   * glyph, no border; sizes 16 / 22 / 28 with corners 4 / 6 / 8.
   * `--icon-tile-tone-bg` / `--icon-tile-tone-fg` take a block's own hue.
   */
  | 'tone'
  /** @deprecated Use `outline`; `stroke` renders the same surface. */
  | 'stroke'
  /** @deprecated Use `soft`; `lighter` renders the same surface. */
  | 'lighter'
  /** @deprecated Use `bare`; `icon-only` renders the same surface. */
  | 'icon-only'
  /** @deprecated Use `outline`; `outline-white` renders the same surface. */
  | 'outline-white'
  /** @deprecated Use `outline`; `white-shadow` renders the same surface. */
  | 'white-shadow'
  /** @deprecated Use `soft`; `ghost` renders the same surface. */
  | 'ghost'
  /** @deprecated Use `outline`; `ghost-outline` renders the same surface. */
  | 'ghost-outline'
  /** @deprecated Use `solid`; `solid-outline` renders the same surface. */
  | 'solid-outline'
  /** @deprecated Use `solid`; `fancy` renders the same surface. */
  | 'fancy';

/**
 * Meaning-based palette; orange uses the warning palette on the main looks.
 * The special looks (`flat`, `app`, `lit`, `tone`) keep a face per intent name,
 * old names included (e.g. `light` is the white square, `black` the ink one);
 * their default intent is `gray`.
 */
export type IconTileIntent =
  | 'neutral' | 'brand' | 'success' | 'warning' | 'error' | 'purple' | 'orange'
  /** @deprecated Use `neutral`; `gray` maps to the neutral palette on the main looks; the special looks keep its own face. */
  | 'gray'
  /** @deprecated Use `error`; `red` maps to the error palette on the main looks; the special looks keep its own face. */
  | 'red'
  /** @deprecated Use `success`; `green` maps to the success palette on the main looks; the special looks keep its own face. */
  | 'green'
  /** @deprecated Use `warning`; `yellow` maps to the warning palette on the main looks; the special looks keep its own face. */
  | 'yellow'
  /** @deprecated Use `neutral`; `black` maps to the neutral palette on the main looks; the special looks keep its own face. */
  | 'black'
  /** @deprecated Use `neutral`; `light` maps to the neutral palette on the main looks; the special looks keep its own face. */
  | 'light';

/**
 * Named sizes (Key Icons): 2X-Large (64) → 62px box, X-Large 56, Large 48,
 * Medium 40, Small (32) → 28px box.
 * Numeric sizes (Mega Menu / Context Menu icon containers): the number is the
 * box in px; 24px glyph slot, stroke 2 / 1.5 / 1.5 / 1.5 / 1 / 0.8px.
 */
export type IconTileSize =
  | '2xl' | 'xl' | 'lg' | 'md' | 'sm'
  | 60
  | 52
  | 48
  | 40
  /** Calendar Component Icon Container v2: 38px box, 20px glyph. */
  | 38
  /** The large square of the `lit` look (settings panels). */
  | 36
  | 32
  /** A small app tile in a dense row (command menus); the large square of the `tone` look (8px corners, 15px glyph). */
  | 28
  | 24
  /** The small square of the `lit` look (a dense row); the middle square of the `tone` look (6px corners, 12px glyph). */
  | 22
  /** Calendar Component Icon Container v1: 20px box, 12px glyph, 6px corners. */
  | 20
  /** The small square of the `tone` look (calendar event rows): 16px box, 10px glyph, 4px corners. */
  | 16;

/** Figma "Pill": `circle` (Key Icons, Pill=Yes) or `rounded` square (Pill=No, Context Menu). */
export type IconTileShape = 'circle' | 'rounded';

/** Glyph slot override in px (Context Menu Medium = 20, Small = 16). */
export type IconTileIconSize = 28 | 24 | 20 | 16;

export interface IconTileProps {
  /** Registry glyph rendered through `<Icon>` (default: Figma's `Icons/profile`). */
  icon?: IconSource;
  /** Figma "Style" / "Visual" (default `outline`). */
  appearance?: IconTileAppearance;
  /** Figma "Intent" / "Type" / "Colors" (default `neutral`; `gray` on the special looks). */
  intent?: IconTileIntent;
  /** Figma "Size" (default `2xl`, the Key Icons default variant). */
  size?: IconTileSize;
  /** Figma "Pill" (default `circle`). `rounded` uses the size's corner radius (12 / 8 / 4px). */
  shape?: IconTileShape;
  /** Glyph slot override; also sets the glyph stroke (16 → 1px, otherwise 1.5px). */
  iconSize?: IconTileIconSize;
  /** Accessible name. Without it the tile is decorative (`aria-hidden`). */
  label?: string;
}

const props = withDefaults(defineProps<IconTileProps>(), {
  icon: () => iconProfile,
  appearance: 'outline',
  intent: undefined,
  size: '2xl',
  shape: 'circle',
  iconSize: undefined,
  label: undefined,
});

defineSlots<{
  /** Content; mirrors React `children`. */
  default?(): unknown;
}>();

/** Default slot replaces the glyph (Mega Menu Type=Logos): an `<img>` or `<svg>` sized to the logo slot. */
const slots = useSlots();

const APPEARANCE_CLASS: Record<IconTileAppearance, string> = {
  'outline': styles.appearanceOutline!,
  'soft': styles.appearanceSoft!,
  'solid': styles.appearanceSolid!,
  'bare': styles.appearanceBare!,
  'app': styles.appearanceApp!,
  'lit': styles.appearanceLit!,
  'tone': styles.appearanceTone!,
  'flat': styles.appearanceFlat!,
  'stroke': styles.appearanceOutline!,
  'lighter': styles.appearanceSoft!,
  'icon-only': styles.appearanceBare!,
  'outline-white': styles.appearanceOutline!,
  'white-shadow': styles.appearanceOutline!,
  'ghost': styles.appearanceSoft!,
  'ghost-outline': styles.appearanceOutline!,
  'solid-outline': styles.appearanceSolid!,
  'fancy': styles.appearanceSolid!,
};

const INTENT_CLASS: Record<IconTileIntent, string> = {
  'neutral': styles.intentNeutral!,
  'brand': styles.intentBrand!,
  'success': styles.intentSuccess!,
  'warning': styles.intentWarning!,
  'error': styles.intentError!,
  'purple': styles.intentPurple!,
  'orange': styles.intentOrange!,
  'gray': styles.intentNeutral!,
  'red': styles.intentError!,
  'green': styles.intentSuccess!,
  'yellow': styles.intentWarning!,
  'black': styles.intentNeutral!,
  'light': styles.intentNeutral!,
};

/** Special looks keep one face per intent name (old names included). */
const SPECIAL_LOOKS = new Set<IconTileAppearance>(['flat', 'app', 'lit', 'tone']);

const LOOK_INTENT_CLASS: Record<IconTileIntent, string> = {
  'neutral': styles.lookNeutral!,
  'brand': styles.lookBrand!,
  'success': styles.lookSuccess!,
  'warning': styles.lookWarning!,
  'error': styles.lookError!,
  'purple': styles.lookPurple!,
  'orange': styles.lookOrange!,
  'gray': styles.lookGray!,
  'red': styles.lookRed!,
  'green': styles.lookGreen!,
  'yellow': styles.lookYellow!,
  'black': styles.lookBlack!,
  'light': styles.lookLight!,
};

const SIZE_CLASS: Record<IconTileSize, string> = {
  '2xl': styles.size2xl!,
  xl: styles.sizeXl!,
  lg: styles.sizeLg!,
  md: styles.sizeMd!,
  sm: styles.sizeSm!,
  60: styles.size60!,
  52: styles.size52!,
  48: styles.size48!,
  40: styles.size40!,
  32: styles.size32!,
  28: styles.size28!,
  38: styles.size38!,
  24: styles.size24!,
  20: styles.size20!,
  36: styles.size36!,
  22: styles.size22!,
  16: styles.size16!,
};

const ICON_SIZE_CLASS: Record<IconTileIconSize, string> = {
  28: styles.iconSize28!,
  24: styles.iconSize24!,
  20: styles.iconSize20!,
  16: styles.iconSize16!,
};

/** Glyph slot per size (Figma icon frame). */
const ICON_SIZE: Record<IconTileSize, number> = {
  '2xl': 30,
  xl: 28,
  lg: 24,
  md: 20,
  sm: 16,
  60: 24,
  52: 24,
  48: 24,
  40: 24,
  32: 24,
  28: 16,
  38: 20,
  24: 24,
  20: 12,
  36: 20,
  22: 12,
  16: 10,
};

const named = computed(() => Boolean(props.label));
const special = computed(() => SPECIAL_LOOKS.has(props.appearance));
const resolvedIntent = computed<IconTileIntent>(() => props.intent ?? (special.value ? 'gray' : 'neutral'));
const rootClass = computed(() =>
  clsx(
    styles.root,
    APPEARANCE_CLASS[props.appearance],
    INTENT_CLASS[resolvedIntent.value],
    special.value && LOOK_INTENT_CLASS[resolvedIntent.value],
    SIZE_CLASS[props.size],
    props.shape === 'rounded' && styles.shapeRounded,
    props.iconSize != null && ICON_SIZE_CLASS[props.iconSize],
  ),
);
const glyphSize = computed(() => props.iconSize ?? ICON_SIZE[props.size]);
</script>

<template>
  <span
    :class="rootClass"
    :role="named ? 'img' : undefined"
    :aria-label="named ? label : undefined"
    :aria-hidden="named ? undefined : 'true'"
  >
    <span v-if="slots.default" :class="styles.content"><slot /></span>
    <IconBase v-else :icon="icon" :size="glyphSize" :class="styles.icon" />
  </span>
</template>
