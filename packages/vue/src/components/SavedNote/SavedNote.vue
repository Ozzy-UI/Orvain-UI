<script setup lang="ts">
import { motionMs } from '@orvain/utils';
import { onBeforeUnmount, ref, useSlots } from 'vue';
import { clsx } from 'clsx';
import { iconCheck } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/SavedNote/SavedNote.module.css';
const PHASE_MS = 1500;

/**
 * SavedNote — the quiet "Saved" note that settles beside a heading or a row
 * after a change is stored. With `autoHide` it fades and leaves by itself.
 * `saving` shows the step before it; the `action` slot holds an Undo. The
 * `chip` variant raises it into a pill, `dot` draws a status dot.
 */
/** `tick` (default): the quiet green tick and word. `chip`: a raised pill
 *  under a field that says what was set ("Location set to **Lisbon**"), with
 *  room for one action such as Undo. `dot`: a 7px status dot and the word in
 *  the text style around it (a settings footer, a form header, an editor's
 *  status bar); while `saving` the dot greys and breathes. */
export type SavedNoteVariant = 'tick' | 'chip' | 'dot';

export interface SavedNoteProps {
  /** The words beside the mark, for example "Saved". The `label` slot can hold
   *  richer words; in a `chip` a `<b>` in it takes the primary ink. */
  label?: string | undefined;
  /** The "Saving…" step: the mark turns into a grey dot that breathes and
   *  `savingLabel` (when given) replaces `label`. Default false. */
  saving?: boolean | undefined;
  /** The words while `saving`, for example "Saving…". */
  savingLabel?: string | undefined;
  /** Fades out after a moment and then leaves the page. Default false. */
  autoHide?: boolean | undefined;
  /** Default `tick`. */
  variant?: SavedNoteVariant | undefined;
  /** `chip` only: plays the chip's way out (a fade); remove it afterwards. */
  leaving?: boolean | undefined;
  /** ARIA role, for example `status` on a chip that announces what was set. */
  role?: string | undefined;
  /** Announces the words when they change (a polite live region on the words
   *  only, so an action beside them is not part of it). */
  live?: boolean | undefined;
}

const props = withDefaults(defineProps<SavedNoteProps>(), { autoHide: false, saving: false, variant: 'tick', leaving: false, live: false });
const slots = useSlots();
defineSlots<{
  /** Replaces `label`. */
  label?(): unknown;
  /** A control after the words, for example an Undo button. */
  action?(): unknown;
}>();
const phase = ref<'in' | 'out' | 'gone'>('in');
let a: ReturnType<typeof setTimeout> | undefined;
let b: ReturnType<typeof setTimeout> | undefined;
if (props.autoHide) {
  a = setTimeout(() => (phase.value = 'out'), PHASE_MS);
  b = setTimeout(() => (phase.value = 'gone'), PHASE_MS + motionMs(undefined, 'slowest'));
}
onBeforeUnmount(() => {
  clearTimeout(a);
  clearTimeout(b);
});
</script>

<template>
  <span
    v-if="phase !== 'gone'"
    :role="role"
    :class="clsx(props.variant === 'dot' ? styles.dot : styles.root, props.variant === 'chip' && styles.chip, props.saving && styles.saving, phase === 'out' && styles.out, props.variant === 'chip' && props.leaving && styles.leaving)"
  >
    <i v-if="props.variant === 'dot' || props.saving" :class="styles.mark" aria-hidden="true" />
    <IconBase v-else :icon="iconCheck" aria-hidden="true" />
    <span v-if="props.variant !== 'tick' || props.live || slots.action" :class="props.variant === 'chip' ? styles.msg : undefined" :aria-live="props.live ? 'polite' : undefined">
      <template v-if="props.saving && props.savingLabel !== undefined">{{ savingLabel }}</template>
      <slot v-else name="label">{{ label }}</slot>
    </span>
    <template v-else-if="props.saving && props.savingLabel !== undefined">{{ savingLabel }}</template>
    <slot v-else name="label">{{ label }}</slot>
    <slot name="action" />
  </span>
</template>
