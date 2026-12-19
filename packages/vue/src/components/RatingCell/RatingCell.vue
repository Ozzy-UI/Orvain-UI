<script setup lang="ts">
/**
 * RatingCell — the one rating cell. By default Figma "Rating Cell [1.0]"
 * (5288:192): a single star / heart toggle tile (WAI-ARIA button pattern,
 * toggle variant): `aria-pressed` reflects Active, Enter / Space toggle
 * (native button activation). Its accessible name defaults to "Star" /
 * "Heart"; pass `aria-label` for a task-specific name such as "Add to
 * favourites". `shape="bar" | "tray" | "round"`, `glyph="outline"`, `type="emoji" | "number"` and
 * `:toggle="false"` draw the cell of a rating bar.
 */
import { computed, useAttrs } from 'vue';
import { clsx } from 'clsx';
import { iconRatingHeart } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import Asset from '../Asset/Asset.vue';
import IconButton from '../IconButton/IconButton.vue';
import { ratingFaceFor } from '../../internal/ratingFaces';
import { ratingHeartFilled, ratingStarFilled, ratingStarOutline } from '../../internal/ratingArtwork';
import { useControllableState } from '../../internal/useControllableState';
import styles from '@orvain/styles/components/RatingCell/RatingCell.module.css';

/** What the cell shows. Figma "Rating Cell [1.0]" (5288:192) has Star and Heart; Emoji and Number are the "Rating Bar Items [1.0]" (5288:271) contents. */
export type RatingCellType = 'star' | 'heart' | 'emoji' | 'number';

/**
 * Figma "🖱️ Hover" axis as a forced visual state (docs / regression); the
 * natural `:hover` gives the same look on a `default` cell.
 */
export type RatingCellState = 'default' | 'hover';

/** `tile` is the raised 56px square; `bar` is the flat 64 x 36 cell of a rating bar; `tray` is one 52px cell of the
 *  RatingBar face tray (its pick is a thumb the bar slides under it); `round` is one round cell of the compact
 *  picker (its pick is a raised disc). `tray` and `round` draw an emoji face. */
export type RatingCellShape = 'tile' | 'bar' | 'tray' | 'round';

/** `solid` always draws the solid glyph; `outline` draws an outline that fills on hover and when on. */
export type RatingCellGlyph = 'solid' | 'outline';

export interface RatingCellProps {
  /** Content. Defaults to 'star' (Figma default variant). */
  type?: RatingCellType;
  /** Controlled on-state (`v-model:active`, Figma "🟢 Active"), announced with `aria-pressed` on a toggle. */
  active?: boolean;
  /** Uncontrolled initial on-state. Defaults to false. */
  defaultActive?: boolean;
  /** Forced visual state (Figma "Hover" axis). Defaults to 'default'. */
  state?: RatingCellState;
  /** Shape of the cell. Defaults to 'tile'. */
  shape?: RatingCellShape;
  /** Star / heart drawing. Defaults to 'solid'. */
  glyph?: RatingCellGlyph;
  /** A toggle button (default): `aria-pressed`, a default name and its own on-state. `false` is a plain
   *  button whose look follows `active`, for a group that gives it a role (a radio in RatingBar). */
  toggle?: boolean;
  /** Number shown by type="number", and the face picked by type="emoji". Defaults to 1. */
  value?: number;
  /** Image source for type="emoji". Unset: the registry face for `value`
   *  (1 angry, 2 frowning, 3 neutral, 4 smiling, 5 grinning) from @orvain/assets. */
  emoji?: string;
  /** No hover look, a default cursor and no toggling. */
  readOnly?: boolean;
}

const props = withDefaults(defineProps<RatingCellProps>(), {
  type: 'star',
  active: undefined,
  defaultActive: false,
  state: 'default',
  shape: 'tile',
  glyph: 'solid',
  toggle: true,
  value: 1,
  emoji: undefined,
  readOnly: false,
});

const emit = defineEmits<{
  (e: 'update:active', value: boolean): void;
  /** Fires with the next on-state when the cell is toggled. */
  (e: 'activeChange', value: boolean): void;
}>();

const shapeClass: Record<RatingCellShape, string> = {
  tile: styles.shapeTile!,
  bar: styles.shapeBar!,
  tray: styles.shapeTray!,
  round: styles.shapeRound!,
};

/** Glyph size per shape (px): the tile, bar, tray and round ladder. */
const shapeSize: Record<RatingCellShape, number> = { tile: 32, bar: 20, tray: 30, round: 26 };

const typeClass: Record<RatingCellType, string> = {
  star: '',
  heart: styles.typeHeart!,
  emoji: styles.typeEmoji!,
  number: styles.typeNumber!,
};

const attrs = useAttrs();
const [pressed, setPressed] = useControllableState<boolean>({
  value: () => props.active,
  defaultValue: props.defaultActive,
  onChange: (next) => { emit('update:active', next); emit('activeChange', next); },
  name: 'RatingCell active',
});
const on = computed(() => (props.toggle ? pressed.value : (props.active ?? false)));
const size = computed(() => shapeSize[props.shape]);
const label = computed(
  () => (attrs['aria-label'] as string | undefined) ?? (!props.toggle ? undefined : props.type === 'heart' ? 'Heart' : props.type === 'star' ? 'Star' : undefined),
);

function onClick() {
  if (!props.toggle || props.readOnly) return;
  setPressed(!pressed.value);
}
</script>

<template>
  <IconButton
    unstyled
    type="button"
    :aria-pressed="toggle ? on : undefined"
    :aria-label="label"
    :class="
      clsx(
        styles.root,
        shapeClass[shape],
        typeClass[type],
        on && styles.active,
        state === 'hover' && styles.stateHover,
        readOnly && styles.readOnly,
      )
    "
    @click="onClick"
  >
    <template v-if="type === 'emoji'">
      <img v-if="emoji" :class="styles.emoji" :src="emoji" alt="" />
      <Asset v-else :class="styles.emoji" :asset="ratingFaceFor(value)" :size="size" />
    </template>
    <span v-else-if="type === 'number'" :class="styles.label" aria-hidden="true">{{ value }}</span>
    <template v-else-if="glyph === 'outline'">
      <IconBase :class="styles.glyphOutline" :icon="type === 'heart' ? iconRatingHeart : ratingStarOutline" :size="size" />
      <IconBase :class="styles.glyphSolid" :icon="type === 'heart' ? ratingHeartFilled : ratingStarFilled" :size="size" />
    </template>
    <IconBase v-else :class="styles.glyph" :icon="type === 'heart' ? ratingHeartFilled : ratingStarFilled" :size="size" />
  </IconButton>
</template>
