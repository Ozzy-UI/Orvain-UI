<script setup lang="ts">
import { computed } from 'vue';
import type { IconDefinition } from '@orvain/icons';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';

/** The upload blocks' pill button: ink primary, grey secondary, ghost, danger. Internal. */
const props = withDefaults(defineProps<{ tone?: 'ink' | 'sec' | 'ghost' | 'danger'; size?: 'md' | 'sm'; icon?: IconDefinition }>(), { tone: 'sec', size: 'md', icon: undefined });
defineSlots<{ default?(): unknown }>();
const variant = computed(() => (props.tone === 'ink' || props.tone === 'danger' ? 'primary' : props.tone === 'ghost' ? 'tertiary' : 'soft'));
</script>

<template>
  <FlatButton :variant="variant" :intent="props.tone === 'danger' ? 'error' : 'neutral'" :size="props.size === 'sm' ? 'xs' : 'xsm'" pill :left-icon="false" :right-icon="false">
    <template v-if="props.icon" #swapLeftIcon><IconBase :icon="props.icon" :size="16" /></template>
    <slot />
  </FlatButton>
</template>
