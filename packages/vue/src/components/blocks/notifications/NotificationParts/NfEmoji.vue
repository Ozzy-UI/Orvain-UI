<script setup lang="ts">
import { computed } from 'vue';
import Asset from '../../../Asset/Asset.vue';
import { REACTIONS } from '../../textareas/TaggingThreadBlock/reactions';

/** The design system's emoji of a reaction. Internal to the notifications blocks. */
const props = withDefaults(defineProps<{ id: string; size?: number }>(), { size: 16 });
const def = computed(() => REACTIONS.find((r) => r.id === props.id));
</script>

<template>
  <Asset v-if="def" :asset="def.asset" :size="props.size" />
</template>
