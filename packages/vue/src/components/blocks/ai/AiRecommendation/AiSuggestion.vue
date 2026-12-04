<script setup lang="ts">
import Text from '../../../Text/Text.vue';
/**
 * AiSuggestion — a proactive suggestion, in one light card. A header (the
 * Rising star, "Suggestion", the app's tile and name, a "1 of 3" stepper, ×),
 * a title that names the action, one sentence of why with the deciding fact
 * in bold, the evidence and its basis, then Not now, a secondary action and
 * the ink action. Answered, the body folds to a receipt row: the app tile
 * with a check (or a pause when snoozed), what is now true and what happens
 * next, with Undo. Used by AiRecommendation, and wherever a block suggests
 * one thing to do (a budget, a cost, an autonomy level).
 */
import { computed, getCurrentInstance, useSlots } from 'vue';
import { iconChevronLeft, iconChevronRight, iconClose } from '@orvain/icons';
import { enGeneralAiSuggestion } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useMessages } from '../../../../internal/useMessages';
import AiMark from '../../../AiMark/AiMark.vue';
import AiShimmerText from '../../../AiShimmerText/AiShimmerText.vue';
import { Logo } from '../../../Asset';
import Badge from '../../../Badge/Badge.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import StatusIcon from '../../../StatusIcon/StatusIcon.vue';
import styles from '@orvain/styles/components/blocks/ai/AiRecommendation/AiSuggestion.module.css';

/** `on`: it was done (a green check on the app tile). `snoozed`: it comes back later. */
export type AiSuggestionReceiptTone = 'on' | 'snoozed';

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

export interface AiSuggestionProps {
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
});

const emit = defineEmits<{
  (e: 'prev'): void;
  (e: 'next'): void;
  /** Shows the ×. */
  (e: 'dismiss'): void;
  (e: 'accept'): void;
  /** Shows Not now. */
  (e: 'notNow'): void;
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

const t = useMessages(enGeneralAiSuggestion);
const slots = useSlots();
const instance = getCurrentInstance();
const has = (name: string) => !!instance?.vnode.props?.[name];
const stepper = computed(() => props.index != null && props.total != null && props.total > 1);
const words = computed(() => props.title.split(' '));
const starState = computed(() => (props.busy ? 'thinking' : props.receipt?.tone === 'on' ? 'done' : 'idle'));
</script>

<template>
  <div :class="styles.root" :data-answered="receipt ? receipt.tone : undefined" :data-busy="busy ? '' : undefined">
    <div :class="styles.head">
      <AiMark appearance="star" size="xs" :state="starState" />
      <Text as="span" :size="12" weight="semiBold" leading="inherit" tone="inherit" family="inherit" :class="styles.kicker">{{ label ?? t('general.aiSuggestion.label') }}</Text>
      <Text v-if="app || source" as="span" :size="12" weight="inherit" leading="inherit" tone="inherit" family="inherit" :class="styles.source">
        <Logo v-if="app" :name="app" appearance="tile" tile-size="xs" />{{ source }}
      </Text>
      <span :class="styles.headEnd">
        <Text v-if="stepper" as="span" :size="12" weight="inherit" leading="inherit" tone="inherit" family="inherit" numeric :class="styles.stepper">
          <IconButton
            look="tertiary"
            intent="neutral"
            size="2xs"
            :aria-label="t('general.aiSuggestion.prev')"
            :disabled="!has('onPrev') || index! <= 1"
            @click="emit('prev')"
          >
            <IconBase :icon="iconChevronLeft" :size="14" aria-hidden="true" />
          </IconButton>
          <span :class="styles.count" aria-live="polite">{{ t('general.aiSuggestion.of', { index: index!, total: total! }) }}</span>
          <IconButton
            look="tertiary"
            intent="neutral"
            size="2xs"
            :aria-label="t('general.aiSuggestion.next')"
            :disabled="!has('onNext') || index! >= total!"
            @click="emit('next')"
          >
            <IconBase :icon="iconChevronRight" :size="14" aria-hidden="true" />
          </IconButton>
        </Text>
        <IconButton
          v-if="has('onDismiss') && !receipt"
          look="tertiary"
          intent="neutral"
          size="2xs"
          :aria-label="t('general.aiSuggestion.dismiss')"
          @click="emit('dismiss')"
        >
          <IconBase :icon="iconClose" :size="14" aria-hidden="true" />
        </IconButton>
      </span>
    </div>

    <div v-if="receipt" :class="styles.receipt" role="status">
      <span :class="styles.receiptTile">
        <Logo v-if="app" :name="app" appearance="tile" tile-size="md" />
        <AiMark v-else appearance="star" size="md" />
        <StatusIcon :class="styles.pip" :status="receipt.tone === 'on' ? 'done' : 'paused'" appearance="badge" />
      </span>
      <span :class="styles.receiptMain">
        <Text v-if="receipt.kicker != null" as="span" :size="12" weight="inherit" :leading="16" tone="inherit" family="inherit" :class="styles.receiptKicker">{{ receipt.kicker }}</Text>
        <span :class="styles.receiptTitle">
          <b>{{ receipt.title }}</b>
          <Badge v-if="receipt.tag != null" :class="styles.tag" size="2xs" intent="neutral" appearance="soft">{{ receipt.tag }}</Badge>
        </span>
        <span v-if="receipt.detail != null" :class="styles.receiptDetail">{{ receipt.detail }}</span>
        <slot name="receiptExtra" />
      </span>
      <span v-if="slots.receiptActions" :class="styles.receiptActs"><slot name="receiptActions" /></span>
    </div>

    <template v-else>
      <h3 :class="styles.title">
        <span v-for="(w, i) in words" :key="`${title}-${i}`" :class="styles.word" :style="{ animationDelay: `${i * 30}ms` }">{{ i > 0 ? ' ' : '' }}{{ w }}</span>
      </h3>
      <p v-if="reason != null || slots.reason" :class="styles.reason"><slot name="reason">{{ reason }}</slot></p>
      <slot />
      <div v-if="slots.basis" :class="styles.basis"><slot name="basis" /></div>
      <slot name="extra" />
      <div v-if="has('onNotNow') || slots.secondary || actionLabel != null" :class="styles.foot">
        <FlatButton
          v-if="has('onNotNow')"
          :class="styles.quiet"
          variant="tertiary"
          intent="neutral"
          size="sm"
          :left-icon="false"
          :right-icon="false"
          :aria-expanded="notNowOpen"
          @click="emit('notNow')"
        >
          {{ t('general.aiSuggestion.notNow') }}
        </FlatButton>
        <slot name="secondary" />
        <FlatButton
          v-if="actionLabel != null"
          :class="styles.go"
          variant="primary"
          intent="neutral"
          size="sm"
          :left-icon="false"
          :right-icon="false"
          :disabled="busy"
          @click="emit('accept')"
        >
          <AiShimmerText v-if="busy">{{ actionLabel }}</AiShimmerText>
          <template v-else>{{ actionLabel }}</template>
        </FlatButton>
      </div>
      <slot name="after" />
    </template>
  </div>
</template>
