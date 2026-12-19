<script setup lang="ts">
import { computed, getCurrentInstance, ref, useSlots } from 'vue';
import { clsx } from 'clsx';
import ChartState from '../Chart/ChartState.vue';
import Image from '../Image/Image.vue';
import Text from '../Text/Text.vue';
import styles from '@orvain/styles/components/MediaTile/MediaTile.module.css';

/** Where the caption sits: under the media (`stack`) or beside it (`row`). */
export type MediaTileLayout = 'stack' | 'row';
/** `plain`: no padding, no fill. `card`: padded, washes on hover. `glass`: dark glass over a picture or a film. */
export type MediaTileSurface = 'plain' | 'card' | 'glass';
/** Name size: `sm` 12px, `md` 14px, `lg` the 16px bold word-mark (quiet until pointed at). */
export type MediaTileSize = 'sm' | 'md' | 'lg';
/** Media and caption line up at the start, or in the middle. */
export type MediaTileAlign = 'start' | 'center';
/** Where the `overlay` sits on the media: in the middle, along the bottom edge, or on the bottom corner. */
export type MediaTileOverlayPlacement = 'center' | 'bottom' | 'bottomEnd';

export interface MediaTileProps {
  /** A picture, drawn with the base Image in a rounded frame. Without it the `media` slot is shown. */
  src?: string;
  /** Puts the `media` slot in the picture frame (a thumbnail cut from a sprite sheet, a video poster). A `src` picture is always framed. */
  framed?: boolean;
  /** The picture's alternative text. Defaults to `''` (the caption or `aria-label` names the tile). */
  alt?: string;
  /** The picture's shape, `width / height` (`16 / 9`, `1`). Defaults to a square. */
  ratio?: number | string;
  /** The tile and its picture take the whole box they sit in (a justified photo grid). */
  fill?: boolean;
  /** Small line above the name ("Chapter 4"). The `kicker` slot takes rich content. */
  kicker?: string;
  /** The name. One line, cut with an ellipsis (unless `wrap`). The `label` slot takes rich content. */
  label?: string;
  /** The name runs over as many lines as it needs (an article title) and is not cut. */
  wrap?: boolean;
  /** Small line under the name ("2 · 1:45"). The `meta` slot takes rich content. */
  meta?: string;
  /** Caption under the media (`stack`, default) or beside it (`row`). */
  layout?: MediaTileLayout;
  /** Media and caption at the start (default) or in the middle. */
  align?: MediaTileAlign;
  /** `plain` (default), `card` or `glass`. */
  surface?: MediaTileSurface;
  /** Name size. Defaults to `md`. */
  size?: MediaTileSize;
  /** Where the overlay sits. Defaults to `center`. */
  overlayPlacement?: MediaTileOverlayPlacement;
  /** Picked. On a button it is also announced (`aria-pressed`); leave it unset on a tile that cannot be picked. */
  selected?: boolean;
  /** Where you are now (the chapter that is playing): `aria-current`. */
  current?: boolean;
  /** The picture is on its way: it blurs and the tile is `aria-busy`. */
  loading?: boolean;
  /** `ready` (default), or `loading`, `empty` and `error`: the shared in-block state in the tile's box (the picture's shape), in place of the tile. */
  state?: 'ready' | 'loading' | 'empty' | 'error';
  disabled?: boolean;
  /** Renders a link. */
  href?: string;
  /** The element, when it is not given by `href` / `onClick` (a button whose clicks a parent handles). */
  as?: 'a' | 'button' | 'div';
  /** A parent draws one hover wash for all tiles (a glider), so a `card` tile stays clear on hover. */
  sharedHighlight?: boolean;
}

/*
 * MediaTile: one tile you can press. Its media is a picture (`src`, the base
 * Image) or a mark (the `media` slot: an Icon Tile, a Logo tile, an Avatar),
 * with an optional caption (`kicker`, `label`, `meta`) under it or beside it.
 * `href` renders a link, `onClick` a button (or `as` picks the element);
 * otherwise a static tile. Other attributes (`aria-label`, data-*, focus
 * listeners) reach the tile.
 */
const props = withDefaults(defineProps<MediaTileProps>(), {
  framed: false,
  alt: '',
  fill: false,
  wrap: false,
  layout: 'stack',
  align: 'start',
  surface: 'plain',
  size: 'md',
  overlayPlacement: 'center',
  selected: undefined,
  current: false,
  loading: false,
  state: 'ready',
  disabled: false,
  sharedHighlight: false,
});

defineSlots<{
  /** The mark: an Icon Tile, a Logo tile, an Avatar or any node. Used when there is no `src`. Mirrors React `media`. */
  media?(): unknown;
  /** Drawn over the media, not pressable on its own: a progress line, a tick, an upload ring. Mirrors React `overlay`. */
  overlay?(): unknown;
  /** Rich content for the small line above the name. */
  kicker?(): unknown;
  /** Rich content for the name. */
  label?(): unknown;
  /** Rich content for the small line under the name. */
  meta?(): unknown;
}>();

const emit = defineEmits<{
  /** Listening to `click` renders a button (when there is no `href`); mirrors React `onClick`. */
  click: [event: MouseEvent];
  /** Listening to `retry` shows Retry in the `error` and `empty` states. */
  retry: [];
}>();
// A declared emit is not in the props, so the listener is read from the vnode (as AgentRow does).
const instance = getCurrentInstance();
const listensClick = () => !!instance?.vnode.props?.onClick;

const slots = useSlots();

const SURFACE_CLASS: Record<MediaTileSurface, string | undefined> = { plain: styles.plain, card: styles.card, glass: styles.glass };
const OVERLAY_CLASS: Record<MediaTileOverlayPlacement, string | undefined> = {
  center: undefined,
  bottom: styles.overlayBottom,
  bottomEnd: styles.overlayBottomEnd,
};
const LABEL_SIZE = { sm: 12, md: 14, lg: 16 } as const;

const tag = computed(() => props.as ?? (props.href !== undefined ? 'a' : listensClick() ? 'button' : 'div'));
const picture = computed(() => props.src !== undefined || (props.framed && !!slots.media));
const hasMedia = computed(() => picture.value || !!slots.media);
const hasKicker = computed(() => !!slots.kicker || props.kicker !== undefined);
const hasLabel = computed(() => !!slots.label || props.label !== undefined);
const hasMeta = computed(() => !!slots.meta || props.meta !== undefined);

const rootClass = computed(() =>
  clsx(
    styles.root,
    SURFACE_CLASS[props.surface],
    props.surface === 'glass' && clsx(styles.onGlass, (props.selected || props.current) && styles.onGlassStrong),
    props.size === 'lg' && styles.sizeLg,
    props.layout === 'row' && styles.row,
    props.align === 'center' && styles.alignCenter,
    picture.value && styles.picture,
    props.fill && styles.fill,
    tag.value !== 'div' && styles.interactive,
    props.selected && styles.selected,
    props.current && styles.current,
    props.loading && styles.loading,
    props.disabled && styles.disabled,
  ),
);
const rootStyle = computed(() => (props.ratio !== undefined ? { '--media-tile-ratio': String(props.ratio) } : undefined));
const attrs = computed(() => {
  if (tag.value === 'a') return { href: props.disabled ? undefined : props.href, 'aria-disabled': props.disabled ? true : undefined };
  if (tag.value === 'button') return { type: 'button', 'aria-pressed': props.selected, disabled: props.disabled };
  return { 'aria-disabled': props.disabled ? true : undefined };
});

function press(event: MouseEvent) {
  if (props.disabled) {
    event.preventDefault();
    return;
  }
  if (listensClick()) emit('click', event);
}
// A picture that fails to load shows the frame's neutral fill, never the browser's broken-image glyph.
const badSrc = ref<string | undefined>(undefined);
</script>

<template>
  <div v-if="state !== 'ready'" :data-state="state" :class="clsx(styles.root, styles.stateTile)" :style="rootStyle">
    <ChartState illustration="photos-filled-floor" :class="styles.state" :state="state" family="media" tile :name="label" :retry="!!instance?.vnode.props?.onRetry" @retry="emit('retry')" />
  </div>
  <component
    :is="tag"
    v-else
    :class="rootClass"
    :style="rootStyle"
    :data-shared-highlight="sharedHighlight ? '' : undefined"
    :aria-current="current ? 'true' : undefined"
    :aria-busy="loading ? true : undefined"
    v-bind="attrs"
    @click="press"
  >
    <span v-if="hasMedia" :class="styles.media">
      <span v-if="picture" :class="styles.frame">
        <template v-if="src !== undefined">
          <Image v-if="badSrc !== src" :src="src" :alt="alt" fill :draggable="false" @error="badSrc = src" />
        </template>
        <slot v-else name="media" />
      </span>
      <slot v-else name="media" />
      <span v-if="$slots.overlay" :class="clsx(styles.overlay, OVERLAY_CLASS[overlayPlacement])"><slot name="overlay" /></span>
    </span>
    <span v-if="hasKicker || hasLabel || hasMeta" :class="styles.caption">
      <Text v-if="hasKicker" as="span" :size="12" weight="medium" :leading="1.4" tone="inherit" truncate :class="styles.kicker">
        <slot name="kicker">{{ kicker }}</slot>
      </Text>
      <Text
        v-if="hasLabel"
        as="span"
        :size="LABEL_SIZE[size]"
        :weight="size === 'lg' ? 'bold' : 'medium'"
        :leading="1.4"
        tone="inherit"
        :truncate="!wrap"
      >
        <slot name="label">{{ label }}</slot>
      </Text>
      <Text v-if="hasMeta" as="span" :size="12" weight="regular" :leading="1.4" tone="inherit" numeric truncate :class="styles.meta">
        <slot name="meta">{{ meta }}</slot>
      </Text>
    </span>
  </component>
</template>
