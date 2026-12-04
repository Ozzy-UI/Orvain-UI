<script setup lang="ts">
import { computed, onMounted, onUpdated, ref } from 'vue';
import { AgentMonitorMotion, enGeneralAgent, formatRunClock, formatCost } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import { useMessages } from '../../../../internal/useMessages';
import AiMark from '../../../AiMark/AiMark.vue';
import type { AiMarkState } from '../../../AiMark/AiMark.vue';
import AnimatedNumber from '../../../AnimatedNumber/AnimatedNumber.vue';
import Logo from '../../../Asset/Logo.vue';
import BranchRail from '../../../BranchRail/BranchRail.vue';
import SegmentedProgress from '../../../SegmentedProgress/SegmentedProgress.vue';
import type { SegmentedProgressSegment } from '../../../SegmentedProgress/SegmentedProgress.vue';
import StepRow from '../../../StepRow/StepRow.vue';
import AgentEmptyLine from '../AgentShellParts/AgentEmptyLine.vue';
import AgentPill from '../AgentShellParts/AgentPill.vue';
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
 * @deprecated Use the `lite` option of AgentMonitor: `<AgentMonitor lite … />` shows this same cut. AgentMonitorLite stays so the free package, the website and existing code keep working.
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
}

const props = withDefaults(defineProps<AgentMonitorLiteProps>(), {
  status: 'running',
  formatSpent: formatCost,
  shown: 3,
});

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
const recent = computed(() => props.steps.slice(-Math.max(1, props.shown)).reverse());

// rows grow in, badges pop, the pill's label swaps in place
const root = ref<HTMLDivElement | null>(null);
const motion = new AgentMonitorMotion();
const syncMotion = () => motion.sync(root.value, { status: props.status, now: '', next: '' });
onMounted(syncMotion);
onUpdated(syncMotion);
</script>

<template>
  <div ref="root" :class="shell.tray" data-agent-block="" :data-status="status">
    <div :class="shell.header" :data-tone="status">
      <div :class="shell.top">
        <AiMark appearance="star" size="md" :state="STAR[status]" />
        <div :class="shell.titles">
          <span :class="shell.title">{{ title }}</span>
          <span v-if="subtitle != null" :class="shell.sub">{{ subtitle }}</span>
        </div>
        <AgentPill :tone="status" role="status" data-mon-pill="">{{
          t(`general.agent.status.${PILL[status]}`)
        }}</AgentPill>
      </div>
      <div :class="shell.kpis">
        <div :class="shell.kpi">
          <span :class="shell.kpiValue">{{ formatRunClock(elapsed) }}</span>
          <span :class="shell.kpiLabel">{{ t('general.agent.elapsed') }}</span>
        </div>
        <div :class="shell.kpi">
          <AnimatedNumber
            :class="shell.kpiValue"
            :value="spent"
            :format="formatSpent"
            :duration="700"
          />
          <span :class="shell.kpiLabel">{{ t('general.agent.spent') }}</span>
        </div>
        <div :class="shell.kpi">
          <span :class="shell.kpiValue"
            ><AnimatedNumber :value="doneCount" :duration="700" /><span :class="shell.kpiUnit"
              >/{{ total }}</span
            ></span
          >
          <span :class="shell.kpiLabel">{{ t('general.agent.steps') }}</span>
        </div>
      </div>
      <div :class="shell.strip">
        <SegmentedProgress tone="ink" :segments="segments" :label="t('general.agent.timeline')" />
      </div>
    </div>

    <div :class="shell.card">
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
    </div>
  </div>
</template>
