<script setup lang="ts">
import Text from '../../../Text/Text.vue';
import { computed, getCurrentInstance, useId } from 'vue';
import {
  iconClock,
  iconClose,
  iconCloseCircle,
  iconFlag,
  iconLink,
  iconListBullet,
  iconMoreHorizontal,
  iconTarget,
  iconText,
  type IconSource,
} from '@orvain/icons';
import { enGeneralAiFeedback, type OrvainMessageKey, enGeneralAiState } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import Tag from '../../../Tag/Tag.vue';
import AiReceipt from '../AiReceipt/AiReceipt.vue';
import TextArea from '../../../TextArea/TextArea.vue';
import type { AiMessageFeedback } from '../AiMessageActions/AiMessageActions.vue';
import styles from '@orvain/styles/components/blocks/ai/AiFeedback/AiFeedback.module.css';
import Fold from '../../../Fold/Fold.vue';
import BlockBodyState from '../../state/BlockBodyState/BlockBodyState.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** `open`: the question and its reasons. `sending`: Send shows its spinner in place.
 *  `sent`: the well folds to its receipt. */
export type AiFeedbackStatus = 'open' | 'sending' | 'sent';

/** A reason pill. */
export interface AiFeedbackReason {
  key: string;
  label: string;
  /** A quiet icon (name or definition) at the start of the tag; a check takes
   *  its place once picked. */
  icon?: IconSource;
  /** The note's placeholder once this reason is picked ("What has changed since?"). */
  prompt?: string;
}

/** What Send hands over. */
export interface AiFeedbackValue {
  rating: AiMessageFeedback;
  reason: string;
  note: string;
  /** The passage marked as wrong. */
  quote?: string;
}

export interface AiFeedbackProps {
  /** The thumb that was pressed: Good asks what worked (one press sends);
   *  Bad asks what went wrong and takes a note. */
  rating: AiMessageFeedback;
  /** Default `open`. */
  status?: AiFeedbackStatus;
  /** The pills. Default three for Good, six for Bad. */
  reasons?: AiFeedbackReason[];
  /** The question. Default `general.aiFeedback.questionGood` / `questionBad`. */
  question?: string;
  /** The picked reason (`v-model`). */
  modelValue?: string | null;
  defaultValue?: string | null;
  /** The note (`v-model:note`). */
  note?: string;
  defaultNote?: string;
  /** The passage marked as wrong in the answer: a dismissible tag beside Send. */
  quote?: string | null;
  /** Without a quote, a hint to select the wrong part of the answer. */
  markable?: boolean;
  /** Under the note. Default `general.aiFeedback.privacy`. */
  privacy?: string;
  /** Send failed: an error line under the note (an AiReceipt, tone `error`); Send stays pressable to try again. */
  error?: string;
  /** Replaces the reasons with a loading skeleton, the empty picture or the error with a Retry pill (`@retry`). The question and Close stay. */
  state?: 'loading' | 'empty' | 'error';
  /** `sent`: the receipt's words. Default `general.aiFeedback.sent`. */
  receipt?: string;
  /** `sent`: after the receipt, quieter. Default the picked reason. */
  receiptMeta?: string;
}

const props = withDefaults(defineProps<AiFeedbackProps>(), {
  status: 'open',
  reasons: undefined,
  question: undefined,
  modelValue: undefined,
  defaultValue: null,
  note: undefined,
  defaultNote: '',
  quote: undefined,
  privacy: undefined,
  error: undefined,
  state: undefined,
  receipt: undefined,
  receiptMeta: undefined,
});

const emit = defineEmits<{
  (e: 'update:modelValue', reason: string | null): void;
  (e: 'valueChange', reason: string | null): void;
  (e: 'update:note', note: string): void;
  (e: 'noteChange', note: string): void;
  /** The quote's ×. Shown only with this listener. */
  (e: 'quoteRemove'): void;
  /** Send (Bad) or a pill pressed (Good). */
  (e: 'submit', value: AiFeedbackValue): void;
  /** The ×. Shown only with this listener. */
  (e: 'close'): void;
  /** The Retry pill of the `error` state. */
  (e: 'retry'): void;
  /** `sent`: Undo. Shown only with this listener. */
  (e: 'undo'): void;
}>();

defineSlots<{
  /** `sent`: one next step after Undo, e.g. an "Answer again" FlatButton. */
  action?(): unknown;
}>();

const t = useMessages(enGeneralAiFeedback, enGeneralAiState);
const instance = getCurrentInstance();
const listens = (name: string) => !!instance?.vnode.props?.[name];
const uid = useId();

const [value, setValue] = useControllableState<string | null>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue,
  onChange: (v) => {
    emit('update:modelValue', v);
    emit('valueChange', v);
  },
  name: 'AiFeedback value',
});
const [note, setNote] = useControllableState<string>({
  value: () => props.note,
  defaultValue: props.defaultNote,
  onChange: (v) => {
    emit('update:note', v);
    emit('noteChange', v);
  },
  name: 'AiFeedback note',
});

const GOOD: [string, IconSource][] = [
  ['steps', iconListBullet],
  ['sources', iconLink],
  ['time', iconClock],
];
const BAD: [string, IconSource][] = [
  ['inaccurate', iconCloseCircle],
  ['outdated', iconClock],
  ['source', iconLink],
  ['offTopic', iconTarget],
  ['long', iconText],
  ['other', iconMoreHorizontal],
];

const good = computed(() => props.rating === 'good');
const reasons = computed<AiFeedbackReason[]>(
  () =>
    props.reasons ??
    (good.value ? GOOD : BAD).map(([key, icon]) => ({
      key,
      icon,
      label: t(`general.aiFeedback.${props.rating}.${key}` as OrvainMessageKey),
      ...(good.value ? {} : { prompt: t(`general.aiFeedback.prompt.${key}` as OrvainMessageKey) }),
    })),
);
const picked = computed(() => reasons.value.find((r) => r.key === value.value));
const sending = computed(() => props.status === 'sending');
const placeholder = computed(() =>
  picked.value?.prompt ? `${picked.value.prompt} ${t('general.aiFeedback.optional')}` : t('general.aiFeedback.note'),
);

function send() {
  if (!picked.value || sending.value) return;
  emit('submit', { rating: props.rating, reason: picked.value.key, note: note.value, ...(props.quote ? { quote: props.quote } : {}) });
}
function pick(key: string) {
  if (sending.value) return;
  const next = value.value === key && !good.value ? null : key;
  setValue(next);
  if (good.value && next) emit('submit', { rating: props.rating, reason: next, note: '' });
}
function onNoteKey(e: KeyboardEvent) {
  if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    send();
  }
}
</script>

<template>
  <div v-if="status === 'sent'" :class="styles.root" data-status="sent" :data-rating="rating">
    <div :class="styles.receipt">
      <AiReceipt
        :detail="receiptMeta ?? picked?.label"
        :undo-label="t('general.aiFeedback.undo')"
        v-bind="listens('onUndo') ? { onUndo: () => emit('undo') } : {}"
      >
        {{ receipt ?? t('general.aiFeedback.sent') }}
        <template v-if="$slots.action" #action><slot name="action" /></template>
      </AiReceipt>
    </div>
  </div>
  <div
    v-else
    role="group"
    :aria-labelledby="`${uid}-q`"
    :class="styles.root"
    :data-status="status"
    :data-rating="rating"
    :data-picked="picked ? '' : undefined"
  >
    <div :class="styles.well">
      <div :class="styles.head">
        <Text :id="`${uid}-q`" as="span" variant="body" :size="14" weight="medium">{{ question ?? t(good ? 'general.aiFeedback.questionGood' : 'general.aiFeedback.questionBad') }}</Text>
        <IconButton
          v-if="listens('onClose')"
          look="tertiary"
          intent="neutral"
          size="2xs"
          shape="round"
          :icon="iconClose"
          :aria-label="t('general.aiFeedback.close')"
          @click="emit('close')"
        />
      </div>
      <BlockBodyState v-if="state" :state="state"  :empty-title="t('general.aiState.feedbackTitle')" :empty-text="t('general.aiState.feedbackText')" @retry="emit('retry')" />
      <div v-if="!state" :class="styles.reasons" role="group" :aria-label="t('general.aiFeedback.reasons')">
        <Tag
          v-for="r in reasons"
          :key="r.key"
          size="md"
          :selected="value === r.key"
          selected-tone="neutral"
          show-check
          :disabled="sending"
          @selected-change="pick(r.key)"
        >
          <template v-if="r.icon != null" #leading><IconBase :icon="r.icon" size="sm" aria-hidden="true" /></template>
          {{ r.label }}
        </Tag>
      </div>
      <Fold v-if="!good && !state" :open="!!picked" fade :class="styles.fold">
        <TextArea
          :class="styles.note"
          variant="v4"
          compact
          :rows="1"
          :aria-label="t('general.aiFeedback.note')"
          :placeholder="placeholder"
          :model-value="note"
          :state="sending ? 'readonly' : 'default'"
          @update:model-value="setNote"
          @keydown="onNoteKey"
        >
          <template #toolbar>
            <div :class="styles.noteFoot">
              <span v-if="quote" :class="styles.quote">
                <Tag
                  size="sm"
                  :class="styles.quoteTag"
                  :dismissible="listens('onQuoteRemove')"
                  :dismiss-aria-label="t('general.aiFeedback.removeMark')"
                  @dismiss="emit('quoteRemove')"
                >
                  <template #leading><IconBase :icon="iconFlag" size="sm" aria-hidden="true" /></template>
                  <VisuallyHidden>{{ t('general.aiFeedback.marked') }}: </VisuallyHidden>
                  <span :class="styles.quoteText">“{{ quote }}”</span>
                </Tag>
              </span>
              <Text v-else-if="markable" as="span" variant="caption" :size="12" :class="styles.hint">
                <IconBase :icon="iconFlag" size="sm" aria-hidden="true" />
                <span>{{ t('general.aiFeedback.markHint') }}</span>
              </Text>
              <span v-else :class="styles.spacer" />
              <FlatButton
                :class="styles.send"
                variant="primary"
                intent="neutral"
                size="xs"
                pill
                :left-icon="false"
                :right-icon="false"
                :loading="sending"
                :aria-label="sending ? t('general.aiFeedback.sending') : undefined"
                :disabled="!picked"
                @click="send"
              >
                {{ t('general.aiFeedback.send') }}
              </FlatButton>
            </div>
          </template>
        </TextArea>
        <Text as="p" variant="caption" :size="12" :class="styles.privacy">{{ privacy ?? t('general.aiFeedback.privacy') }}</Text>
      </Fold>
      <AiReceipt v-if="error" tone="error" :class="styles.error">{{ error }}</AiReceipt>
    </div>
  </div>
</template>
