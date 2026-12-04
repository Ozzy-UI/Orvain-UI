<script setup lang="ts">
import Text from '../../../Text/Text.vue';
import StatusIcon from '../../../StatusIcon/StatusIcon.vue';
import shell from '@orvain/styles/components/blocks/agent/AgentShell.module.css';

/** The one calm line a block shows in place of its list when it has nothing to list yet. Internal. */
withDefaults(
  defineProps<{
    /** `pending` (default): nothing has started yet. `done`: nothing is left to look at. */
    status?: 'pending' | 'done';
    /** Outside a card: no side padding, a narrower icon column. */
    flush?: boolean;
  }>(),
  { status: 'pending', flush: false },
);
defineSlots<{ /** The line's text. */ default(): unknown }>();
</script>

<template>
  <Text :size="12" weight="inherit" :leading="18" tone="inherit" family="inherit" :class="shell.emptyLine" :data-flush="flush ? '' : undefined">
    <span :class="shell.emptyIcon"><StatusIcon :status="status" aria-hidden="true" /></span>
    <span><slot /></span>
  </Text>
</template>
