<script setup lang="ts">
import Text from '../../../Text/Text.vue';
import { computed, getCurrentInstance, ref, useId } from 'vue';
import { enGeneralAgent, enGeneralAiToolCall, enGeneralAiPanelState } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import Badge from '../../../Badge/Badge.vue';
import AiToolCall from '../../../AiToolCall/AiToolCall.vue';
import type { AiToolCallProps } from '../../../AiToolCall/AiToolCall.vue';
import ApprovalPanel from '../../../ApprovalPanel/ApprovalPanel.vue';
import type { PersonaId } from '../../../Avatar/personas';
import BranchRail from '../../../BranchRail/BranchRail.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import BlockBodyState from '../../state/BlockBodyState/BlockBodyState.vue';
import RetryPill from '../../state/RetryPill/RetryPill.vue';
import AiMessageActions from '../AiMessageActions/AiMessageActions.vue';
import type { AiMessageActionKey, AiMessageFeedback } from '../AiMessageActions/AiMessageActions.vue';
import { AiAnswerHead } from '../AiAnswerHead';
import { AiChatTurn } from '../AiChatTurn';
import { AiReveal } from '../AiReveal';
import { AiSourceStack } from '../AiSourceStack';
import TypingCaret from '../../../TypingCaret/TypingCaret.vue';
import styles from '@orvain/styles/components/blocks/ai/AiToolCalls/AiToolCalls.module.css';
import Fold from '../../../Fold/Fold.vue';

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
  /** Loading, nothing to show, or failed: the card's body becomes the shared state. */
  state?: 'loading' | 'empty' | 'error';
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
  state: undefined,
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
  /** The error state's Retry (not a call's Try again, which is `retry`). */
  (e: 'reload'): void;
}>();

defineSlots<{
  /** Under the actions, e.g. AiFeedback. */
  feedbackPanel?(): unknown;
}>();

const t = useMessages(enGeneralAiToolCall, enGeneralAgent, enGeneralAiPanelState);
const listId = useId();
const instance = getCurrentInstance();
const listens = (name: string) => !!instance?.vnode.props?.[name];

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
// The stack shows the apps already called: no grey slots for calls still queued.
const stackSources = computed(() => props.calls.filter((c) => c.status !== 'pending').map((c) => ({ key: c.key, app: c.app })));
const writing = computed(() => props.status === 'writing');
const foldOpen = computed(() => listOpen.value || working.value);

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
  <div v-if="state" :class="styles.root" :data-status="status" :data-state="state">
    <BlockBodyState :state="state"  :retryable="listens('onReload')" :empty-title="t('general.aiPanelState.toolCallsEmptyTitle')" :empty-text="t('general.aiPanelState.toolCallsEmptyText')" @retry="emit('reload')" />
  </div>
  <div v-else :class="styles.root" :data-status="status">
    <AiChatTurn
      :ask="ask.text"
      :ask-label="`${t('general.aiToolCall.you')}:`"
      :ask-avatar="{ variant: ask.avatar || ask.persona ? 'imageWithBg' : 'soft', persona: ask.persona, name: ask.name, src: ask.avatar }"
      :busy="status === 'working' || writing"
    >
      <template #head>
        <AiAnswerHead
          v-if="status === 'working'"
          :status="status"
          :label="label"
          :working="true"
        >
          <template #meta>
            <Text v-if="seconds != null" as="span" variant="caption" tone="muted" numeric>{{ seconds }}s</Text>
            <AiSourceStack v-if="stackSources.length > 0" :sources="stackSources" :open="listOpen" />
          </template>
        </AiAnswerHead>
        <AiAnswerHead v-else :status="status" :label="label" :working="false" :open="listOpen" :controls="listId" @toggle="setListOpen(!listOpen)">
          <template #meta>
            <Badge v-if="status === 'waiting'" size="2xs" intent="warning" appearance="soft" pill>{{ t('general.aiToolCall.asks') }}</Badge>
            <Badge v-if="status === 'failed'" size="2xs" intent="error" appearance="soft" pill>{{ t('general.agent.status.failed') }}</Badge>
            <AiSourceStack v-if="stackSources.length > 0" :sources="stackSources" :open="listOpen" />
          </template>
        </AiAnswerHead>
      </template>

      <Fold :id="listId" :open="foldOpen" fade>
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
                    <RetryPill v-if="listens('onRetry')" size="xs" @retry="emit('retry', c.key)" />
                    <FlatButton v-if="listens('onSkip')" variant="secondary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" @click="emit('skip', c.key)">
                      {{ c.failure?.skipLabel ?? t('general.aiToolCall.skip') }}
                    </FlatButton>
                  </template>
                </ApprovalPanel>
              </template>
            </AiToolCall>
          </ol>
        </BranchRail>
      </Fold>

      <p v-if="answer" :class="styles.answer" role="region" :aria-label="t('general.aiToolCall.answer')">
        <AiReveal :text="answer" :active="writing" />
        <TypingCaret v-if="writing" />
      </p>

      <template v-if="status === 'done'" #footer>
        <div :class="styles.foot">
          <AiMessageActions size="2xs" filled :actions="messageActions" :copy-text="answer ?? ''" :feedback="feedback" @action="emit('messageAction', $event)" @feedback-change="onFeedback" />
          <Text v-if="summary != null" as="span" variant="caption" tone="muted" numeric :class="styles.count">{{ summary }}</Text>
        </div>
        <slot name="feedbackPanel" />
      </template>
    </AiChatTurn>
  </div>
</template>
