<script lang="ts">
import type { IconSource } from '@orvain/icons';
import type { PillStatus } from '../../alerts/ToastParts/pill';

export interface ToastChipAction {
  label: string;
  onClick: () => void;
  /** A glyph before the label, for example the undo arrow. */
  icon?: IconSource | undefined;
}

export interface ToastChipProps {
  /** The words, for example "Conversation archived". The `title` slot can hold richer words. */
  title?: string | undefined;
  /** A second, quieter line under the words; the first line then reads as its heading. The `description`
   *  slot can hold richer words. */
  description?: string | undefined;
  /** The case the chip tells: a solid disc in its colour with its mark (check, info, warning, X, refresh; a spinner
   *  for `busy`), the ring running round it. Default `info`. */
  status?: PillStatus | undefined;
  /** Short for `status="success"`: the thing is done. */
  tick?: boolean | undefined;
  /** A glyph before the words, in place of the status ring. */
  icon?: IconSource | undefined;
  /** One action, such as Undo, or a short list of them. Pressing one only runs its handler: the block decides
   *  whether the chip then leaves. */
  action?: ToastChipAction | ToastChipAction[] | undefined;
  /** Emits `dismiss` after this many ms; the clock holds while the pointer or focus is on the chip and starts
   *  again when `title` changes. Default `null`: the chip stays until the block removes it. */
  duration?: number | null | undefined;
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue';
import { clsx } from 'clsx';
import { HoldClock, HOLD_FOCUS, HOLD_HOVER } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import CountdownRing from '../../alerts/ToastParts/CountdownRing.vue';
import styles from '@orvain/styles/components/blocks/overlay/Toast/ToastChip.module.css';

/**
 * ToastChip — the Toast pill as a plain piece: the island pill of the Toast (ink pill, case disc and ring, words, paper
 * actions). A block renders it itself and places it (inline, at the foot of a card, under a bell): there is no
 * provider, no page-corner stack and no dismiss button. It is a polite status (`role="status"`), with one or two
 * actions and an optional timeout (the ring runs down over it).
 */
const props = withDefaults(defineProps<ToastChipProps>(), {
  status: undefined,
  tick: false,
  duration: null,
});
const emit = defineEmits<{
  /** The time is up. */
  dismiss: [];
}>();
defineSlots<{
  /** Richer words than `title`. */
  title?(): unknown;
  /** Richer words than `description`. */
  description?(): unknown;
  /** A picture before the words (an icon tile, a face); it sits concentric with the pill's start. */
  leading?(): unknown;
}>();
const slots = useSlots();

const actions = computed(() => (props.action ? (Array.isArray(props.action) ? props.action : [props.action]) : []));
const twoLine = computed(() => props.description != null || !!slots.description);

// The clock: it holds while the pointer or focus is on the chip.
const clock = new HoldClock(() => emit('dismiss'));
function arm() {
  clock.clear();
  if (props.duration == null) return;
  clock.start(props.duration);
}
// A chip is a status, not a control, so the pointer is followed with plain listeners on its box.
const root = ref<HTMLElement | null>(null);
const onEnter = () => clock.hold(HOLD_HOVER);
const onLeave = () => clock.release(HOLD_HOVER);
onMounted(() => {
  root.value?.addEventListener('mouseenter', onEnter);
  root.value?.addEventListener('mouseleave', onLeave);
  arm();
});
watch(() => [props.duration, props.title], arm);
onBeforeUnmount(() => {
  root.value?.removeEventListener('mouseenter', onEnter);
  root.value?.removeEventListener('mouseleave', onLeave);
  clock.clear();
});
</script>

<template>
  <div
    ref="root"
    role="status"
    :data-timed="duration != null ? '' : undefined"
    :class="clsx(styles.chip, slots.leading && styles.hasLeading, actions.length > 0 && styles.hasAction, twoLine && styles.twoLine)"
    :style="duration != null ? { '--t-duration': `${duration}ms` } : undefined"
    @focusin="clock.hold(HOLD_FOCUS)"
    @focusout="clock.release(HOLD_FOCUS)"
  >
    <span v-if="slots.leading" :class="styles.leading"><slot name="leading" /></span>
    <span v-else-if="icon != null" :class="styles.glyph" aria-hidden="true"><IconBase :icon="icon" size="md" /></span>
    <span v-else :class="styles.ring" aria-hidden="true">
      <CountdownRing :key="title" :status="status ?? (tick ? 'success' : 'info')" />
    </span>
    <span :class="styles.text">
      <span :class="styles.title"><slot name="title">{{ title }}</slot></span>
      <span v-if="twoLine" :class="styles.desc"><slot name="description">{{ description }}</slot></span>
    </span>
    <span v-if="actions.length" :class="styles.actions">
      <FlatButton
        v-for="a in actions"
        :key="a.label"
        variant="secondary"
        surface="ink"
        size="xs"
        pill
        :class="styles.action"
        :right-icon="false"
        :left-icon="a.icon != null"
        @click="a.onClick()"
      >
        <template v-if="a.icon != null" #swapLeftIcon><IconBase :icon="a.icon" size="sm" /></template>
        {{ a.label }}
      </FlatButton>
    </span>
  </div>
</template>
