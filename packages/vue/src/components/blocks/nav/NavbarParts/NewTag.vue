<script setup lang="ts">
import Badge, { type BadgeIntent } from '../../../Badge/Badge.vue';

/** The "New" tag: a soft Badge. */
const props = defineProps<{ tone?: 'ok' | 'mute' | undefined }>();
defineSlots<{ default?(): unknown }>();
const INTENT: Record<'ok' | 'mute', BadgeIntent> = { ok: 'success', mute: 'neutral' };
</script>

<template>
  <Badge appearance="soft" :intent="props.tone ? INTENT[props.tone] : 'neutral'" size="2xs" pill><slot /></Badge>
</template>
