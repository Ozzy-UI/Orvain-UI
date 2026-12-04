<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useSlots, watch } from 'vue';
import { clsx } from 'clsx';
import {
  iconCheckStraight,
  iconCopy,
  iconMoreHorizontal,
  iconRefresh,
  iconShare,
  iconThumbsDown,
  iconThumbsUp,
  type IconDefinition,
} from '@orvain/icons';
import { enCommon, enGeneralAiMessageActions, type OrvainMessageKey } from '@orvain/utils';
import IconButton from '../../../IconButton/IconButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import TooltipTrigger from '../../../Tooltip/TooltipTrigger.vue';
import DropdownMenuButton from '../../overlay/DropdownMenuButton/DropdownMenuButton.vue';
import type { DropdownMenuOption } from '../../overlay/DropdownMenuButton/DropdownMenuButton.vue';
import { useControllableState } from '../../../../internal/useControllableState';
import { useAriaLabel } from '../../../../internal/useAriaLabel';
import { useToolbarRoving } from '../../../../internal/useToolbarRoving';
import { useMessages } from '../../../../internal/useMessages';
import { useCopyDone } from '../../../../internal/useCopyDone';
import styles from '@orvain/styles/components/blocks/ai/AiMessageActions/AiMessageActions.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** The built-in answer actions. */
export type AiMessageActionKey = 'copy' | 'retry' | 'good' | 'bad' | 'share';
/** The rating the person gave the answer. */
export type AiMessageFeedback = 'good' | 'bad';
/** Button scale: `2xs` 24px or `xs` 32px. */
export type AiMessageActionsSize = '2xs' | 'xs';

/**
 * AiMessageActions — the row under an answer: Copy, Try again, Good, Bad,
 * Share and an optional More menu. A `role="toolbar"` with one tab stop and
 * arrow keys; Good and Bad are toggle buttons (`aria-pressed`); Copy writes
 * `copyText` to the clipboard and says "Copied" through a polite status.
 */
export interface AiMessageActionsProps {
  /** Which actions to show, in order. Default all five. */
  actions?: AiMessageActionKey[];
  /** Text that Copy puts on the clipboard; Copy then shows "Copied". */
  copyText?: string;
  /** Controlled rating (`v-model:feedback`; `good` / `bad` are toggle buttons). */
  feedback?: AiMessageFeedback | null;
  /** Uncontrolled initial rating. Default none. */
  defaultFeedback?: AiMessageFeedback | null;
  /** Items of a trailing "More" menu. */
  more?: DropdownMenuOption[];
  /** Names (and tooltips) of the actions. Default `common.copy` and `general.aiMessageActions.<key>`. */
  labels?: Partial<Record<AiMessageActionKey, string>>;
  /** Name of the "More" button. Default `general.aiMessageActions.more` ("More"). */
  moreLabel?: string;
  /** Announced after Copy. Default `common.copied` ("Copied"). */
  copiedLabel?: string;
  /** Default `xs`. */
  size?: AiMessageActionsSize;
  /** Once rated, the pressed thumb fills in place and the other one steps back
   *  to a faint tone, so the row reads as answered (answer feedback). */
  filled?: boolean;
}

const props = withDefaults(defineProps<AiMessageActionsProps>(), {
  actions: () => ['copy', 'retry', 'good', 'bad', 'share'],
  feedback: undefined,
  defaultFeedback: null,
  moreLabel: undefined,
  copiedLabel: undefined,
  size: 'xs',
});

defineSlots<{
  /** A text action before the icons, e.g. an "Insert" `FlatButton`
   *  (`variant="tertiary"`, the same `size`). A hairline divider separates it
   *  from the icons; its buttons join the toolbar's arrow-key order. */
  start?(): unknown;
}>();
const slots = useSlots();

const emit = defineEmits<{
  /** An action was pressed (after the built-in copy and rating). */
  (e: 'action', key: AiMessageActionKey): void;
  (e: 'update:feedback', feedback: AiMessageFeedback | null): void;
  (e: 'feedbackChange', feedback: AiMessageFeedback | null): void;
}>();

const t = useMessages(enCommon, enGeneralAiMessageActions);
const { ariaLabel } = useAriaLabel(() => t('general.aiMessageActions.label'));
const moreText = computed(() => props.moreLabel ?? t('general.aiMessageActions.more'));
const copiedText = computed(() => props.copiedLabel ?? t('common.copied'));

const [feedbackValue, setFeedback] = useControllableState<AiMessageFeedback | null>({
  value: () => props.feedback,
  defaultValue: props.defaultFeedback,
  onChange: (value) => {
    emit('update:feedback', value);
    emit('feedbackChange', value);
  },
  name: 'AiMessageActions feedback',
});

const DEFAULT_LABELS = {
  copy: 'common.copy',
  retry: 'general.aiMessageActions.retry',
  good: 'general.aiMessageActions.good',
  bad: 'general.aiMessageActions.bad',
  share: 'general.aiMessageActions.share',
} as const satisfies Record<AiMessageActionKey, OrvainMessageKey>;
const ICONS: Record<AiMessageActionKey, IconDefinition> = {
  copy: iconCopy,
  retry: iconRefresh,
  good: iconThumbsUp,
  bad: iconThumbsDown,
  share: iconShare,
};
// The tooltip says "Copied" while the tick shows, so the toolbar reads the copy state.
const { done: copied, copy } = useCopyDone();

const rootRef = ref<HTMLDivElement | null>(null);
const { reset, onKeyDown } = useToolbarRoving(() => rootRef.value);
onMounted(reset);
watch(
  () => `${props.actions.join()}|${props.more?.length ?? 0}|${!!slots.start}`,
  () => void nextTick(reset),
);

const nameOf = (key: AiMessageActionKey) => props.labels?.[key] ?? t(DEFAULT_LABELS[key]);
const glyph = computed(() => (props.size === '2xs' ? 16 : 20));

function press(key: AiMessageActionKey) {
  if (key === 'copy' && props.copyText != null) {
    copy(props.copyText);
  }
  if (key === 'good' || key === 'bad') setFeedback(feedbackValue.value === key ? null : key);
  emit('action', key);
}
</script>

<template>
  <div
    ref="rootRef"
    role="toolbar"
    :aria-label="ariaLabel"
    aria-orientation="horizontal"
    :class="clsx(styles.root)"
    :data-size="size"
    :data-filled="filled || undefined"
    :data-rated="(filled && feedbackValue) || undefined"
    @keydown="onKeyDown"
  >
    <template v-if="$slots.start">
      <span :class="styles.start"><slot name="start" /></span>
      <span :class="styles.divider" aria-hidden="true" />
    </template>
    <TooltipTrigger
      v-for="key in actions"
      :key="key"
      :content="key === 'copy' && copied ? copiedText : nameOf(key)"
    >
      <IconButton
        :class="styles.action"
        look="tertiary"
        intent="neutral"
        :size="size"
        shape="round"
        :aria-label="nameOf(key)"
        :aria-pressed="key === 'good' || key === 'bad' ? String(feedbackValue === key) : undefined"
        :data-action="key"
        @click="press(key)"
      >
          <IconBase :icon="key === 'copy' && copied ? iconCheckStraight : ICONS[key]" :size="glyph" aria-hidden="true" />
      </IconButton>
    </TooltipTrigger>
    <DropdownMenuButton v-if="more?.length" :items="more">
      <template #trigger>
        <IconButton
          :class="styles.action"
          look="tertiary"
          intent="neutral"
          :size="size"
          shape="round"
          :aria-label="moreText"
        >
            <IconBase :icon="iconMoreHorizontal" :size="glyph" aria-hidden="true" />
        </IconButton>
      </template>
    </DropdownMenuButton>
    <VisuallyHidden as="span" live>{{ copied ? copiedText : '' }}</VisuallyHidden>
  </div>
</template>
