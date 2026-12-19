<script setup lang="ts">
import Badge, { type BadgeIntent } from '../../../Badge/Badge.vue';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

/**
 * The run pill in an agent block's ink header: a soft, round Badge with no dot.
 * It sits on a dark island (`data-theme="dark"`), so the soft fills and labels read on the
 * ink surface in light and dark mode. Internal.
 *
 * @example <AgentPill tone="waiting">Needs you</AgentPill>
 */
defineProps<{
  /** The run state it shows: `running` (neutral), `waiting` (warning), `failed` (error), `done` (success) or `clock` (a time, neutral); anything else is neutral. */
  tone: string;
}>();
defineSlots<{ /** The pill's text. */ default(): unknown }>();

const INTENT: Record<string, BadgeIntent> = { waiting: 'warning', failed: 'error', done: 'success' };
</script>

<template>
  <Badge appearance="soft" pill :intent="INTENT[tone] ?? 'neutral'" :class="shell.pill" data-theme="dark" :data-tone="tone">
    <slot />
  </Badge>
</template>
