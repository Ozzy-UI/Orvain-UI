<script lang="ts">
import type { AiMarkState } from '../../../AiMark';
import type { AiModelTintSource } from '../AiModelMark';

export interface AiAnswerHeadProps {
  /** The block's status word; `aiStarState(status)` picks the Star's state. */
  status?: string;
  /** The Star's state when the status map is not the one you want. */
  state?: AiMarkState;
  /** The Star in a model's colour (a tint or a model). Default `sky`. */
  model?: AiModelTintSource;
  /** Star size. Default `sm`. */
  size?: 'xsm' | 'sm';
  /** The status line ("Searching the web", "Read 6 sites"). Or the default slot. */
  label?: string;
  /** The line shimmers while the assistant works. Default: while the Star thinks or responds. */
  working?: boolean;
  /** With the `toggle` listener, the line is a disclosure toggle (a tertiary pill button with a chevron). */
  open?: boolean;
  /** With the `toggle` listener: the id of the panel it controls. */
  controls?: string;
  /** With the `toggle` listener: not pressable now (the answer is still being written). The look stays. */
  toggleDisabled?: boolean;
}
</script>

<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue';
import { AiMark } from '../../../AiMark';
import { AiShimmerText } from '../../../AiShimmerText';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Text from '../../../Text/Text.vue';
import { aiModelTint } from '../AiModelMark';
import { aiStarState } from './aiStarState';
import styles from '@orvain/styles/components/blocks/ai/AiAnswerHead/AiAnswerHead.module.css';

/**
 * AiAnswerHead — the head of an assistant answer: the Star (its state from
 * `status`), the status line (AiShimmerText while it works), an optional
 * `meta` slot, and an optional disclosure toggle for the panel below. The shared
 * row of the answer cards: search, tool calls, run controls, model usage...
 */
const props = withDefaults(defineProps<AiAnswerHeadProps>(), {
  status: undefined,
  state: undefined,
  model: undefined,
  size: 'sm',
  label: undefined,
  working: undefined,
  open: false,
  controls: undefined,
  toggleDisabled: false,
});
const emit = defineEmits<{
  /** The toggle was pressed. Its presence (a listener) shows the toggle. */
  toggle: [];
}>();
defineSlots<{
  /** The status line, instead of `label`. */
  label?: () => unknown;
  default?: () => unknown;
  /** After the line, quieter: a count, a time, an AiSourceStack. */
  meta?: () => unknown;
}>();

const instance = getCurrentInstance();
const toggles = computed(() => !!instance?.vnode.props?.onToggle);
const star = computed(() => props.state ?? aiStarState(props.status));
const shimmer = computed(() => props.working ?? (star.value === 'thinking' || star.value === 'responding'));
const tint = computed(() => aiModelTint(props.model));
</script>

<template>
  <div :class="styles.root" :data-status="status" :data-state="star">
    <AiMark appearance="star" shape="round" :size="size" :state="star" :tint="tint" />
    <FlatButton
      v-if="toggles"
      :class="styles.toggle"
      variant="tertiary"
      intent="neutral"
      size="xs"
      pill
      :left-icon="false"
      chevron
      :expanded="open"
      :aria-controls="controls"
      :disabled="toggleDisabled"
      @click="emit('toggle')"
    >
      <span :class="styles.line">
        <Text as="span" variant="body" :size="14" tone="secondary" :class="styles.label"><AiShimmerText :active="shimmer"><slot name="label"><slot>{{ label }}</slot></slot></AiShimmerText></Text>
        <Text v-if="$slots.meta" as="span" variant="caption" :size="12" :class="styles.meta"><slot name="meta" /></Text>
      </span>
    </FlatButton>
    <span v-else :class="styles.line">
      <Text as="span" variant="body" :size="14" tone="secondary" :class="styles.label"><AiShimmerText :active="shimmer"><slot name="label"><slot>{{ label }}</slot></slot></AiShimmerText></Text>
      <Text v-if="$slots.meta" as="span" variant="caption" :size="12" :class="styles.meta"><slot name="meta" /></Text>
    </span>
  </div>
</template>
