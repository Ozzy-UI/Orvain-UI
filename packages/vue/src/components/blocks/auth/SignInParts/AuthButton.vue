<script setup lang="ts">
import { computed, ref } from 'vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import { styles } from './shell';

/** The card's button: a 44px rounded rect that stays focusable while busy (aria-busy), with a spinner and the busy label. */
const props = withDefaults(defineProps<{ busy?: boolean; busyLabel?: string | undefined; secondary?: boolean; type?: 'submit' | 'button' }>(), { busy: false, secondary: false, type: 'button' });
const emit = defineEmits<{ click: [] }>();
defineSlots<{ default(): unknown }>();
const btn = ref<{ $el: HTMLButtonElement } | null>(null);
const el = computed(() => btn.value?.$el ?? null);
defineExpose({ focus: () => el.value?.focus() });
</script>

<template>
  <FlatButton ref="btn" :type="props.type" :variant="props.secondary ? 'soft' : 'primary'" intent="neutral" size="44" :left-icon="false" :right-icon="false" :loading="props.busy" :class="styles.authBtn" @click="emit('click')">
    <template v-if="props.busy">{{ props.busyLabel }}</template>
    <slot v-else />
  </FlatButton>
</template>
