<script setup lang="ts">
import { computed } from 'vue';
import type { LogoName } from '@orvain/assets';
import { enGeneralAgent, enGeneralAgentState } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import BlockBodyState from '../../state/BlockBodyState/BlockBodyState.vue';
import type { BlockBodyStateName } from '../../state/BlockBodyState/BlockBodyState.vue';
import CanvasNode from '../../../CanvasNode/CanvasNode.vue';
import type { CanvasNodeState } from '../../../CanvasNode';
import FlowMark from '../FlowConnector/FlowMark.vue';
import FlowWell from '../FlowConnector/FlowWell.vue';
import FlowWire from '../FlowConnector/FlowWire.vue';
import styles from '@orvain/styles/components/blocks/canvas/FlowConnectorLite/FlowConnectorLite.module.css';

export type FlowConnectorLiteStepStatus = 'pending' | 'running' | 'done' | 'failed';

export interface FlowConnectorLiteStep {
  key: string;
  /** The app the step runs in (its tile), or `agent` for the Rising star. */
  app: LogoName | 'agent';
  /** The step's name ("Write the recap"). */
  title: string;
  /** Under the name ("Slack", "Figma · Launch v2"). */
  subtitle?: string;
  /** What the step holds or made, in the well ("Waits for the recap"). */
  body?: string;
  /** Default `pending`. */
  status?: FlowConnectorLiteStepStatus;
  /** The line under the well ("Reading", "0.9s"). Default the status word. */
  label?: string;
}

/**
 * FlowConnectorLite — the free version of FlowConnector: up to four step
 * cards, joined by wires. A wire runs dashed while data is
 * on its way and turns solid once the step before it is done; each card ticks
 * when its step is done. Side by side when there is room, stacked on a phone.
 *
 * The same cut as `<FlowConnector lite … />`; this is the implementation behind the free-pack export of FlowConnectorLite.
 */
export interface FlowConnectorLiteProps {
  /** The steps in order, left to right (three reads best). */
  steps: FlowConnectorLiteStep[];
  /** Swap the cards for a loading, empty or error state. No steps shows the empty one; `retry` fires on the error's Retry. */
  state?: BlockBodyStateName;
}

const props = defineProps<FlowConnectorLiteProps>();
const emit = defineEmits<{ retry: [] }>();
const t = useMessages(enGeneralAgent, enGeneralAgentState);
const st = computed<BlockBodyStateName | undefined>(() => props.state ?? (props.steps.length === 0 ? 'empty' : undefined));
const word = (s: FlowConnectorLiteStepStatus) =>
  s === 'pending' ? t('general.agent.flowWaiting') : t(`general.agent.status.${s}`);
const NODE_STATE: Record<FlowConnectorLiteStepStatus, CanvasNodeState> = { pending: 'idle', running: 'running', done: 'done', failed: 'failed' };
const count = computed(() => Math.max(1, props.steps.length));
</script>

<template>
  <div v-if="st" :class="styles.root">
    <BlockBodyState :state="st" preset="card" :empty-title="t('general.agentState.flow')" :empty-text="t('general.agentState.flowText')" @retry="emit('retry')" />
  </div>
  <div v-else :class="styles.root" :style="{ '--flw-count': count }">
    <ol :class="styles.cards" :aria-label="t('general.agent.flowLabel')">
      <li
        v-for="(s, i) in steps"
        :key="s.key"
        :class="styles.card"
        :data-status="s.status ?? 'pending'"
        :aria-current="s.status === 'running' ? 'step' : undefined"
      >
        <FlowWire v-if="i > 0" :state="steps[i - 1]?.status === 'done' ? 'solid' : 'dash'" :port-ids="[`${steps[i - 1]!.key}.out`, `${s.key}.in`]" />
        <CanvasNode
          :class="styles.node"
          :node-key="s.key"
          :x="0"
          :y="0"
          :style="{ width: 'auto' }"
          :title="s.title"
          :subtitle="s.subtitle"
          :state="NODE_STATE[s.status ?? 'pending']"
        >
          <template #mark>
            <FlowMark :agent="s.app === 'agent'" :state="s.status === 'running' ? 'thinking' : 'idle'" :logo="s.app === 'agent' ? undefined : s.app" ai-size="md" tile-size="lg" />
          </template>
          <FlowWell v-if="s.body != null" :class="styles.body">{{ s.body }}</FlowWell>
          <div :class="styles.state" role="status">{{ s.label ?? word(s.status ?? 'pending') }}</div>
        </CanvasNode>
      </li>
    </ol>
  </div>
</template>
