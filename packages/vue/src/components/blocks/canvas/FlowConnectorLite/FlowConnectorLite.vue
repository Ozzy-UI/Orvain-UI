<script setup lang="ts">
import Text from '../../../Text/Text.vue';
import { computed } from 'vue';
import type { LogoName } from '@orvain/assets';
import { enGeneralAgent } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import AiMark from '../../../AiMark/AiMark.vue';
import Logo from '../../../Asset/Logo.vue';
import StatusIcon from '../../../StatusIcon/StatusIcon.vue';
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
 * cards on a dotted ground, joined by wires. A wire runs dashed while data is
 * on its way and turns solid once the step before it is done; each card ticks
 * when its step is done. Side by side when there is room, stacked on a phone.
 *
 * @deprecated Use the `lite` option of FlowConnector: `<FlowConnector lite … />` shows this same cut. FlowConnectorLite stays so the free package, the website and existing code keep working.
 */
export interface FlowConnectorLiteProps {
  /** The steps in order, left to right (three reads best). */
  steps: FlowConnectorLiteStep[];
}

const props = defineProps<FlowConnectorLiteProps>();
const t = useMessages(enGeneralAgent);
const word = (s: FlowConnectorLiteStepStatus) =>
  s === 'pending' ? t('general.agent.flowWaiting') : t(`general.agent.status.${s}`);
const count = computed(() => Math.max(1, props.steps.length));
</script>

<template>
  <div :class="styles.root" :style="{ '--flw-count': count }">
    <ol :class="styles.cards" :aria-label="t('general.agent.flowLabel')">
      <li
        v-for="(s, i) in steps"
        :key="s.key"
        :class="styles.card"
        :data-status="s.status ?? 'pending'"
        :aria-current="s.status === 'running' ? 'step' : undefined"
      >
        <span
          v-if="i > 0"
          :class="styles.wire"
          :data-state="steps[i - 1]?.status === 'done' ? 'solid' : 'dash'"
          aria-hidden="true"
        />
        <div :class="styles.head">
          <AiMark
            v-if="s.app === 'agent'"
            appearance="star"
            size="md"
            :state="s.status === 'running' ? 'thinking' : 'idle'"
          />
          <Logo v-else :name="s.app" appearance="tile" tile-size="lg" />
          <div :class="styles.titles">
            <Text as="span" :size="14" weight="medium" leading="tight" tone="inherit" family="inherit" :class="styles.title">{{ s.title }}</Text>
            <Text v-if="s.subtitle != null" as="span" :size="12" weight="inherit" leading="inherit" tone="inherit" family="inherit" :class="styles.sub">{{ s.subtitle }}</Text>
          </div>
        </div>
        <div v-if="s.body != null" :class="styles.body">{{ s.body }}</div>
        <div :class="styles.state" role="status">
          <StatusIcon :status="s.status ?? 'pending'" aria-hidden="true" />
          <span>{{ s.label ?? word(s.status ?? 'pending') }}</span>
        </div>
      </li>
    </ol>
  </div>
</template>
