<script setup lang="ts">
import { computed, isVNode, type VNode } from 'vue';
import type { LogoName } from '@orvain/assets';
import AiMark from '../../../AiMark/AiMark.vue';
import type { AiMarkState, AiMarkTint } from '../../../AiMark/AiMark.vue';
import Logo from '../../../Asset/Logo.vue';
import Fold from '../../../Fold/Fold.vue';
import KeyValueList from '../../../KeyValueList/KeyValueList.vue';
import KeyValueItem from '../../../KeyValueList/KeyValueItem.vue';
import Text from '../../../Text/Text.vue';
import AgentPill from './AgentPill.vue';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

/** One big light numeral in the header: its value, an optional unit ("/6"), its label. */
export interface AgentHeaderKpi {
  key: string;
  /** The figure, in tabular figures: text, a number, or a VNode (`h(AnimatedNumber, { value })`). */
  value: string | number | VNode;
  /** A smaller, muted tail after the value ("/6", "%"). */
  unit?: string;
  label: string;
  /** `waiting` colours the figure amber, `muted` greys it. */
  tone?: 'waiting' | 'muted';
}

/** The run pill: its state and words. `attrs` land on the pill (a `data-*`, a `role`). */
export interface AgentHeaderPillSpec {
  /** `running`, `waiting`, `failed`, `done` or `clock` (see AgentPill). */
  tone: string;
  label: string;
  attrs?: Record<string, unknown>;
}

/** "Working in" tiles: a label and the apps at work. `attrs` land on the tile row. */
export interface AgentHeaderNow {
  label: string;
  apps: LogoName[];
  attrs?: Record<string, unknown>;
}

/**
 * The ink header of an agent block: a round AiMark, title and subtitle, a soft pill and
 * actions in the top row; then the big light numerals with the apps at work, extra rows
 * (default slot) and a progress strip, which fold away with `folded`. No glow, no ring: a
 * flat ink surface. Every agent block's header fits it with no header CSS of its own. Internal.
 *
 * @example
 * <AgentHeader
 *   :mark="{ state: 'thinking' }" title="Launch run" subtitle="Writing the pricing page" tone="running"
 *   :pill="{ tone: 'running', label: 'Running' }" :folded="folded"
 *   :kpis="[{ key: 'cost', value: '$2.40', label: 'Spent' }, { key: 'steps', value: 3, unit: '/6', label: 'Steps' }]"
 *   :now="{ label: 'Working in', apps: ['notion'] }"
 * >
 *   <template #actions><AgentFoldToggle :folded="folded" @toggle="toggle" /></template>
 *   <template #strip><SegmentedProgress tone="ink" :segments="segments" /></template>
 * </AgentHeader>
 */
const props = defineProps<{
  /** The default round AiMark: `{ state, tint }`. For another mark (a Logo tile, an Avatar) use the `mark` slot. */
  mark?: { state?: AiMarkState; tint?: AiMarkTint };
  /** Also the `title` slot. */
  title?: string;
  /** Also the `subtitle` slot. */
  subtitle?: string;
  /** `waiting` or `failed` colours the subtitle. */
  subtitleTone?: string;
  /** The run state of the block (`running`, `waiting`, `paused`, `done`, `idle`, `failed`); set as `data-tone` on the header. */
  tone?: string;
  /** The run pill: `{ tone, label, attrs? }`. Your own pill: the `pill` slot. The default pill has `role="status"` (not the `clock` one). */
  pill?: AgentHeaderPillSpec;
  /** The big light numerals under the top row. */
  kpis?: AgentHeaderKpi[];
  /** The apps at work, on the right of the numerals. */
  now?: AgentHeaderNow;
  /** Folded: the numerals, default slot and strip close in place; only the top row stays. */
  folded?: boolean;
  /** The block is loading or failed: only the title and the actions stay, no subtitle, pill or figures. */
  blank?: boolean;
}>();
defineSlots<{
  /** In place of the default AiMark. */
  mark?(): unknown;
  /** In place of the `pill` spec. */
  pill?(): unknown;
  /** After the pill: the fold toggle (AgentFoldToggle), a SegmentedControl, buttons. */
  actions?(): unknown;
  /** Text in place of `title`. */
  title?(): unknown;
  /** Text in place of `subtitle`. */
  subtitle?(): unknown;
  /** Extra rows under the numerals, above the strip. */
  default?(): unknown;
  /** The progress strip at the bottom (a SegmentedProgress `tone="ink"`). */
  strip?(): unknown;
}>();
/** Draws a VNode value in place (a stable functional component, so it patches rather than remounts). */
const Render = (p: { v: VNode }) => p.v;
const hasKpis = computed(() => (props.kpis?.length ?? 0) > 0 || props.now != null);
</script>

<template>
  <div :class="shell.header" :data-tone="tone" :data-folded="folded ? '' : undefined">
    <div :class="shell.top">
      <slot name="mark"><AiMark appearance="star" size="md" shape="round" :state="mark?.state ?? 'idle'" :tint="mark?.tint" /></slot>
      <div :class="shell.titles">
        <Text as="span" :size="14" weight="semiBold" leading="inherit" tone="inherit" family="inherit" truncate :class="shell.title"><slot name="title">{{ title }}</slot></Text>
        <Text v-if="!blank && (subtitle != null || $slots.subtitle)" as="span" :size="12" weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate :class="shell.sub" :data-tone="subtitleTone"><slot name="subtitle">{{ subtitle }}</slot></Text>
      </div>
      <slot v-if="!blank" name="pill">
        <AgentPill v-if="pill" :tone="pill.tone" :role="pill.tone === 'clock' ? undefined : 'status'" v-bind="pill.attrs">{{ pill.label }}</AgentPill>
      </slot>
      <slot name="actions" />
    </div>
    <Fold v-if="!blank && (hasKpis || $slots.default || $slots.strip)" :open="!folded" fade>
      <div v-if="hasKpis" :class="shell.kpis">
        <KeyValueList v-if="kpis?.length" :class="shell.kpiList" size="xl" value-first>
          <KeyValueItem v-for="k in kpis" :key="k.key" :label="k.label" :data-tone="k.tone">
            <Render v-if="isVNode(k.value)" :v="k.value" /><template v-else>{{ k.value }}</template><span v-if="k.unit != null" :class="shell.kpiUnit">{{ k.unit }}</span>
          </KeyValueItem>
        </KeyValueList>
        <div v-if="now" :class="shell.now">
          <Text as="span" :size="12" weight="inherit" leading="inherit" tone="inherit" family="inherit" :class="shell.nowLabel">{{ now.label }}</Text>
          <span :class="shell.nowTiles" :data-tone="tone" v-bind="now.attrs">
            <Logo v-for="a in now.apps" :key="a" :name="a" appearance="tile" tile-size="sm" />
          </span>
        </div>
      </div>
      <slot />
      <div v-if="$slots.strip" :class="shell.strip"><slot name="strip" /></div>
    </Fold>
  </div>
</template>
