<script setup lang="ts">
import Text from '../../../Text/Text.vue';
import { computed, getCurrentInstance, useId } from 'vue';
import {
  iconCheck,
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
import { enGeneralAiFeedback, type OrvainMessageKey } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import AiShimmerText from '../../../AiShimmerText/AiShimmerText.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import TextArea from '../../../TextArea/TextArea.vue';
import type { AiMessageFeedback } from '../AiMessageActions/AiMessageActions.vue';
import StatusIcon from '../../../StatusIcon/StatusIcon.vue';
import styles from '@orvain/styles/components/blocks/ai/AiFeedback/AiFeedback.module.css';
import Fold from '../../../Fold/Fold.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** `open`: the question and its reasons. `sending`: Send shimmers in place.
 *  `sent`: the well folds to its receipt. */
export type AiFeedbackStatus = 'open' | 'sending' | 'sent';

/** A reason pill. */
export interface AiFeedbackReason {
  key: string;
  label: string;
  /** A quiet icon (name or definition) in the pill's 14px slot; a check takes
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
  /** The passage marked as wrong in the answer: a rose quote beside Send. */
  quote?: string | null;
  /** Without a quote, a hint to select the wrong part of the answer. */
  markable?: boolean;
  /** Under the note. Default `general.aiFeedback.privacy`. */
  privacy?: string;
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
  /** `sent`: Undo. Shown only with this listener. */
  (e: 'undo'): void;
}>();

defineSlots<{
  /** `sent`: one next step after Undo, e.g. an "Answer again" FlatButton. */
  action?(): unknown;
}>();

const t = useMessages(enGeneralAiFeedback);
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
    <div :class="styles.receipt" role="status">
      <StatusIcon :class="styles.ok" status="done" appearance="badge" aria-hidden="true" />
      <span :class="styles.receiptText">
        <b>{{ receipt ?? t('general.aiFeedback.sent') }}</b>
        <span v-if="(receiptMeta ?? picked?.label) != null" :class="styles.receiptMeta">{{ receiptMeta ?? picked?.label }}</span>
      </span>
      <FlatButton v-if="listens('onUndo')" :class="styles.text" variant="tertiary" intent="neutral" size="xs" :left-icon="false" :right-icon="false" @click="emit('undo')">
        {{ t('general.aiFeedback.undo') }}
      </FlatButton>
      <slot name="action" />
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
        <span :id="`${uid}-q`" :class="styles.question">{{ question ?? t(good ? 'general.aiFeedback.questionGood' : 'general.aiFeedback.questionBad') }}</span>
        <IconButton
          v-if="listens('onClose')"
          :class="styles.close"
          look="tertiary"
          intent="neutral"
          size="2xs"
          :aria-label="t('general.aiFeedback.close')"
          @click="emit('close')"
        >
          <IconBase :icon="iconClose" :size="14" aria-hidden="true" />
        </IconButton>
      </div>
      <div :class="styles.reasons" role="group" :aria-label="t('general.aiFeedback.reasons')">
        <FlatButton
          v-for="r in reasons"
          :key="r.key"
          :class="styles.reason"
          variant="secondary"
          intent="neutral"
          size="xs"
          :left-icon="false"
          :right-icon="false"
          :aria-pressed="value === r.key"
          :disabled="sending"
          @click="pick(r.key)"
        >
          <template #swapLeftIcon>
            <span :class="styles.slot" aria-hidden="true">
              <IconBase v-if="r.icon != null" :class="styles.icon" :icon="r.icon" :size="14" />
              <IconBase :class="styles.check" :icon="iconCheck" :size="14" />
            </span>
          </template>
          {{ r.label }}
        </FlatButton>
      </div>
      <Fold v-if="!good" :open="!!picked" fade :class="styles.fold">
        <TextArea
          :class="styles.note"
          variant="v4"
          compact
          hide-resize-handle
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
              <Text v-if="quote" as="span" :size="12" weight="inherit" leading="inherit" tone="inherit" family="inherit" :class="styles.quote">
                <IconBase :class="styles.flag" :icon="iconFlag" :size="13" aria-hidden="true" />
                <VisuallyHidden>{{ t('general.aiFeedback.marked') }}: </VisuallyHidden>
                <span :class="styles.quoteText">“{{ quote }}”</span>
                  <IconButton
                  v-if="listens('onQuoteRemove')"
                  :class="styles.unmark"
                    look="tertiary"
                  intent="neutral"
                  size="2xs"
                  :aria-label="t('general.aiFeedback.removeMark')"
                  @click="emit('quoteRemove')"
                >
                    <IconBase :icon="iconClose" :size="12" aria-hidden="true" />
                  </IconButton>
              </Text>
              <Text v-else-if="markable" as="span" :size="12" weight="inherit" leading="inherit" tone="inherit" family="inherit" :class="styles.hint">
                <IconBase :icon="iconFlag" :size="13" aria-hidden="true" />
                <span>{{ t('general.aiFeedback.markHint') }}</span>
              </Text>
              <span v-else :class="styles.spacer" />
              <FlatButton
                :class="styles.send"
                variant="primary"
                intent="neutral"
                size="xs"
                :left-icon="false"
                :right-icon="false"
                :aria-busy="sending || undefined"
                :disabled="!picked"
                @click="send"
              >
                <AiShimmerText v-if="sending" :class="styles.shimmer">{{ t('general.aiFeedback.sending') }}</AiShimmerText>
                <template v-else>{{ t('general.aiFeedback.send') }}</template>
              </FlatButton>
            </div>
          </template>
        </TextArea>
        <Text :size="12" weight="inherit" :leading="16" tone="inherit" family="inherit" :class="styles.privacy">{{ privacy ?? t('general.aiFeedback.privacy') }}</Text>
      </Fold>
    </div>
  </div>
</template>
