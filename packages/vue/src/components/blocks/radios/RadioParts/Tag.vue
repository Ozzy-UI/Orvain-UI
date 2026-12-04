<script setup lang="ts">
import Badge from '../../../Badge/Badge.vue';

/** A tag of the radio blocks: a 2xs soft pill Badge. */
withDefaults(defineProps<{ tone?: 'new' | 'ent' | 'ok' | 'plain'; label: string }>(), { tone: 'plain' });
const INTENT = { new: 'brand', ent: 'purple', ok: 'success', plain: 'neutral' } as const;
</script>

<template>
  <Badge appearance="soft" :intent="INTENT[tone]" size="2xs" pill :label="label" />
</template>
