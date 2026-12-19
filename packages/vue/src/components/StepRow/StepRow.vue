<script setup lang="ts">
import { computed, getCurrentInstance, useSlots } from 'vue';
import { clsx } from 'clsx';
import ChatMessage from '../ChatMessage/ChatMessage.vue';
import StatusIcon from '../StatusIcon/StatusIcon.vue';
import styles from '@orvain/styles/components/StepRow/StepRow.module.css';

/** Where the step is (`waiting` means it needs you), or a finding's severity. */
export type StepRowStatus = 'pending' | 'running' | 'waiting' | 'done' | 'failed' | 'paused' | 'skipped' | 'critical' | 'warning' | 'note';

/**
 * StepRow — one step an agent took, on a rail: its app tile (the `tile` slot)
 * with a StatusIcon outline that traces the step while it runs and a badge
 * once it is done, failed or waiting; the label and what it touched; its time
 * on the right. The default slot opens below in place. Listening to `toggle`
 * makes the label a button. `size="sm"` is a sub-step on the branch of the
 * step at work. Used by Agent monitor, Agent checkpoints and Agent trail.
 */
export interface StepRowProps {
  /** Present tense while it works ("Drafting the release notes"), past once done. */
  title: string;
  /** What it touched ("Releases / v3.2.0 · 4 sections, 412 words"). */
  meta?: string;
  /** Its time on the right ("11.4s", or the live clock). */
  time?: string;
  /** Default `done`. */
  status?: StepRowStatus;
  /** While running: how far along, 0 to 1. The tile's outline traces it. */
  progress?: number;
  /** A caret after the title, while it is being written. */
  typing?: boolean;
  /** Opens the slot below in place. */
  open?: boolean;
  /** Draws the row as pointed at (from a linked strip segment). */
  lit?: boolean;
  /** `note`: a person's note on the agent's rail (Agent steering). The tile
   *  is their Avatar, without a StatusIcon; the title sits in the soft chat
   *  bubble, dashed while `pending` (it waits for the step at work); `meta`
   *  is its status line. What it dropped or stopped opens below. Default `step`. */
  kind?: 'step' | 'note';
  /** `compact`: one line, centred, as a checkpoint. Default `default`. */
  density?: 'default' | 'compact';
  /** `sm`: a sub-step under a step at work, a 16px StatusIcon for a node and
   *  one 13px line, its receipt in the `aside` slot. Default `md`. */
  size?: 'md' | 'sm';
  /** The tile's size: `md` 30px (default) or `sm` 24px (a compact trail). */
  tileSize?: 'md' | 'sm';
  /** Draws the tile's ring dashed and shows it before the step starts: a step that is ahead and asks first. */
  dashed?: boolean;
  /** Rings the tile: the checkpoint you are on. */
  current?: boolean;
  /** Fades the row: a step a rewind would fold away. */
  dimmed?: boolean;
  /** No check badge once done (a checkpoint list, where every row is done). */
  quiet?: boolean;
  /** BranchRail: the tile's `data-rail-node` id. `null` keeps the row off the rail. */
  railNode?: string | null;
  /** BranchRail: hangs this node off that node (a sub-step off its step). */
  railParent?: string;
  /** `li` (default, inside a list) or `div`. */
  as?: 'li' | 'div';
}

withDefaults(defineProps<StepRowProps>(), { status: 'done', as: 'li', kind: 'step', density: 'default', size: 'md', tileSize: 'md' });
const emit = defineEmits<{ toggle: [] }>();
defineSlots<{
  /** The app at work: a `Logo appearance="tile"` (or an AiMark star). A
   *  `size="sm"` sub-step has none: its StatusIcon is the node. */
  tile?(): unknown;
  /** Title content, in place of `title`. */
  title?(): unknown;
  /** Meta content, in place of `meta`. */
  meta?(): unknown;
  /** Between the label and the time: a file chip, a figure. */
  aside?(): unknown;
  /** Shown in place of the time on hover and focus (Rewind). */
  action?(): unknown;
  /** What opens below: an ApprovalPanel, a failure, the step's details. */
  default?(): unknown;
}>();
const slots = useSlots();
const instance = getCurrentInstance();
const clickable = computed(() => !!instance?.vnode.props?.onToggle);
</script>

<template>
  <component
    :is="as"
    :class="styles.root"
    :data-status="status"
    :data-open="open ? '' : undefined"
    :data-lit="lit ? '' : undefined"
    :data-clickable="clickable ? '' : undefined"
    :data-density="density"
    :data-kind="kind === 'note' ? 'note' : undefined"
    :data-size="size === 'sm' ? 'sm' : undefined"
    :data-tile="size !== 'sm' && tileSize === 'sm' ? 'sm' : undefined"
    :data-current="current ? '' : undefined"
    :data-dimmed="dimmed ? '' : undefined"
  >
    <span :class="styles.node" :data-rail-node="railNode === null ? undefined : (railNode ?? '')" :data-rail-parent="railParent || undefined">
      <StatusIcon v-if="size === 'sm'" :status="status" aria-hidden="true" />
      <slot v-else-if="kind === 'note' || (quiet && status === 'done')" name="tile" />
      <StatusIcon
        v-else
        appearance="outline"
        :status="status"
        :progress="progress"
        :dashed="dashed"
        :tile-size="tileSize === 'sm' ? 24 : undefined"
        :tile-radius="tileSize === 'sm' ? 7.5 : undefined"
      >
        <slot name="tile" />
      </StatusIcon>
    </span>
    <component
      :is="clickable ? 'button' : 'div'"
      :type="clickable ? 'button' : undefined"
      :class="styles.main"
      :aria-expanded="clickable ? !!open : undefined"
      @click="clickable && emit('toggle')"
    >
      <ChatMessage v-if="kind === 'note'" size="sm" :status="status === 'pending' ? 'sending' : 'sent'" :class="styles.noteBubble"><slot name="title">{{ title }}</slot></ChatMessage>
      <span v-else :class="clsx(styles.title, typing && styles.typing)"><slot name="title">{{ title }}</slot></span>
      <span v-if="meta != null || slots.meta" :class="styles.meta"><slot name="meta">{{ meta }}</slot></span>
    </component>
    <span :class="styles.end">
      <slot name="aside" />
      <span v-if="time != null || slots.action" :class="styles.endSlot">
        <span v-if="time != null" :class="styles.time">{{ time }}</span>
        <span v-if="slots.action" :class="styles.action"><slot name="action" /></span>
      </span>
    </span>
    <div v-if="slots.default" :class="styles.extra">
      <div :class="styles.extraInner">
        <div :class="styles.panel"><slot /></div>
      </div>
    </div>
  </component>
</template>
