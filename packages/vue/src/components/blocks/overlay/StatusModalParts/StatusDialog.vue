<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import {
  attachHold,
  FOLD_BACK_MS,
  FOLD_TOAST_MS,
  morphIn,
  morphOut,
  type OrvainTranslate,
  type StatusDemo,
  type StatusKey,
  type StatusModalController,
  type StatusModalLook,
  type StatusModalState,
} from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import { FlatButton } from '../../../FlatButton';
import { CheckboxWithLabel } from '../../../CheckboxWithLabel';
import Modal from '../Modal/Modal.vue';
import StatusEvidence from './StatusEvidence.vue';
import StatusLabel from './StatusLabel.vue';
import { STATUS_ICON } from './icons';
import { reducedMotion } from './useStatusModal';
import styles from '@orvain/styles/components/blocks/overlay/StatusModalBlock/StatusModalBlock.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

/**
 * The notice: the library `Modal`, shown in the block's screen (`contained`) with the status
 * look and the phone sheet. Mounted only while the notice is open; it stays open through the
 * block's own leave phase and is unmounted when that ends. Internal to the status modal blocks.
 */
const props = defineProps<{
  look: StatusModalLook;
  status: StatusKey;
  demo: StatusDemo;
  state: StatusModalState;
  ctrl: StatusModalController;
  t: OrvainTranslate;
  trigger: HTMLElement | null;
  toastHost: HTMLElement | null;
}>();

const uid = useId();
const modal = ref<{ $el: HTMLElement } | null>(null);
const ok = ref<{ $el: HTMLElement } | null>(null);
const mute = ref(false);

const copy = computed(() => props.demo.copy);
const holdToConfirm = computed(() => props.look === 'stakes' && !!props.demo.danger);
const confirming = computed(() => props.state.phase === 'confirming' || (props.state.phase === 'leaving' && props.state.leaving === 'confirm'));
const closing = computed(() => props.state.phase === 'leaving' && !props.state.animated);
const okFocus = computed(() => props.demo.focus === 'ok');

/** The card's parts the shared-element motion uses: the card, what it holds, the Scrim. */
function parts() {
  const dialog = modal.value?.$el ?? null;
  const card = dialog?.querySelector<HTMLElement>('[data-part="surface"]') ?? null;
  return {
    card,
    inner: card ? (Array.from(card.children) as HTMLElement[]) : [],
    scrim: dialog?.querySelector<HTMLElement>('[data-scrim]') ?? null,
  };
}

let unhold: (() => void) | undefined;

// Opens (after Modal has shown the card and moved focus in): the morph grows from the button.
onMounted(async () => {
  await nextTick();
  const { card, inner } = parts();
  if (props.look === 'morph' && props.trigger && card) morphIn(card, inner, props.trigger, reducedMotion());
  if (holdToConfirm.value && ok.value?.$el) {
    unhold = attachHold(ok.value.$el, {
      onComplete: () => props.ctrl.confirm(mute.value),
      disabled: () => props.ctrl.state.phase !== 'open',
    });
  }
});
onBeforeUnmount(() => {
  unhold?.();
  props.trigger?.removeAttribute('data-ghost');
});

// Closes with the shared-element motion (morph): back into the button, or into the toast.
watch(
  () => [props.state.phase, props.state.animated, props.state.leaving] as const,
  async ([phase, animated, leaving]) => {
    if (phase !== 'leaving' || !animated) return;
    await nextTick();
    const { card, inner, scrim } = parts();
    const trigger = props.trigger;
    if (!card || !trigger) {
      props.ctrl.finish();
      return;
    }
    const toast = leaving === 'confirm' ? (props.toastHost?.querySelector<HTMLElement>('[data-toast]') ?? null) : null;
    const target = toast ?? trigger;
    morphOut(card, inner, scrim, target, getComputedStyle(target).backgroundColor, toast ? FOLD_TOAST_MS : FOLD_BACK_MS, () => {
      trigger.removeAttribute('data-ghost');
      props.ctrl.finish();
    });
  },
  { immediate: true },
);

// Escape and a press on the scrim answer with a cancel.
function onOpenChange(open: boolean) {
  if (!open) props.ctrl.cancel(mute.value);
}
</script>

<template>
  <Modal
    ref="modal"
    open
    contained
    sheet
    look="status"
    :role="demo.role"
    :size="look === 'morph' ? 'sm' : undefined"
    :align="demo.centred ? 'center' : 'left'"
    :tone="look === 'stakes' ? undefined : status"
    :title="copy.title"
    :description="copy.body"
    :show-close-button="false"
    :dismiss-on-backdrop="demo.role === 'dialog'"
    initial-focus="[data-autofocus]"
    :class="clsx(styles.dlg, look === 'morph' && styles.morph, look === 'stakes' && styles.stakes, demo.centred && styles.ctr)"
    :data-status="status"
    :data-closing="closing ? '' : undefined"
    @open-change="onOpenChange"
  >
    <template v-if="look !== 'stakes'" #icon><IconBase :icon="STATUS_ICON[status]" :size="look === 'morph' ? 20 : 22" /></template>
    <template v-if="look === 'stakes'" #lead><StatusEvidence :status="status" :evidence="demo.evidence" /></template>
    <template #footerStart>
      <CheckboxWithLabel brand :class="styles.check" :label="t('data.statusModal.dontShow')" :checked="mute" @update:checked="mute = $event" />
    </template>
    <template #footer>
      <FlatButton
        variant="secondary"
        intent="neutral"
        size="sm"
        pill
        :left-icon="false"
        :right-icon="false"
        :class="clsx(styles.btn, styles.btnSoft)"
        :data-autofocus="!okFocus ? '' : undefined"
        @click="ctrl.cancel(mute)"
      >
        <span :class="styles.lbl">{{ copy.cancel }}</span>
      </FlatButton>
      <FlatButton
        ref="ok"
        variant="primary"
        :intent="demo.danger ? 'error' : 'neutral'"
        size="sm"
        pill
        :left-icon="false"
        :right-icon="false"
        :class="clsx(styles.btn, confirming && styles.isBusy, confirming && look !== 'refined' && styles.go, holdToConfirm && styles.hold)"
        :data-autofocus="okFocus ? '' : undefined"
        :aria-disabled="confirming ? true : undefined"
        :aria-busy="confirming ? true : undefined"
        :aria-describedby="holdToConfirm ? `${uid}-hold` : undefined"
        @click="holdToConfirm ? undefined : ctrl.confirm(mute)"
      >
        <StatusLabel :idle="holdToConfirm ? (copy.hold ?? copy.ok) : copy.ok" :busy="copy.busy" :fill="look !== 'refined'" />
      </FlatButton>
      <VisuallyHidden v-if="holdToConfirm" :id="`${uid}-hold`">{{ t('data.statusModal.holdHint') }}</VisuallyHidden>
    </template>
  </Modal>
</template>
