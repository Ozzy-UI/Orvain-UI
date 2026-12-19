<script setup lang="ts">
import RadioCard from '../../../RadioCard/RadioCard.vue';
import Badge from '../../../Badge/Badge.vue';
import Alert from '../../../Alert/Alert.vue';
/**
 * AiRecommendation — a smart recommendation: the agent notices something in
 * your data and suggests one thing to do, with the evidence. An AiSuggestion
 * card with an evidence well (the estimate in large light numerals, bars with
 * the deciding ones lit in ink; pointing at a bar reads it out in the
 * caption), the basis (the source and tiny month bars), then Not now, Other
 * ways and the ink action. Other ways opens one quiet list, each way with its
 * schedule strip and its estimate; picking one rewrites the card in place.
 * Not now opens three one-press answers. Answered, it folds to a receipt,
 * and later reports how it went, one tick per item.
 */
import { computed, getCurrentInstance, ref, useId } from 'vue';
import { iconArrowRight, iconArrowUpRight, iconCheckCircle, iconClock, iconCloseCircle } from '@orvain/icons';
import { enGeneralAiSuggestion } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import AiSuggestion from './AiSuggestion.vue';
import type { AiSuggestionReceipt } from './AiSuggestion.vue';
import AnimatedNumber from '../../../AnimatedNumber/AnimatedNumber.vue';
import { Logo } from '../../../Asset';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Heading from '../../../Heading/Heading.vue';
import IconBase from '../../../Icon/IconBase.vue';
import SegmentedProgress from '../../../SegmentedProgress/SegmentedProgress.vue';
import Sparkline from '../../../Sparkline/Sparkline.vue';
import Text from '../../../Text/Text.vue';
import AiFeedback from '../AiFeedback/AiFeedback.vue';
import type { AiFeedbackReason, AiFeedbackValue } from '../AiFeedback/AiFeedback.vue';
import Divider from '../../../Divider/Divider.vue';
import styles from '@orvain/styles/components/blocks/ai/AiRecommendation/AiRecommendation.module.css';

/** `open`: the suggestion. `busy`: the action is being done. `done`: the
 *  receipt. `snoozed`: a quiet receipt, it comes back later. */
export type AiRecommendationStatus = 'open' | 'busy' | 'done' | 'snoozed';

/** The evidence: one bar per period, the ones that matter lit. */
export interface AiRecommendationChart {
  data: number[];
  /** The bars lit in ink (e.g. the paydays). */
  lit: number[];
  /** Labels under the bars, by bar index ("1st", "15th", "31st"). */
  ticks?: { at: number; label: string }[];
  /** Under the chart, what the bars are. */
  caption: string;
  /** What each bar says when pointed at; `**` marks bold. */
  reads?: string[];
}

/** Where the idea comes from and how steady it is. */
export interface AiRecommendationBasis {
  /** "From 412 failed payments since June". */
  text: string;
  /** Tiny bars, one per month, that show the pattern held. */
  months?: number[];
  /** After them; `**` marks bold ("**3×** in each of the last 5 months"). */
  pattern?: string;
}

/** Another way to do it, in the Other ways list. */
export interface AiRecommendationWay {
  key: string;
  title: string;
  detail?: string;
  /** Its estimate, in the big number's unit. */
  value: number;
  /** Under its value ("a month", "£720 less"). */
  valueLabel?: string;
  /** Its schedule as a strip: the periods it acts on (same indices as the chart). */
  schedule: number[];
  /** The bars it lights in the chart once picked. Default `schedule`. */
  lit?: number[];
  /** The card's title once picked. */
  headline?: string;
  /** The action once picked. */
  actionLabel?: string;
  /** The way the card suggests: a "Suggested" tag. */
  suggested?: boolean;
}

/** A week later: how it went, one tick per item. */
export interface AiRecommendationOutcome {
  done: number;
  total: number;
}

export interface AiRecommendationProps {
  app?: LogoName;
  source?: string;
  /** With `total`: the stepper (listen to `prev` / `next`). */
  index?: number;
  total?: number;
  /** The action, named. */
  title: string;
  /** One sentence of why; `**` marks the deciding fact. */
  reason?: string;
  /** The estimate (counts when it changes). */
  value: number;
  /** Before the number, quieter ("£"). */
  unit?: string;
  /** Under the number ("a month back, estimated"). */
  valueCaption?: string;
  chart: AiRecommendationChart;
  basis?: AiRecommendationBasis;
  /** The ink action. */
  actionLabel: string;
  /** Other ways to do it. The first `suggested` one (or the first) is the card's own. */
  ways?: AiRecommendationWay[];
  /** The picked way (`v-model:way`). */
  way?: string;
  defaultWay?: string;
  /** Default `open`. */
  status?: AiRecommendationStatus;
  /** `done` / `snoozed`: what the card folds to. */
  receipt?: AiSuggestionReceipt;
  /** `done`, later: one tick per item, `done` of them green. */
  outcome?: AiRecommendationOutcome;
  /** The Not now answers. Default: remind me next week, not for us, we do this already. */
  answers?: AiFeedbackReason[];
  /** Not now's answers are open (`v-model:notNowOpen`). */
  notNowOpen?: boolean;
  defaultNotNowOpen?: boolean;
  /** Other ways starts open. */
  defaultWaysOpen?: boolean;
  /** The action failed: this message shows in an error Alert above the buttons, and the action stays to try again. */
  error?: string;
  /** The language of the numbers ("en-GB", "ar"). Default: the page's `lang`, then the browser's. */
  locale?: string;
  /** Loading, nothing to show, or failed: the header stays, the body becomes the shared state. */
  state?: 'loading' | 'empty' | 'error';
}

const props = withDefaults(defineProps<AiRecommendationProps>(), {
  app: undefined,
  source: undefined,
  index: undefined,
  total: undefined,
  reason: undefined,
  unit: undefined,
  valueCaption: undefined,
  basis: undefined,
  ways: undefined,
  way: undefined,
  defaultWay: undefined,
  status: 'open',
  receipt: undefined,
  outcome: undefined,
  answers: undefined,
  notNowOpen: undefined,
  defaultNotNowOpen: false,
  defaultWaysOpen: false,
  locale: undefined,
  error: undefined,
  state: undefined,
});

const emit = defineEmits<{
  (e: 'prev'): void;
  (e: 'next'): void;
  (e: 'update:way', key: string): void;
  (e: 'wayChange', key: string): void;
  (e: 'update:notNowOpen', open: boolean): void;
  (e: 'notNowOpenChange', open: boolean): void;
  /** The ink action, with the picked way. */
  (e: 'accept', way: string | undefined): void;
  /** A Not now answer. */
  (e: 'answer', answer: string): void;
  /** The receipt's Undo. */
  (e: 'undo'): void;
  /** `done`: Open in the app. */
  (e: 'open'): void;
  /** The error state's Retry. */
  (e: 'retry'): void;
}>();

const t = useMessages(enGeneralAiSuggestion);
const instance = getCurrentInstance();
const has = (name: string) => !!instance?.vnode.props?.[name];

const own = computed(() => props.ways?.find((w) => w.suggested) ?? props.ways?.[0]);
const [way, setWay] = useControllableState<string | undefined>({
  value: () => props.way,
  defaultValue: props.defaultWay ?? own.value?.key,
  onChange: (next) => {
    if (next == null) return;
    emit('update:way', next);
    emit('wayChange', next);
  },
  name: 'AiRecommendation way',
});
const [notNow, setNotNow] = useControllableState<boolean>({
  value: () => props.notNowOpen,
  defaultValue: props.defaultNotNowOpen,
  onChange: (next) => {
    emit('update:notNowOpen', next);
    emit('notNowOpenChange', next);
  },
  name: 'AiRecommendation notNowOpen',
});
const waysOpen = ref(props.defaultWaysOpen);
const waysName = useId();
const active = ref<number | null>(null);

const picked = computed(() => props.ways?.find((w) => w.key === way.value));
const isOwn = computed(() => !picked.value || picked.value.key === own.value?.key);
const shownTitle = computed(() => (isOwn.value ? props.title : picked.value!.headline ?? props.title));
const shownValue = computed(() => (isOwn.value ? props.value : picked.value!.value));
const shownLit = computed(() => (isOwn.value ? props.chart.lit : picked.value!.lit ?? picked.value!.schedule));
const shownAction = computed(() => (isOwn.value ? props.actionLabel : picked.value!.actionLabel ?? props.actionLabel));
const lang = computed(() => props.locale ?? ((typeof document !== 'undefined' && document.documentElement.lang) || undefined));
const fmt = (n: number) => Math.round(n).toLocaleString(lang.value);
const reasons = computed<AiFeedbackReason[]>(
  () =>
    props.answers ?? [
      { key: 'remind', label: t('general.aiSuggestion.remind'), icon: iconClock },
      { key: 'notForUs', label: t('general.aiSuggestion.notForUs'), icon: iconCloseCircle },
      { key: 'handled', label: t('general.aiSuggestion.handled'), icon: iconCheckCircle },
    ],
);
const answered = computed(() => props.status === 'done' || props.status === 'snoozed');
const n = computed(() => props.chart.data.length);

/** `a **b** c` → parts, the odd ones bold. */
const bold = (text: string) => text.split('**').map((p, i) => ({ text: p, b: i % 2 === 1 }));
const caption = computed(() =>
  active.value != null && props.chart.reads?.[active.value] != null ? props.chart.reads[active.value]! : props.chart.caption,
);
const tickStyle = (at: number) => (at >= n.value - 1 ? { insetInlineEnd: 0 } : { insetInlineStart: `${(at / n.value) * 100}%` });
const suggestionOn = computed(() => ({
  ...(has('onPrev') ? { prev: () => emit('prev') } : {}),
  ...(has('onNext') ? { next: () => emit('next') } : {}),
  ...(has('onRetry') ? { retry: () => emit('retry') } : {}),
}));
function onAnswer(v: AiFeedbackValue) {
  emit('answer', v.reason);
}
</script>

<template>
  <AiSuggestion
    :class="styles.root"
    :app="state ? undefined : app"
    :source="state ? undefined : source"
    :index="state ? undefined : index"
    :total="state ? undefined : total"
    :title="shownTitle"
    :action-label="shownAction"
    :busy="status === 'busy'"
    :not-now-open="notNow"
    :receipt="answered ? receipt : undefined"
    :state="state"
    v-on="suggestionOn"
    @dismiss="setNotNow(true)"
    @accept="emit('accept', way)"
    @not-now="setNotNow(!notNow)"
  >
    <template v-if="reason != null" #reason>
      <template v-for="(p, i) in bold(reason)" :key="i"><b v-if="p.b">{{ p.text }}</b><template v-else>{{ p.text }}</template></template>
    </template>

    <div :class="styles.evidence">
      <div :class="styles.figure">
        <Heading as="p" :size="24" weight="medium" tracking="none" leading="none" :class="styles.number">
          <Text v-if="unit" as="span" size="inherit" weight="regular" tone="muted" leading="inherit" family="inherit">{{ unit }}</Text>
          <AnimatedNumber :value="shownValue" :format="fmt" />
        </Heading>
        <Text v-if="valueCaption != null" as="span" variant="caption" :size="12" :class="styles.numberCaption">{{ valueCaption }}</Text>
      </div>
      <div :class="styles.chart">
        <Sparkline
          :class="styles.bars"
          type="bars"
          :data="chart.data"
          :lit="shownLit"
          color="var(--orvain-color-content-primary)"
          @active-change="(i: number | null) => (active = i)"
        />
        <Text v-if="chart.ticks" as="span" variant="caption" :size="12" numeric :class="styles.axis" aria-hidden="true">
          <span v-for="tk in chart.ticks" :key="tk.at" :style="tickStyle(tk.at)">{{ tk.label }}</span>
        </Text>
      </div>
      <Text as="p" variant="caption" :size="12" :class="styles.caption" aria-live="polite">
        <template v-for="(p, i) in bold(caption)" :key="i"><b v-if="p.b">{{ p.text }}</b><template v-else>{{ p.text }}</template></template>
      </Text>
    </div>

    <template v-if="basis" #basis>
      <span :class="styles.basisLead">
        <Logo v-if="app" :class="styles.basisTile" :name="app" appearance="tile" tile-size="xs" />
        <span>{{ basis.text }}</span>
      </span>
      <!-- The dot, the month bars and the pattern wrap as one unit, so the bars never sit alone on a line. -->
      <span v-if="basis.months || basis.pattern" :class="styles.basisTail">
        <span :class="styles.basisMark">
          <Divider orientation="dot" />
          <Sparkline
            v-if="basis.months"
            :class="styles.months"
            :style="{ '--rc-months': basis.months.length }"
            type="bars"
            :data="basis.months"
            :highlight="null"
            :track="false"
            :min-height="0"
            color="var(--orvain-color-content-secondary)"
          />
        </span>
        <span v-if="basis.pattern != null" :class="styles.basisText"><template v-for="(p, i) in bold(basis.pattern)" :key="i"><b v-if="p.b">{{ p.text }}</b><template v-else>{{ p.text }}</template></template></span>
      </span>
    </template>

    <template v-if="error != null || (waysOpen && ways)" #extra>
      <div v-if="error != null" :class="styles.error">
        <Alert look="bar" intent="error" :title="error" :link-button="false" :dismiss-icon="false" />
      </div>
      <div v-if="waysOpen && ways" :class="styles.ways" role="radiogroup" :aria-label="t('general.aiSuggestion.ways')">
        <RadioCard
          v-for="w in ways"
          :key="w.key"
          appearance="row"
          chosen="neutral"
          radio-placement="start"
          :name="waysName"
          :value="w.key"
          :checked="w.key === way"
          :description="w.detail"
          @update:checked="(on: boolean) => on && setWay(w.key)"
        >
          <template #label>
            <span :class="styles.wayTitle">{{ w.title }}<Badge v-if="w.suggested" size="2xs" intent="neutral" appearance="soft" pill>{{ t('general.aiSuggestion.suggested') }}</Badge></span>
          </template>
          <template #trailing>
            <span :class="styles.wayValue">
              <Text as="span" :size="14" weight="medium" numeric>{{ unit }}{{ fmt(w.value) }}</Text>
              <Text v-if="w.valueLabel != null" as="span" variant="caption" :size="12">{{ w.valueLabel }}</Text>
            </span>
          </template>
          <Sparkline
            :class="styles.strip"
            type="bars"
            :data="Array.from({ length: n }, (_, i) => (w.schedule.includes(i) ? 1 : 0.4))"
            :lit="w.schedule"
            :highlight="null"
            :track="false"
            :min-height="0"
            :color="w.key === way ? 'var(--orvain-color-content-primary)' : 'var(--orvain-color-content-secondary)'"
          />
        </RadioCard>
      </div>
    </template>

    <template v-if="ways && ways.length > 1" #secondary>
      <FlatButton variant="tertiary" intent="neutral" size="sm" pill :left-icon="false" chevron :expanded="waysOpen" @click="waysOpen = !waysOpen">
        {{ t('general.aiSuggestion.otherWays') }}
      </FlatButton>
    </template>

    <template v-if="notNow" #after>
      <AiFeedback
        :class="styles.notNow"
        rating="good"
        :question="t('general.aiSuggestion.question')"
        :reasons="reasons"
        :privacy="t('general.aiSuggestion.privacy')"
        @submit="onAnswer"
        @close="setNotNow(false)"
      />
    </template>

    <template #receiptActions>
      <FlatButton v-if="has('onUndo')" variant="secondary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" @click="emit('undo')">
        {{ t('general.aiSuggestion.undo') }}
      </FlatButton>
      <FlatButton v-if="status === 'done' && has('onOpen')" variant="secondary" intent="neutral" size="xs" pill :left-icon="false" @click="emit('open')">
        <template #swapRightIcon><IconBase :icon="iconArrowUpRight" :size="12" aria-hidden="true" /></template>
        {{ t('general.aiSuggestion.open') }}
      </FlatButton>
      <FlatButton v-if="status === 'snoozed' && has('onNext')" variant="secondary" intent="neutral" size="xs" pill :left-icon="false" @click="emit('next')">
        <template #swapRightIcon><IconBase :icon="iconArrowRight" :size="12" aria-hidden="true" /></template>
        {{ t('general.aiSuggestion.nextOne') }}
      </FlatButton>
    </template>

    <template v-if="outcome" #receiptExtra>
      <SegmentedProgress
        :class="styles.ticks"
        size="sm"
        intent="success"
        :label="t('general.aiSuggestion.outcome', { done: outcome.done, total: outcome.total })"
        :segments="Array.from({ length: outcome.total }, (_, i) => ({ key: `o${i}`, status: i < outcome.done ? ('done' as const) : ('pending' as const) }))"
      />
    </template>
  </AiSuggestion>
</template>
