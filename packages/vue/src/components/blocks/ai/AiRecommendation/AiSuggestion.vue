<script setup lang="ts">
/**
 * AiSuggestion — a proactive suggestion, in one light card. A header (the
 * Rising star, "Suggestion", the app's tile and name, a "1 of 3" stepper, ×),
 * a title that names the action, one sentence of why with the deciding fact
 * in bold, the evidence and its basis, then Not now, a secondary action and
 * the ink action. Answered, the body folds to a receipt: the app tile and an
 * AiReceipt (a tick, or a minus when snoozed), what is now true and what
 * happens next, with Undo. Used by AiRecommendation, and wherever a block suggests
 * one thing to do (a budget, a cost, an autonomy level).
 */
import { computed, getCurrentInstance, useSlots } from 'vue';
import Text from '../../../Text/Text.vue';
import Heading from '../../../Heading/Heading.vue';
import Divider from '../../../Divider/Divider.vue';
import AiReceipt from '../AiReceipt/AiReceipt.vue';
import AiReveal from '../AiReveal/AiReveal.vue';
import { iconChevronLeft, iconChevronRight, iconClose } from '@orvain/icons';
import { enGeneralAiSuggestion, enGeneralAiPanelState } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useMessages } from '../../../../internal/useMessages';
import AiMark from '../../../AiMark/AiMark.vue';
import AiShimmerText from '../../../AiShimmerText/AiShimmerText.vue';
import { Logo } from '../../../Asset';
import Badge from '../../../Badge/Badge.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import BlockBodyState from '../../state/BlockBodyState/BlockBodyState.vue';
import styles from '@orvain/styles/components/blocks/ai/AiRecommendation/AiSuggestion.module.css';

/** `on`: it was done (a green tick). `snoozed`: it comes back later (a grey minus). */
type AiSuggestionReceiptTone = 'on' | 'snoozed';

/** What the card folds to once answered. */
export interface AiSuggestionReceipt {
  tone: AiSuggestionReceiptTone;
  /** The small line above ("Turned on in Stripe · just now"). */
  kicker?: string;
  /** What is now true ("Payday retries"). */
  title: string;
  /** A pill after the title ("On"). */
  tag?: string;
  /** The line under it ("23 payments queued · first retry Sat 1 Nov"). */
  detail?: string;
}

interface AiSuggestionProps {
  /** The kicker. Default "Suggestion". */
  label?: string;
  /** The app it is about: its tile after the kicker. */
  app?: LogoName;
  /** The app's name ("Stripe"). */
  source?: string;
  /** With `total`: the stepper ("1 of 3"). Listen to `prev` / `next`. */
  index?: number;
  total?: number;
  /** The action, named. It fades in word by word when it changes. */
  title: string;
  /** One sentence of why (or the `reason` slot, for the bold fact). */
  reason?: string;
  /** The primary action's label ("Turn on payday retries"). */
  actionLabel?: string;
  /** The action is being done: its label shimmers. */
  busy?: boolean;
  /** Not now is pressed while its answers are open. */
  notNowOpen?: boolean;
  /** Answered: the body folds to this receipt row. */
  receipt?: AiSuggestionReceipt;
  /** Loading, nothing to show, or failed: the header stays, the body becomes the shared state. */
  state?: 'loading' | 'empty' | 'error';
}

const props = withDefaults(defineProps<AiSuggestionProps>(), {
  label: undefined,
  app: undefined,
  source: undefined,
  index: undefined,
  total: undefined,
  reason: undefined,
  actionLabel: undefined,
  busy: false,
  notNowOpen: false,
  receipt: undefined,
  state: undefined,
});

const emit = defineEmits<{
  (e: 'prev'): void;
  (e: 'next'): void;
  /** Shows the ×. */
  (e: 'dismiss'): void;
  (e: 'accept'): void;
  /** Shows Not now. */
  (e: 'notNow'): void;
  /** The error state's Retry. */
  (e: 'retry'): void;
}>();

defineSlots<{
  /** The evidence, under the reason. */
  default?(): unknown;
  /** In place of `reason`. */
  reason?(): unknown;
  /** Where the numbers come from, under the evidence. */
  basis?(): unknown;
  /** Between the basis and the actions (another way to do it, a list). */
  extra?(): unknown;
  /** After Not now in the footer (an "Other ways" toggle). */
  secondary?(): unknown;
  /** Under the footer (the Not now answers). */
  after?(): unknown;
  /** The receipt's buttons (Undo, Open, Next). */
  receiptActions?(): unknown;
  /** Under the receipt's detail (an outcome strip). */
  receiptExtra?(): unknown;
}>();

const t = useMessages(enGeneralAiSuggestion, enGeneralAiPanelState);
const slots = useSlots();
const instance = getCurrentInstance();
const has = (name: string) => !!instance?.vnode.props?.[name];
const stepper = computed(() => props.index != null && props.total != null && props.total > 1);
const starState = computed(() => (props.busy ? 'thinking' : props.receipt?.tone === 'on' ? 'done' : 'idle'));
</script>

<template>
  <div :class="styles.root" :data-answered="receipt ? receipt.tone : undefined" :data-busy="busy ? '' : undefined">
    <div :class="styles.head">
      <AiMark appearance="star" shape="round" size="xs" :state="starState" />
      <Text as="span" :size="12" weight="semiBold" :class="styles.kicker">{{ label ?? t('general.aiSuggestion.label') }}</Text>
      <template v-if="app || source">
        <Divider orientation="dot" />
        <Text as="span" :size="12" tone="muted" :class="styles.source">
          <Logo v-if="app" :name="app" appearance="tile" tile-size="xs" /><span v-if="source != null" :class="styles.sourceText">{{ source }}</span>
        </Text>
      </template>
      <span :class="styles.headEnd">
        <Text v-if="stepper" as="span" :size="12" tone="muted" numeric :class="styles.stepper">
          <IconButton look="tertiary" intent="neutral" size="2xs" shape="round" :icon="iconChevronLeft" :aria-label="t('general.aiSuggestion.prev')" :disabled="!has('onPrev') || index! <= 1" @click="emit('prev')" />
          <span :class="styles.count" aria-live="polite">{{ t('general.aiSuggestion.of', { index: index!, total: total! }) }}</span>
          <IconButton look="tertiary" intent="neutral" size="2xs" shape="round" :icon="iconChevronRight" :aria-label="t('general.aiSuggestion.next')" :disabled="!has('onNext') || index! >= total!" @click="emit('next')" />
        </Text>
        <IconButton v-if="has('onDismiss') && !receipt" look="tertiary" intent="neutral" size="2xs" shape="round" :icon="iconClose" :aria-label="t('general.aiSuggestion.dismiss')" @click="emit('dismiss')" />
      </span>
    </div>

    <BlockBodyState v-if="state" :state="state" :retryable="has('onRetry')" :empty-title="t('general.aiPanelState.suggestionEmptyTitle')" :empty-text="t('general.aiPanelState.suggestionEmptyText')" @retry="emit('retry')" />
    <div v-else-if="receipt" :class="styles.receipt">
      <span :class="styles.receiptTile">
        <Logo v-if="app" :name="app" appearance="tile" tile-size="md" />
        <AiMark v-else appearance="star" size="md" />
      </span>
      <span :class="styles.receiptMain">
        <Text v-if="receipt.kicker != null" as="span" variant="caption" :size="12" truncate>{{ receipt.kicker }}</Text>
        <AiReceipt :tone="receipt.tone === 'on' ? 'done' : 'undone'" :detail="receipt.detail">
          <span :class="styles.receiptTitle">
            {{ receipt.title }}<Badge v-if="receipt.tag != null" size="2xs" intent="neutral" appearance="soft" pill>{{ receipt.tag }}</Badge>
          </span>
          <template v-if="slots.receiptActions" #action><slot name="receiptActions" /></template>
        </AiReceipt>
        <slot name="receiptExtra" />
      </span>
    </div>

    <template v-else>
      <Heading as="h3" :size="20" weight="semiBold" tracking="none" :leading="28" balance :class="styles.title">
        <AiReveal :key="title" :text="title" />
      </Heading>
      <Text v-if="reason != null || slots.reason" as="p" :size="14" tone="secondary" leading="normal" pretty :class="styles.reason"><slot name="reason">{{ reason }}</slot></Text>
      <slot />
      <Text v-if="slots.basis" as="div" variant="caption" :size="12" :class="styles.basis"><slot name="basis" /></Text>
      <slot name="extra" />
      <div v-if="has('onNotNow') || slots.secondary || actionLabel != null" :class="styles.foot">
        <FlatButton v-if="has('onNotNow')" variant="tertiary" intent="neutral" size="sm" pill :left-icon="false" :right-icon="false" :pressed="notNowOpen" :expanded="notNowOpen" @click="emit('notNow')">
          {{ t('general.aiSuggestion.notNow') }}
        </FlatButton>
        <slot name="secondary" />
        <FlatButton v-if="actionLabel != null" :class="styles.go" variant="primary" intent="neutral" size="sm" pill :left-icon="false" :right-icon="false" :disabled="busy" @click="emit('accept')">
          <AiShimmerText v-if="busy">{{ actionLabel }}</AiShimmerText>
          <template v-else>{{ actionLabel }}</template>
        </FlatButton>
      </div>
      <slot name="after" />
    </template>
  </div>
</template>
