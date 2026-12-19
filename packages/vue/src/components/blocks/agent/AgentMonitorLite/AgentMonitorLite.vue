<script setup lang="ts">
import { computed, h, onMounted, onUpdated, ref } from 'vue';
import { AgentMonitorMotion, enGeneralAgent, formatRunClock, formatCost } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useMessages } from '../../../../internal/useMessages';
import type { AiMarkState } from '../../../AiMark/AiMark.vue';
import AnimatedNumber from '../../../AnimatedNumber/AnimatedNumber.vue';
import Logo from '../../../Asset/Logo.vue';
import BranchRail from '../../../BranchRail/BranchRail.vue';
import SegmentedProgress from '../../../SegmentedProgress/SegmentedProgress.vue';
import type { SegmentedProgressSegment } from '../../../SegmentedProgress/SegmentedProgress.vue';
import StepRow from '../../../StepRow/StepRow.vue';
import AgentEmptyLine from '../AgentShellParts/AgentEmptyLine.vue';
import AgentHeader from '../AgentShellParts/AgentHeader.vue';
import BlockBodyState from '../../state/BlockBodyState/BlockBodyState.vue';
import type { BlockBodyStateName } from '../../state/BlockBodyState/BlockBodyState.vue';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

/** Where a step is. */
export type AgentMonitorLiteStepStatus = 'running' | 'done' | 'failed';

/** Where the whole run is. */
export type AgentMonitorLiteStatus = 'running' | 'done' | 'failed';

export interface AgentMonitorLiteStep {
  key: string;
  /** The app it works in (its tile). */
  app: LogoName;
  /** Present tense while it runs, past tense once done. */
  title: string;
  /** What it touched ("Releases / v3.2.0 · 412 words"). */
  meta?: string;
  /** Its time on the right ("11.4s"). */
  time?: string;
  /** Default `done`. */
  status?: AgentMonitorLiteStepStatus;
}

/**
 * AgentMonitorLite — the free version of AgentMonitor: one agent at work in an
 * ink header (its clock, what it has spent, steps done and a progress bar) and
 * the last few steps under it, newest on top. A new step slides in and the
 * oldest leaves. No approvals, no step details, no fold and no run controls.
 *
 * The same cut as `<AgentMonitor lite … />`; this is the implementation behind the free-pack export of AgentMonitorLite.
 */
export interface AgentMonitorLiteProps {
  /** The agent's name ("Release agent"). */
  title: string;
  /** Under the name ("web-app v3.2"). */
  subtitle?: string;
  /** Default `running`. */
  status?: AgentMonitorLiteStatus;
  /** Seconds since it started. */
  elapsed: number;
  /** Money spent so far. */
  spent: number;
  /** Format of `spent`. Default `formatCost` ($0.018). */
  formatSpent?: (value: number) => string;
  /** Steps in the order they ran. The card shows the newest `shown`, newest on top. */
  steps: AgentMonitorLiteStep[];
  /** Steps in the whole run; the ones not started yet sit at the end of the bar. Default `steps.length`. */
  totalSteps?: number;
  /** How many recent steps the card shows. Default 3. */
  shown?: number;
  /** Replaces the card body: a skeleton while it loads, the empty picture, or the error with a Retry pill (`retry` event). */
  state?: BlockBodyStateName;
}

const props = withDefaults(defineProps<AgentMonitorLiteProps>(), {
  status: 'running',
  formatSpent: formatCost,
  shown: 3,
});

const emit = defineEmits<{ /** Retry pressed on the error state. */ retry: [] }>();
const t = useMessages(enGeneralAgent);
const STAR: Record<AgentMonitorLiteStatus, AiMarkState> = {
  running: 'thinking',
  done: 'done',
  failed: 'idle',
};
const PILL = { running: 'running', done: 'finished', failed: 'failed' } as const;

const doneCount = computed(() => props.steps.filter((s) => (s.status ?? 'done') === 'done').length);
const total = computed(() => Math.max(props.totalSteps ?? props.steps.length, props.steps.length));
const segments = computed<SegmentedProgressSegment[]>(() => [
  ...props.steps.map((s) => ({ key: s.key, status: s.status ?? 'done', label: s.title })),
  ...Array.from({ length: total.value - props.steps.length }, (_, i) => ({
    key: `queued-${i}`,
    status: 'pending' as const,
  })),
]);
const kpis = computed(() => [
  { key: 'elapsed', value: formatRunClock(props.elapsed), label: t('general.agent.elapsed') },
  { key: 'spent', value: h(AnimatedNumber, { value: props.spent, format: props.formatSpent }), label: t('general.agent.spent') },
  { key: 'steps', value: h(AnimatedNumber, { value: doneCount.value }), unit: `/${total.value}`, label: t('general.agent.steps') },
]);
const recent = computed(() => props.steps.slice(-Math.max(1, props.shown)).reverse());

// rows grow in, badges pop, the pill's label swaps in place
const root = ref<HTMLDivElement | null>(null);
const motion = new AgentMonitorMotion();
const syncMotion = () => motion.sync(root.value, { status: props.status, now: '', next: '' });
onMounted(syncMotion);
onUpdated(syncMotion);
</script>

<template>
  <div ref="root" :class="[shell.tray, shell.amber]" data-agent-block="" :data-status="status">
    <AgentHeader
      :blank="!!state"
      :mark="{ state: STAR[status] }"
      :title="title"
      :subtitle="subtitle"
      :tone="status"
      :pill="{ tone: status, label: t(`general.agent.status.${PILL[status]}`), attrs: { 'data-mon-pill': '' } }"
      :kpis="kpis"
    >
      <template #strip>
        <SegmentedProgress tone="ink" :segments="segments" :label="t('general.agent.timeline')" />
      </template>
    </AgentHeader>

    <div :class="shell.card">
      <BlockBodyState v-if="state" :state="state" illustration="processing-filled-floor" :empty-title="t('general.agent.state.monitor.title')" :empty-text="t('general.agent.state.monitor.text')" @retry="emit('retry')" />
      <template v-else>
      <AgentEmptyLine v-if="steps.length === 0">{{
        t('general.agent.monitor.empty')
      }}</AgentEmptyLine>
      <BranchRail layout="rail">
        <ol :class="shell.list" :aria-label="t('general.agent.steps.label')" data-step-list="">
          <StepRow
            v-for="s in recent"
            :key="s.key"
            :data-step="s.key"
            :title="s.title"
            :meta="s.meta"
            :time="s.time"
            :status="s.status ?? 'done'"
          >
            <template #tile><Logo :name="s.app" appearance="tile" /></template>
          </StepRow>
        </ol>
      </BranchRail>
      </template>
    </div>
  </div>
</template>
