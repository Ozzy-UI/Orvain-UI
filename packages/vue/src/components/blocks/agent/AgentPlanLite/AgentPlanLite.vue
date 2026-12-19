<script setup lang="ts">
import Text from '../../../Text/Text.vue';
import { computed } from 'vue';
import type { IconSource } from '@orvain/icons';
import { enGeneralAgent, formatRunClock } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import type { AiMarkState } from '../../../AiMark/AiMark.vue';
import AiShimmerText from '../../../AiShimmerText/AiShimmerText.vue';
import IconBase from '../../../Icon/IconBase.vue';
import SegmentedProgress from '../../../SegmentedProgress/SegmentedProgress.vue';
import StatusIcon from '../../../StatusIcon/StatusIcon.vue';
import AgentEmptyLine from '../AgentShellParts/AgentEmptyLine.vue';
import AgentHeader from '../AgentShellParts/AgentHeader.vue';
import BlockBodyState from '../../state/BlockBodyState/BlockBodyState.vue';
import type { BlockBodyStateName } from '../../state/BlockBodyState/BlockBodyState.vue';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';
import styles from '@orvain/styles/components/blocks/agent/AgentPlanLite/AgentPlanLite.module.css';
import Fold from '../../../Fold/Fold.vue';

export type AgentPlanLiteStepStatus = 'pending' | 'running' | 'done' | 'failed';

export interface AgentPlanLiteStep {
  key: string;
  /** What the step does ("Read the billing code and find every place we charge a card"). */
  title: string;
  /** The tool it calls and on what, in code type ("repo.search · src/billing"). Shows while the step runs. */
  tool?: string;
  /** A glyph before the tool (an icon name or definition). */
  icon?: IconSource;
  /** Default `pending`. */
  status?: AgentPlanLiteStepStatus;
}

/**
 * AgentPlanLite — the free version of AgentPlan: the goal in an ink header
 * with "Step n of N" and a progress bar, and the plan as a checklist that
 * ticks itself off. The step at work opens in place to show the tool it is
 * using. No editing, no Run plan bar, no approvals and no result card.
 *
 * The same cut as `<AgentPlan lite … />`; this is the implementation behind the free-pack export of AgentPlanLite.
 */
export interface AgentPlanLiteProps {
  /** The goal ("Move billing to Stripe"). */
  title: string;
  /** Under the title. Default "Step n of N · running", or "Done · N steps" once every step is done. */
  subtitle?: string;
  steps: AgentPlanLiteStep[];
  /** Seconds since it started; shows a clock on the right of the header. */
  elapsed?: number;
  /** Replaces the card body: a skeleton while it loads, the empty picture, or the error with a Retry pill (`retry` event). */
  state?: BlockBodyStateName;
}

const props = defineProps<AgentPlanLiteProps>();
const emit = defineEmits<{ /** Retry pressed on the error state. */ retry: [] }>();
const t = useMessages(enGeneralAgent);
const two = (n: number) => String(n).padStart(2, '0');

const currentIndex = computed(() => props.steps.findIndex((s) => s.status === 'running'));
const allDone = computed(
  () => props.steps.length > 0 && props.steps.every((s) => s.status === 'done'),
);
const failed = computed(() => props.steps.some((s) => s.status === 'failed'));
const markState = computed<AiMarkState>(() =>
  currentIndex.value >= 0 ? 'thinking' : allDone.value ? 'done' : 'idle',
);
const blockStatus = computed(() =>
  currentIndex.value >= 0 ? 'running' : allDone.value ? 'done' : failed.value ? 'failed' : 'draft',
);
const sub = computed(
  () =>
    props.subtitle ??
    (currentIndex.value >= 0
      ? t('general.agent.planRunning', { n: currentIndex.value + 1, total: props.steps.length })
      : allDone.value
        ? t('general.agent.planDone', { total: props.steps.length })
        : `${props.steps.length} ${t('general.agent.steps').toLowerCase()}`),
);
const segments = computed(() =>
  props.steps.map((s) => ({ key: s.key, status: s.status ?? 'pending', label: s.title })),
);
</script>

<template>
  <div :class="[shell.tray, shell.amber]" data-agent-block="" :data-status="blockStatus">
    <AgentHeader
      :blank="!!state"
      :mark="{ state: markState }"
      :title="title"
      :tone="currentIndex >= 0 ? 'running' : 'idle'"
      :pill="elapsed != null ? { tone: 'clock', label: formatRunClock(elapsed) } : undefined"
    >
      <template #subtitle><span role="status">{{ sub }}</span></template>
      <template #strip><SegmentedProgress tone="ink" :label="t('general.agent.plan')" :segments="segments" /></template>
    </AgentHeader>

    <div :class="[shell.card, styles.card]">
      <BlockBodyState v-if="state" :state="state" illustration="tasks-filled-floor" :empty-title="t('general.agent.state.plan.title')" :empty-text="t('general.agent.state.plan.text')" @retry="emit('retry')" />
      <template v-else>
      <AgentEmptyLine v-if="steps.length === 0">{{ t('general.agent.plan.empty') }}</AgentEmptyLine>
      <ol :class="styles.list" :aria-label="t('general.agent.plan')">
        <li
          v-for="(s, i) in steps"
          :key="s.key"
          :class="styles.row"
          :data-status="s.status ?? 'pending'"
          :aria-current="s.status === 'running' ? 'step' : undefined"
        >
          <span
            :class="styles.num"
            :aria-hidden="s.status === 'done' || s.status === 'failed' ? undefined : true"
          >
            <StatusIcon v-if="s.status === 'done' || s.status === 'failed'" :status="s.status" />
            <template v-else>{{ two(i + 1) }}</template>
          </span>
          <div>
            <AiShimmerText :class="styles.text" :active="s.status === 'running'">{{
              s.title
            }}</AiShimmerText>
            <Fold v-if="s.tool" :open="s.status === 'running'">
              <Text as="span" :size="12" weight="inherit" leading="inherit" tone="inherit" family="mono" :class="styles.tool">
                <IconBase v-if="s.icon != null" :icon="s.icon"  size="sm" aria-hidden="true" />
                <span>{{ s.tool }}</span>
              </Text>
            </Fold>
          </div>
        </li>
      </ol>
      </template>
    </div>
  </div>
</template>
