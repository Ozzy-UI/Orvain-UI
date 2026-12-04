<script setup lang="ts">
import Badge, { type BadgeIntent } from '../../../Badge/Badge.vue';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

/** The run pill in an agent block's ink header: the on-dark Badge with a status dot. Internal. */
defineProps<{
  /** The run state it shows: `running` (warm dot), `waiting` (amber), `failed`, `done`, `clock` (a time, no dot); anything else is a quiet grey dot. */
  tone: string;
}>();
defineSlots<{ /** The pill's text. */ default(): unknown }>();

const INTENT: Record<string, BadgeIntent> = { waiting: 'warning', failed: 'error', done: 'black' };
</script>

<template>
  <Badge
    appearance="onDark"
    :intent="INTENT[tone] ?? 'neutral'"
    :status-dot="tone !== 'clock'"
    :dot-color="tone === 'running' ? 'var(--orvain-agent-accent-default)' : undefined"
    :class="shell.pill"
    :data-tone="tone"
  >
    <slot />
  </Badge>
</template>
