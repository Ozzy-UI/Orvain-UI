<script lang="ts">
import type { IconSource } from '@orvain/icons';

/** `ink` (default): the inverse pill, black in light and white in dark. `surface`: a raised chip in the card
 *  colour. `glass`: a frosted chip for a photo or a busy stage (the Card's glass look). */
export type ToastChipTone = 'ink' | 'surface' | 'glass';
/** `sm` (default) is 36px tall, `md` 40px. */
export type ToastChipSize = 'sm' | 'md';

export interface ToastChipAction {
  label: string;
  onClick: () => void;
  /** A glyph before the label, for example the undo arrow. */
  icon?: IconSource | undefined;
  /** `quiet` (default): words only. `tint`: a tinted chip button. */
  look?: 'quiet' | 'tint' | undefined;
}

export interface ToastChipProps {
  /** The words, for example "Conversation archived". The `title` slot can hold richer words. */
  title?: string | undefined;
  /** A second, quieter line under the words; the first line then reads as its heading. The `description`
   *  slot can hold richer words. */
  description?: string | undefined;
  /** Default `ink`. */
  tone?: ToastChipTone | undefined;
  /** Default `sm`. */
  size?: ToastChipSize | undefined;
  /** A green tick before the words. Default false. */
  tick?: boolean | undefined;
  /** A glyph before the words (instead of the tick). */
  icon?: IconSource | undefined;
  /** One action, such as Undo, or a short list of them. Pressing one only runs its handler: the block decides
   *  whether the chip then leaves. */
  action?: ToastChipAction | ToastChipAction[] | undefined;
  /** Emits `dismiss` after this many ms; the clock holds while the pointer or focus is on the chip and starts
   *  again when `title` changes. Default `null`: the chip stays until the block removes it. */
  duration?: number | null | undefined;
  /** Plays the chip's way out (a fade); remove it afterwards. Default false. */
  leaving?: boolean | undefined;
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../../../Icon/IconBase.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import StatusIcon from '../../../StatusIcon/StatusIcon.vue';
import styles from '@orvain/styles/components/blocks/overlay/Toast/ToastChip.module.css';

/**
 * ToastChip — the chip-sized Toast as a plain piece. A block renders it itself and places it (inline, at the
 * foot of a card, under a bell): there is no provider, no page-corner stack and no dismiss button. It is a
 * polite status (`role="status"`), with an optional tick, one or two actions and an optional timeout.
 */
const props = withDefaults(defineProps<ToastChipProps>(), {
  tone: 'ink',
  size: 'sm',
  tick: false,
  duration: null,
  leaving: false,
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
const mark = computed(() => !slots.leading && (props.tick || props.icon != null));

// The clock: it holds while the pointer or focus is on the chip.
const clock: { id: ReturnType<typeof setTimeout> | null; left: number; since: number; held: number } = { id: null, left: 0, since: 0, held: 0 };
function run() {
  if (clock.id != null || clock.held > 0 || clock.left <= 0) return;
  clock.since = Date.now();
  clock.id = setTimeout(() => { clock.id = null; clock.left = 0; emit('dismiss'); }, clock.left);
}
function hold(by: number) {
  clock.held |= by;
  if (clock.id == null) return;
  clearTimeout(clock.id);
  clock.id = null;
  clock.left = Math.max(1, clock.left - (Date.now() - clock.since));
}
function release(by: number) {
  clock.held &= ~by;
  run();
}
function stop() {
  if (clock.id != null) clearTimeout(clock.id);
  clock.id = null;
  clock.left = 0;
}
function arm() {
  stop();
  if (props.duration == null) return;
  clock.left = props.duration;
  run();
}
// A chip is a status, not a control, so the pointer is followed with plain listeners on its box.
const root = ref<HTMLElement | null>(null);
const onEnter = () => hold(1);
const onLeave = () => release(1);
onMounted(() => {
  root.value?.addEventListener('mouseenter', onEnter);
  root.value?.addEventListener('mouseleave', onLeave);
  arm();
});
watch(() => [props.duration, props.title], arm);
onBeforeUnmount(() => {
  root.value?.removeEventListener('mouseenter', onEnter);
  root.value?.removeEventListener('mouseleave', onLeave);
  stop();
});
</script>

<template>
  <div
    ref="root"
    role="status"
    :data-tone="tone"
    :class="clsx(styles.chip, styles[tone], size === 'md' && styles.md, mark && styles.hasMark, slots.leading && styles.hasLeading, actions.length > 0 && styles.hasAction, twoLine && styles.twoLine, leaving && styles.leaving)"
    @focusin="hold(2)"
    @focusout="release(2)"
  >
    <span v-if="slots.leading" :class="styles.leading"><slot name="leading" /></span>
    <span v-if="mark" :class="styles.mark" aria-hidden="true">
      <IconBase v-if="icon != null" :icon="icon" size="md" />
      <StatusIcon v-else status="done" :class="styles.tick" aria-hidden="true" />
    </span>
    <span :class="styles.text">
      <span :class="styles.title"><slot name="title">{{ title }}</slot></span>
      <span v-if="twoLine" :class="styles.desc"><slot name="description">{{ description }}</slot></span>
    </span>
    <span v-if="actions.length" :class="styles.actions">
      <FlatButton
        v-for="a in actions"
        :key="a.label"
        :variant="a.look === 'tint' ? (tone === 'ink' ? 'secondary' : 'soft') : 'tertiary'"
        :intent="tone === 'ink' ? 'inverse' : 'neutral'"
        :chip="a.look === 'tint' && tone === 'ink'"
        size="3xs"
        pill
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
