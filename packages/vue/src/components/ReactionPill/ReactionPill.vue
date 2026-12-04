<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { clsx } from 'clsx';
import { enGeneralReactionPicker } from '@orvain/utils';
import type { AssetDefinition } from '@orvain/assets';
import Asset from '../Asset/Asset.vue';
import RollText from '../RollText/RollText.vue';
import { rollingCountClass } from '../../internal/rollingCount';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/ReactionPill/ReactionPill.module.css';

export interface ReactionPillProps {
  /** The emoji artwork (`emojiRedHeart` from `@orvain/assets`). With `faces`, the artwork of the first face. */
  asset: AssetDefinition;
  /** Plain name of the emoji ("red heart"); it names the pill. */
  label: string;
  /** How many people reacted. */
  count: number;
  /** Your reaction: tinted brand and read as pressed. A second press takes it back. */
  pressed?: boolean | undefined;
  /** Height in px: `28` (default) or `24`, the pill under a chat bubble. */
  size?: 24 | 28 | undefined;
  /** Forces the hover or focus look, for docs and visual tests. */
  state?: 'default' | 'hover' | 'focus' | undefined;
  /**
   * The count rolls: each digit slides to its new value, and the pill pops once when the count
   * changes. Screen readers read the plain figure (the pill's name already says it). No motion
   * under `prefers-reduced-motion`.
   */
  rollCount?: boolean | undefined;
  /** The pill grows in when it mounts (a reaction just added). */
  enter?: boolean | undefined;
  /** The pill shrinks out and ignores input (the last reaction was taken back). Remove it from
   *  the list on `left`, which fires when the motion ends (at once under reduced motion). */
  leaving?: boolean | undefined;
  /**
   * Stacked faces: up to three emoji overlapped in place of the single one, and `count` as the
   * total. The pill is then a disclosure toggle (`aria-expanded`, see `expanded`) that fans the
   * separate reactions out, and `pressed` only tints it. Give it an `aria-label` that says what
   * it opens ("12 reactions, including yours").
   */
  faces?: readonly AssetDefinition[] | undefined;
  /** With `faces`: the fan is open. */
  expanded?: boolean | undefined;
  /** Native disabled. */
  disabled?: boolean | undefined;
}

const props = withDefaults(defineProps<ReactionPillProps>(), {
  pressed: false,
  size: 28,
  state: 'default',
  rollCount: false,
  enter: false,
  leaving: false,
  faces: undefined,
  expanded: false,
  disabled: false,
});
const emit = defineEmits<{ left: [] }>();
defineOptions({ inheritAttrs: false });

const t = useMessages(enGeneralReactionPicker);
const { ariaLabel, restAttrs } = useAriaLabel();
const name = computed(
  () =>
    ariaLabel.value ??
    t(props.pressed ? 'general.reactionPicker.pillYours' : 'general.reactionPicker.pill', {
      count: props.count,
      name: props.label,
    }),
);

const stacked = computed(() => props.faces != null);
// Pop once whenever the count changes; two alternating names restart the animation.
const pops = ref(0);
watch(
  () => props.count,
  () => {
    if (props.rollCount) pops.value += 1;
  },
);
const popClass = computed(() => (props.rollCount && pops.value > 0 ? (pops.value % 2 ? styles.pop : styles.pop2) : undefined));

function onAnimationEnd(event: AnimationEvent) {
  if (props.leaving && event.target === event.currentTarget) emit('left');
}
// Reduced motion plays no animation, so there is no end event to wait for.
watch(
  () => props.leaving,
  (leaving) => {
    if (leaving && typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      emit('left');
    }
  },
);
</script>

<template>
  <button
    type="button"
    :class="
      clsx(
        styles.root,
        state === 'hover' && styles.stateHover,
        state === 'focus' && styles.stateFocus,
        stacked && styles.stacked,
        stacked && pressed && styles.mine,
        enter && styles.enter,
        leaving && styles.leave,
        popClass,
      )
    "
    :data-size="size === 24 ? 24 : undefined"
    :aria-pressed="stacked ? undefined : pressed"
    :aria-expanded="stacked ? expanded : undefined"
    :aria-label="name"
    :disabled="leaving || disabled"
    v-bind="restAttrs()"
    @animationend="onAnimationEnd"
  >
    <span v-if="faces" :class="styles.faces" aria-hidden="true">
      <i v-for="(face, i) in faces.slice(0, 3)" :key="i">
        <Asset :asset="face" :size="size === 24 ? 14 : 16" />
      </i>
    </span>
    <Asset v-else :asset="asset" :class="styles.emoji" />
    <span aria-hidden="true">
      <RollText v-if="rollCount" look="digits" :value="count" decorative :class="rollingCountClass" />
      <template v-else>{{ count }}</template>
    </span>
  </button>
</template>
