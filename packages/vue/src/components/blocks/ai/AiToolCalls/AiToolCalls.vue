<script setup lang="ts">
import Text from '../../../Text/Text.vue';
import { computed, getCurrentInstance, ref } from 'vue';
import { iconChevronDown, iconRefresh } from '@orvain/icons';
import { enGeneralAiToolCall } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import SourceTile from '../../../../internal/SourceTile.vue';
import AiMark from '../../../AiMark/AiMark.vue';
import type { AiMarkState } from '../../../AiMark/AiMark.vue';
import AiToolCall from '../../../AiToolCall/AiToolCall.vue';
import type { AiToolCallProps } from '../../../AiToolCall/AiToolCall.vue';
import ApprovalPanel from '../../../ApprovalPanel/ApprovalPanel.vue';
import type { PersonaId } from '../../../Avatar/personas';
import BranchRail from '../../../BranchRail/BranchRail.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import AiMessageActions from '../AiMessageActions/AiMessageActions.vue';
import type { AiMessageActionKey, AiMessageFeedback } from '../AiMessageActions/AiMessageActions.vue';
import AiThinking from '../AiThinking/AiThinking.vue';
import TypingCaret from '../../../TypingCaret/TypingCaret.vue';
import styles from '@orvain/styles/components/blocks/ai/AiToolCalls/AiToolCalls.module.css';
import Fold from '../../../Fold/Fold.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';
import ChatMessage from '../../../ChatMessage/ChatMessage.vue';

/** `working`: calls run (the header works). `waiting`: a call asks you.
 *  `failed`: a call stopped. `writing`: the answer streams. `done`. */
export type AiToolCallsStatus = 'working' | 'waiting' | 'failed' | 'writing' | 'done';

/** One call in the list: an AiToolCall's data, with what it asks or how it failed. */
export interface AiToolCallsCall extends Omit<AiToolCallProps, 'open' | 'defaultOpen' | 'railNode' | 'view'> {
  key: string;
  /** While it asks (`status: 'waiting'`): what it will do, in one sentence. */
  approval?: { text: string; allowLabel?: string };
  /** Once failed: what did and did not happen, said first. */
  failure?: { text: string; skipLabel?: string };
}

/** What you asked, as a bubble on the right. */
export interface AiToolCallsAsk {
  text: string;
  name?: string;
  avatar?: string;
  persona?: PersonaId;
}

export interface AiToolCallsProps {
  ask: AiToolCallsAsk;
  status: AiToolCallsStatus;
  /** The header's words while it works ("Preparing the refund"). Once writing or done it reads "Used 4 tools". */
  phase?: string;
  /** Seconds at work, after the phase. */
  seconds?: number;
  calls: AiToolCallsCall[];
  /** The call whose well is open (`v-model:openCall`). Default the one at work. */
  openCall?: string | null;
  defaultOpenCall?: string | null;
  /** The list of calls under the header (`v-model:callsOpen`). Default open. */
  callsOpen?: boolean;
  defaultCallsOpen?: boolean;
  /** The answer. While `writing`, pass what is written so far; new words fade in. */
  answer?: string;
  /** Under the answer, quieter ("4 tools · 2.9s"). */
  summary?: string;
  messageActions?: AiMessageActionKey[];
  feedback?: AiMessageFeedback | null;
}

const props = withDefaults(defineProps<AiToolCallsProps>(), {
  phase: undefined,
  seconds: undefined,
  openCall: undefined,
  defaultOpenCall: undefined,
  callsOpen: undefined,
  defaultCallsOpen: true,
  answer: undefined,
  summary: undefined,
  messageActions: () => ['copy', 'retry', 'good', 'bad'],
  feedback: undefined,
});

const emit = defineEmits<{
  (e: 'update:openCall', key: string | null): void;
  (e: 'openCallChange', key: string | null): void;
  (e: 'update:callsOpen', open: boolean): void;
  (e: 'callsOpenChange', open: boolean): void;
  (e: 'messageAction', key: AiMessageActionKey): void;
  (e: 'update:feedback', feedback: AiMessageFeedback | null): void;
  (e: 'feedbackChange', feedback: AiMessageFeedback | null): void;
  /** Allow ↵ on the call that asks (shown only with this listener). */
  (e: 'allow', key: string): void;
  /** Decline Esc on the call that asks (shown only with this listener). */
  (e: 'decline', key: string): void;
  /** Try again on a failed call (shown only with this listener). */
  (e: 'retry', key: string): void;
  /** Skip on a failed call (shown only with this listener). */
  (e: 'skip', key: string): void;
}>();

defineSlots<{
  /** Under the actions, e.g. AiFeedback. */
  feedbackPanel?(): unknown;
}>();

const t = useMessages(enGeneralAiToolCall);
const instance = getCurrentInstance();
const listens = (name: string) => !!instance?.vnode.props?.[name];

const STAR: Record<AiToolCallsStatus, AiMarkState> = { working: 'thinking', waiting: 'waiting', failed: 'idle', writing: 'responding', done: 'done' };

const atWork = computed(() => props.calls.find((c) => c.status === 'running' || c.status === 'waiting' || c.status === 'failed')?.key ?? null);
const picked = ref<string | null | undefined>(props.defaultOpenCall);
const open = computed(() => (props.openCall !== undefined ? props.openCall : picked.value !== undefined ? picked.value : atWork.value));
function setOpen(key: string | null) {
  if (props.openCall === undefined) picked.value = key;
  emit('update:openCall', key);
  emit('openCallChange', key);
}
const [listOpen, setListOpen] = useControllableState<boolean>({
  value: () => props.callsOpen,
  defaultValue: props.defaultCallsOpen,
  onChange: (v) => {
    emit('update:callsOpen', v);
    emit('callsOpenChange', v);
  },
  name: 'AiToolCalls callsOpen',
});

const working = computed(() => props.status === 'working' || props.status === 'waiting' || props.status === 'failed');
const done = computed(() => props.calls.filter((c) => c.status === 'done').length);
const reached = computed(() => [...props.calls].reverse().find((c) => c.status != null && c.status !== 'pending')?.key ?? null);
const label = computed(() => (props.status !== 'done' && props.status !== 'writing' ? props.phase : undefined) ?? t(done.value === 1 ? 'general.aiToolCall.usedOne' : 'general.aiToolCall.usedOther', { count: done.value }));
const words = computed(() => (props.answer ?? '').split(' ').filter(Boolean));
const writing = computed(() => props.status === 'writing');
const foldOpen = computed(() => listOpen.value || working.value);
const tone = computed(() => (props.status === 'waiting' ? 'needs' : props.status === 'failed' ? 'bad' : undefined));

const callProps = (c: AiToolCallsCall) => {
  const { key: _k, approval: _a, failure: _f, ...rest } = c;
  return rest;
};
const ended = (c: AiToolCallsCall) => c.status === 'done' || c.status === 'failed';
const askOn = (c: AiToolCallsCall) => c.status === 'waiting' && !!c.approval;
const failOn = (c: AiToolCallsCall) => c.status === 'failed' && !!c.failure;
const approvalOn = (c: AiToolCallsCall) => ({
  ...(listens('onAllow') ? { allow: () => emit('allow', c.key) } : {}),
  ...(listens('onDecline') ? { decline: () => emit('decline', c.key) } : {}),
});
const onFeedback = (f: AiMessageFeedback | null) => {
  emit('update:feedback', f);
  emit('feedbackChange', f);
};
</script>

<template>
  <div :class="styles.root" :data-status="status">
    <ChatMessage own appearance="ask" :class="styles.ask" :avatar-size="32" :avatar="{ variant: ask.avatar || ask.persona ? 'imageWithBg' : 'text', persona: ask.persona, name: ask.name, src: ask.avatar }"><VisuallyHidden>{{ t('general.aiToolCall.you') }}: </VisuallyHidden>{{ ask.text }}</ChatMessage>

    <div :class="styles.message">
      <div :class="styles.head" :data-tone="tone">
        <AiMark appearance="star" size="sm" :state="STAR[status]" />
        <AiThinking v-if="status === 'working'" :class="styles.thinking" appearance="inline" status="working" :label="label" :seconds="seconds" :steps="[]">
          <template #after>
            <span :class="styles.stack" aria-hidden="true">
              <span v-for="(c, i) in calls" :key="c.key" :class="styles.slot" :data-on="c.status === 'done' || undefined" :style="{ '--i': i }">
                <SourceTile :app="c.app" size="xs" />
              </span>
            </span>
          </template>
        </AiThinking>
        <FlatButton v-else :class="styles.toggle" variant="tertiary" intent="neutral" size="xs" :left-icon="false" :aria-expanded="listOpen" @click="setListOpen(!listOpen)">
          <template #swapRightIcon>
            <span :class="styles.chevron"><IconBase :icon="iconChevronDown" :size="14" aria-hidden="true" /></span>
          </template>
          <span :class="styles.summary">{{ label }}</span>
          <span :class="styles.stack" aria-hidden="true">
            <span v-for="(c, i) in calls" :key="c.key" :class="styles.slot" :data-on="c.status === 'done' || undefined" :style="{ '--i': i }">
              <SourceTile :app="c.app" size="xs" />
            </span>
          </span>
        </FlatButton>
      </div>

      <Fold :open="foldOpen" fade>
        <BranchRail layout="rail" :reached="reached" :radius="8">
          <ol :class="styles.list" :aria-label="t('general.aiToolCall.calls')">
            <AiToolCall
              v-for="c in calls"
              :key="c.key"
              v-bind="callProps(c)"
              :rail-node="c.key"
              :open="open === c.key"
              @open-change="(o: boolean) => ended(c) && setOpen(o ? c.key : null)"
            >
              <template v-if="askOn(c)" #panel>
                <ApprovalPanel :allow-label="c.approval?.allowLabel" v-on="approvalOn(c)">{{ c.approval?.text }}</ApprovalPanel>
              </template>
              <template v-else-if="failOn(c)" #panel>
                <ApprovalPanel tone="failed">
                  {{ c.failure?.text }}
                  <template v-if="listens('onRetry') || listens('onSkip')" #actions>
                    <FlatButton v-if="listens('onRetry')" variant="primary" intent="neutral" size="xs" :right-icon="false" @click="emit('retry', c.key)">
                      <template #swapLeftIcon><IconBase :icon="iconRefresh" :size="14" aria-hidden="true" /></template>
                      {{ t('general.aiToolCall.tryAgain') }}
                    </FlatButton>
                    <FlatButton v-if="listens('onSkip')" variant="secondary" intent="neutral" size="xs" :left-icon="false" :right-icon="false" @click="emit('skip', c.key)">
                      {{ c.failure?.skipLabel ?? t('general.aiToolCall.skip') }}
                    </FlatButton>
                  </template>
                </ApprovalPanel>
              </template>
            </AiToolCall>
          </ol>
        </BranchRail>
      </Fold>

      <div v-if="words.length > 0" :class="styles.answer" role="region" :aria-label="t('general.aiToolCall.answer')">
        <p>
          <span v-for="(w, i) in words" :key="i" :class="writing ? styles.word : undefined">{{ i > 0 ? ' ' : '' }}{{ w }}</span>
          <TypingCaret v-if="writing" />
        </p>
      </div>

      <template v-if="status === 'done'">
        <div :class="styles.foot">
          <AiMessageActions size="2xs" filled :actions="messageActions" :copy-text="answer ?? ''" :feedback="feedback" @action="emit('messageAction', $event)" @feedback-change="onFeedback" />
          <Text v-if="summary != null" as="span" :size="12" weight="inherit" leading="inherit" tone="inherit" family="inherit" numeric :class="styles.count">{{ summary }}</Text>
        </div>
        <div v-if="$slots.feedbackPanel" :class="styles.feedback"><slot name="feedbackPanel" /></div>
      </template>
    </div>
  </div>
</template>
