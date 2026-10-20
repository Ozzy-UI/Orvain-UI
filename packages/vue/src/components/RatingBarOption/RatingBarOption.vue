<script setup lang="ts">
/**
 * RatingBarOption — Figma "Rating Bar Items [1.0]" (5288:271), one cell of
 * RatingBar ("Rating Bar [1.0]"). A plain `<button>`: give it an
 * accessible name (`aria-label`) and, inside a group, the role and checked
 * state of its pattern (RatingBar uses `role="radio"` + `aria-checked`).
 * Other attributes and listeners fall through to the `<button>`.
 */
import { computed } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import Asset from '../Asset/Asset.vue';
import { iconRatingHeart, iconRatingStar } from '@orvain/icons';
import { emojiAngry, emojiFrowning, emojiGrinningSmilingEyes, emojiNeutral, emojiSmiling } from '@orvain/assets';
import { ratingHeartFilled, ratingStarFilled } from '../../internal/ratingArtwork';

/* Emoji faces by score, angry (1) → grinning (5): the website's rating faces
   (design-approved website-blocks change; Figma repeats the grinning face). */
const FACES = [emojiAngry, emojiFrowning, emojiNeutral, emojiSmiling, emojiGrinningSmilingEyes];
const faceFor = (value: number) => FACES[Math.min(Math.max(Math.round(value), 1), FACES.length) - 1]!;
import styles from '@orvain/styles/components/RatingBarOption/RatingBarOption.module.css';

/** Figma "Rating Bar Items [1.0]" (5288:271) Type axis. */
export type RatingBarOptionType = 'emoji' | 'number' | 'star' | 'heart';

/**
 * Figma "🖱️ State" axis. `hover` forces the hover look (docs / regression);
 * the natural `:hover` gives the same look on a `default` item.
 */
export type RatingBarOptionState = 'default' | 'hover' | 'selected';

export interface RatingBarOptionProps {
  /** Cell content. Defaults to 'emoji' (Figma default variant). */
  type?: RatingBarOptionType;
  /** Figma "State" axis. Defaults to 'default'. */
  state?: RatingBarOptionState;
  /** Number shown by type="number". Defaults to 1 (Figma). */
  value?: number;
  /** Image source for type="emoji". Unset: the registry face for `value`
   *  (1 angry, 2 frowning, 3 neutral, 4 smiling, 5 grinning) from @orvain/assets. */
  emoji?: string;
  /** No hover look and a default cursor (used by a read-only RatingBar). */
  readOnly?: boolean;
}

const props = withDefaults(defineProps<RatingBarOptionProps>(), {
  type: 'emoji',
  state: 'default',
  value: 1,
  emoji: undefined,
  readOnly: false,
});

const typeClass: Record<RatingBarOptionType, string> = {
  emoji: styles.typeEmoji!,
  number: styles.typeNumber!,
  star: styles.typeStar!,
  heart: styles.typeHeart!,
};

const glyph = computed(() => (props.type === 'heart' ? iconRatingHeart : iconRatingStar));
const filled = computed(() => (props.type === 'heart' ? ratingHeartFilled : ratingStarFilled));
</script>

<template>
  <button
    type="button"
    :class="
      clsx(
        styles.root,
        typeClass[type],
        state === 'hover' && styles.stateHover,
        state === 'selected' && styles.stateSelected,
        readOnly && styles.readOnly,
      )
    "
  >
    <template v-if="type === 'emoji'">
      <img v-if="emoji" :class="styles.emoji" :src="emoji" alt="" />
      <Asset v-else :class="styles.emoji" :asset="faceFor(value)" :size="20" />
    </template>
    <span v-else-if="type === 'number'" :class="styles.label" aria-hidden="true">{{ value }}</span>
    <template v-else>
      <IconBase :class="styles.glyphOutline" :icon="glyph" :size="20" />
      <IconBase :class="styles.glyphSolid" :icon="filled" :size="20" />
    </template>
  </button>
</template>
