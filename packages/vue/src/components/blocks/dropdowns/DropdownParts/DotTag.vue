<script setup lang="ts">
import Badge from '../../../Badge/Badge.vue';
import type { BadgeIntent } from '../../../Badge';

/** A tag: a word in a soft Badge pill (no dot). Kept as the name the dropdown blocks already use. */
const props = withDefaults(defineProps<{ tint?: string }>(), { tint: '' });
const INTENT: Record<string, BadgeIntent> = { acc: 'brand', b: 'brand', ok: 'success', or: 'warning' };
defineSlots<{ default(): unknown }>();
</script>

<template>
  <Badge size="2xs" pill appearance="soft" :intent="INTENT[props.tint] ?? 'neutral'"><slot /></Badge>
</template>
