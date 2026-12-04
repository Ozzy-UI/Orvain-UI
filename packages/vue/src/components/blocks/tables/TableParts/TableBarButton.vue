<script setup lang="ts">
import type { IconSource } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';

/** A button of the selection bar. Internal to the table blocks. */
const props = defineProps<{ icon: IconSource; label: string; primary?: boolean; done?: boolean; menu?: boolean; expanded?: boolean }>();
const emit = defineEmits<{ press: [el: HTMLButtonElement] }>();
</script>

<template>
  <FlatButton
    :variant="props.done || props.primary ? 'primary' : 'tertiary'"
    :intent="props.done ? 'success' : 'inverseOnDark'"
    size="xs"
    pill
    :left-icon="false"
    :right-icon="false"
    :aria-haspopup="props.menu ? 'menu' : undefined"
    :aria-expanded="props.menu ? !!props.expanded : undefined"
    @click="emit('press', $event.currentTarget as HTMLButtonElement)"
  >
    <template #swapLeftIcon><IconBase :icon="props.icon" :size="15" /></template>
    {{ props.label }}
  </FlatButton>
</template>
