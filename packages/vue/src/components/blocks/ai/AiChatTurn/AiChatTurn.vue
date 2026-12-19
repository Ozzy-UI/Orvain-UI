<script lang="ts">
import type { AvatarProps } from '../../../Avatar';

export interface AiChatTurnProps {
  /** Your question: the text of the ask bubble (or the `ask` slot). Leave both out for an answer with no question (a greeting). */
  ask?: string;
  /** Your avatar on the ask bubble. */
  askAvatar?: Partial<AvatarProps>;
  /** Read out before the question, for screen readers ("You asked: "). */
  askLabel?: string;
  /** The answer is still coming: sets `aria-busy`. */
  busy?: boolean;
}
</script>

<script setup lang="ts">
import { computed, useSlots } from 'vue';
import ChatMessage from '../../../ChatMessage/ChatMessage.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';
import styles from '@orvain/styles/components/blocks/ai/AiChatTurn/AiChatTurn.module.css';

/**
 * AiChatTurn — one turn of an assistant chat. Your question as the ask bubble
 * on the right (a DS ChatMessage), then the answer column: the `head` slot
 * (AiAnswerHead), the body (default slot) and the `footer` slot (AiMessageActions).
 * The shell that the run, tool-call, web-search and usage blocks and the three
 * assistant blocks copy.
 */
const props = withDefaults(defineProps<AiChatTurnProps>(), { ask: undefined, askAvatar: undefined, askLabel: undefined, busy: false });
defineSlots<{
  /** The question's text, instead of `ask`. */
  ask?: () => unknown;
  /** Above the ask bubble on its right edge: a voice note, a reference file. */
  askStart?: () => unknown;
  /** The answer's head, usually an AiAnswerHead. */
  head?: () => unknown;
  /** The answer's body (AiAnswerText, an AiReveal, sources...). */
  default?: () => unknown;
  /** Under the answer's body: usually AiMessageActions. */
  footer?: () => unknown;
}>();
const slots = useSlots();
const hasAsk = computed(() => props.ask != null || !!slots.ask);
</script>

<template>
  <div :class="styles.root" :aria-busy="busy || undefined">
    <div v-if="hasAsk || $slots.askStart" :class="styles.question">
      <slot name="askStart" />
      <ChatMessage v-if="hasAsk" own appearance="ask" v-bind="askAvatar ? { avatar: askAvatar, avatarSize: 32 } : {}">
        <VisuallyHidden v-if="askLabel">{{ askLabel }} </VisuallyHidden>
        <slot name="ask">{{ ask }}</slot>
      </ChatMessage>
    </div>
    <div :class="styles.answer">
      <div v-if="$slots.head" :class="styles.head"><slot name="head" /></div>
      <div v-if="$slots.default" :class="styles.body"><slot /></div>
      <div v-if="$slots.footer" :class="styles.footer"><slot name="footer" /></div>
    </div>
  </div>
</template>
