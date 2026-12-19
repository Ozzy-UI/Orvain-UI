<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { IconSource } from '@orvain/icons';
import { motionMs } from '@orvain/utils';
import Fold from '../../../Fold/Fold.vue';
import ToastChip from '../../overlay/Toast/ToastChip.vue';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

export interface FeedToastAction {
  label: string;
  icon?: IconSource | undefined;
  onClick: () => void;
}

/**
 * The base Toast chip (ink) in a reserved row of the card, in the flow: it opens a Fold under the
 * content (never over a button or a line), shows a message, an optional glyph and up to two actions
 * (Undo, View), and folds shut after `ms` or when an action is pressed. Reduced motion: instant.
 * Self-contained: a block renders it where the row belongs. Internal to the activity feed blocks.
 */
const props = withDefaults(defineProps<{ message: string; icon?: IconSource | undefined; actions?: FeedToastAction[] | undefined; ms?: number | undefined }>(), { icon: undefined, actions: () => [], ms: 3600 });
const emit = defineEmits<{ done: [] }>();

const open = ref(false);
const slot = ref<HTMLElement | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;
let frame = 0;

// Opens on the next frame so the Fold grows from nothing.
onMounted(() => {
  frame = requestAnimationFrame(() => (open.value = true));
});
onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  clearTimeout(timer);
});
// A new message replaces the old one in the same row: it stays open for its own time.
watch(
  () => props.message,
  () => {
    clearTimeout(timer);
    open.value = true;
  },
);

function leave() {
  const shown = props.message;
  open.value = false;
  clearTimeout(timer);
  timer = setTimeout(
    () => {
      // An action may have put a new toast in this row: it is not ours to close.
      if (props.message === shown) emit('done');
    },
    motionMs(slot.value, 'base'),
  );
}
const acts = () =>
  props.actions.map((a) => ({
    label: a.label,
    icon: a.icon,
    onClick: () => {
      a.onClick();
      leave();
    },
  }));
</script>

<template>
  <div ref="slot" :class="styles.toastHost">
    <Fold :open="open" fade :class="styles.toastSlot">
      <div :class="styles.toastRow">
        <ToastChip :title="props.message" :icon="props.icon" :action="acts()" :duration="props.ms" @dismiss="leave" />
      </div>
    </Fold>
  </div>
</template>
