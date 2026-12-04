<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, ref, useId, watch, type Ref } from 'vue';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import { useAriaLabel } from '../../internal/useAriaLabel';
import IconBase from '../Icon/IconBase.vue';
import { iconArrowUp, iconClose, iconPaperclip, iconReplyArrow } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import type { IconSource } from '@orvain/icons';
import FileTypeIcon from '../FileTypeIcon/FileTypeIcon.vue';
import IconButton from '../IconButton/IconButton.vue';
import Tag from '../Tag/Tag.vue';
import TokenMirror from '../../internal/TokenMirror.vue';
import styles from '@orvain/styles/components/MessageComposer/MessageComposer.module.css';
import { enCommon, enGeneralChatBubble, enGeneralMessageComposer, enGeneralShared } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';

/** The message a reply answers: shown in the strip above the text. */
export interface MessageComposerReply {
  /** Who wrote it ("Michael"), in bold. */
  name: string;
  /** What it said; one line, cut with an ellipsis. */
  text: string;
}

/** A file attached to the message, shown as a chip. */
export interface MessageComposerFile {
  /** Stable identity (used as the key). Falls back to name. */
  id?: string | number;
  /** File name on the chip. */
  name: string;
}

/** The box grows from one line to 140px, then scrolls, on a grey tray with attach, a status line
 *  (the `status` slot), a counter and send; a reply strip and file chips sit inside the box. Enter
 *  sends, Shift+Enter adds a line. */
export interface MessageComposerProps {
  /** The message this one answers, in a strip above the text. The strip gets a × when a
   *  `cancelReply` listener is set. */
  replyTo?: MessageComposerReply;
  /** Files attached to the message, as chips inside the box. `removeFile` reports the
   *  file whose × was pressed, or the last one on Backspace in an empty field. */
  files?: MessageComposerFile[];
  /** Shows the `length / maxLength` counter (needs `maxLength`). Unset: only from 90% of the limit. */
  showCounter?: boolean;
  /** Native `maxlength` of the textarea. */
  maxLength?: number;
  /** Disabled state. */
  disabled?: boolean;
  /** v-model value. Leave unbound for an uncontrolled field. */
  modelValue?: string;
  /** Initial text when uncontrolled (`v-model` unbound). */
  defaultValue?: string;
  /** Placeholder text. */
  placeholder?: string;
  /** Native textarea id. */
  id?: string;
  /** Aria label for the attach button (icon-only — REQUIRED). */
  actionLabel?: string;
  /** Aria label for the send button. */
  submitLabel?: string;
  /** Override the attach icon (default paperclip). */
  actionIcon?: IconSource;
  /** Names to tint in brand blue when written as `@Name` in the text
   *  (orvain.dev "Tagging composer", design-approved). Drawn by a mirror
   *  layer behind the transparent-text textarea; unset = plain textarea. */
  mentions?: string[];
  /** Enter (without Shift) sends when there is text. Set false to keep Enter
   *  for new lines and send from a button only. Default true. */
  submitOnEnter?: boolean;
  /** Overrides forwarded to the attach `<Icon>`.
   *  @example <MessageComposer :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<MessageComposerProps>(), {
  replyTo: undefined,
  files: undefined,
  showCounter: undefined,
  maxLength: undefined,
  disabled: false,
  modelValue: undefined,
  placeholder: undefined,
  actionLabel: undefined,
  submitLabel: undefined,
  actionIcon: () => iconPaperclip,
  submitOnEnter: true,
});

const t = useMessages(enCommon, enGeneralChatBubble, enGeneralMessageComposer, enGeneralShared);
const placeholderText = computed(() => props.placeholder ?? t('general.messageComposer.placeholder'));
const actionLabelText = computed(() => props.actionLabel ?? t('general.messageComposer.addAttachment'));
const submitLabelText = computed(() => props.submitLabel ?? t('general.shared.sendMessage'));

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
  (e: 'submit', value: string): void;
  (e: 'actionClick', event: MouseEvent): void;
  (e: 'cancelReply'): void;
  (e: 'removeFile', file: MessageComposerFile): void;
}>();

defineSlots<{
  /** The line between attach and send ("Replying in <b>#launch-crew</b>"). */
  status?: () => unknown;
}>();

// `aria-label` names the textarea (as React's rest props do); every other
// attr stays on the root.
defineOptions({ inheritAttrs: false });
const { ariaLabel, restAttrs } = useAriaLabel();

const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-ta2`);

const [currentText, setText] = useControllableState<string>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue ?? '',
  onChange: (next) => {
    emit('update:modelValue', next);
    emit('valueChange', next);
  },
  name: 'MessageComposer modelValue',
});
const instance = getCurrentInstance();
const hasValue = computed(() => currentText.value.length > 0);
const hasFiles = computed(() => (props.files?.length ?? 0) > 0);
/** Send needs text or a file. */
const canSend = computed(() => hasValue.value || hasFiles.value);
const counterShown = computed(
  () => props.maxLength != null && (props.showCounter ?? currentText.value.length >= props.maxLength * 0.9),
);
const hasCancelReply = computed(() => !!instance?.vnode.props?.onCancelReply);

const textareaRef: Ref<HTMLTextAreaElement | null> = ref(null);

/** The box is taller than the text line: a click on its padding
 *  should still focus the textarea, like Input. */
function onBoxPointerDown(e: PointerEvent) {
  const target = e.target as HTMLElement;
  if (props.disabled || target === textareaRef.value || target.closest('button, a')) return;
  e.preventDefault();
  textareaRef.value?.focus();
}

/** Auto-grow — measure scrollHeight, clamp to the field's CSS max-height. */
function autosize() {
  const el = textareaRef.value;
  if (!el) return;
  el.style.height = 'auto';
  const maxH = parseFloat(window.getComputedStyle(el).maxHeight);
  el.style.height = `${Number.isFinite(maxH) ? Math.min(el.scrollHeight, maxH) : el.scrollHeight}px`;
}

watch(currentText, () => {
  nextTick(autosize);
}, { immediate: true });

function onInput(event: Event) {
  const target = event.target as HTMLTextAreaElement;
  setText(target.value);
}

/* ── @mention tint (`mentions`): drawn by the shared TokenMirror ── */
const hasMentions = computed(() => (props.mentions?.length ?? 0) > 0);

function onKeydown(event: KeyboardEvent) {
  if (props.submitOnEnter && event.key === 'Enter' && !event.shiftKey && canSend.value && !props.disabled) {
    event.preventDefault();
    emit('submit', currentText.value);
  }
  // Backspace in an empty field takes the last file chip back.
  if (event.key === 'Backspace' && !hasValue.value && props.files && props.files.length > 0 && !props.disabled) {
    event.preventDefault();
    emit('removeFile', props.files[props.files.length - 1]!);
  }
}

function onSubmitClick() {
  if (!canSend.value || props.disabled) return;
  emit('submit', currentText.value);
}

function onActionClick(event: MouseEvent) {
  emit('actionClick', event);
}
</script>

<template>
  <div
    v-bind="restAttrs()"
    :class="clsx(styles.trayRoot, disabled && styles.trayDisabled)"
    :data-disabled="disabled || undefined"
    :data-state="disabled ? 'disabled' : hasValue ? 'typing' : 'default'"
  >
    <div :class="styles.trayBox" @pointerdown="onBoxPointerDown">
      <div v-if="replyTo" :class="styles.trayReply">
        <IconBase :icon="iconReplyArrow" :size="14" aria-hidden="true" />
        <span :class="styles.trayReplyText">
          {{ t('general.chatBubble.replyingTo') }} <b>{{ replyTo.name }}</b>: {{ replyTo.text }}
        </span>
        <IconButton
          v-if="hasCancelReply"
          :size="20"
          shape="round"
          :icon="iconClose"
          :aria-label="t('general.chatBubble.cancelReply')"
          :disabled="disabled"
          @click="emit('cancelReply')"
        />
      </div>
      <ul v-if="hasFiles" :class="styles.trayFiles" :aria-label="t('general.chatBubble.attached')">
        <li v-for="file in files" :key="file.id ?? file.name">
          <Tag variant="soft" shape="rounded" dismissible :disabled="disabled" @dismiss="emit('removeFile', file)">
            <template #leading><FileTypeIcon :type="file.name" :size="16" :radius="4" /></template>
            {{ file.name }}
          </Tag>
        </li>
      </ul>
      <TokenMirror
        :text="currentText"
        :tokens="mentions"
        :wrap-class="styles.mentionWrap"
        :mirror-class="clsx(styles.trayText, styles.mentionMirror)"
        :token-class="styles.mention"
      >
        <textarea
          :id="inputId"
          ref="textareaRef"
          :aria-label="ariaLabel ?? t('general.messageComposer.message')"
          :class="[styles.trayText, hasMentions && styles.mentionInput]"
          :placeholder="placeholderText"
          :value="currentText"
          :disabled="disabled"
          :maxlength="maxLength"
          :rows="1"
          @input="onInput"
          @keydown="onKeydown"
        />
      </TokenMirror>
    </div>
    <div :class="styles.trayBar">
      <IconButton :size="36" :aria-label="actionLabelText" :disabled="disabled" @click="onActionClick">
        <IconBase :icon="actionIcon" :size="16" aria-hidden="true" v-bind="iconProps ?? {}" />
      </IconButton>
      <span v-if="$slots.status" :class="styles.trayDivider" aria-hidden="true" />
      <span :class="styles.trayStatus"><slot name="status" /></span>
      <span v-if="counterShown" :class="[styles.trayCounter, maxLength != null && currentText.length >= maxLength && styles.trayCounterFull]">
        {{ currentText.length }} / {{ maxLength }}
      </span>
      <IconButton
        look="primary"
        shape="round"
        :size="36"
        :aria-label="submitLabelText"
        :disabled="disabled || !canSend"
        @click="onSubmitClick"
      >
        <IconBase :icon="iconArrowUp" :size="16" aria-hidden="true" />
      </IconButton>
    </div>
  </div>
</template>
