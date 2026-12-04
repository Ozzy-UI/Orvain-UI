<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { clsx } from 'clsx';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';

/** A submit button that works in place: it holds its width, shows a spinner and keeps its label, and stays focusable (aria-busy, not disabled). */
const props = withDefaults(defineProps<{ busy?: boolean; busyLabel?: string; type?: 'submit' | 'button'; secondary?: boolean }>(), { busy: false, type: 'submit', secondary: false });
const emit = defineEmits<{ click: [] }>();
defineSlots<{ default?(): unknown; trailing?(): unknown; leading?(): unknown }>();
const btn = ref<InstanceType<typeof FlatButton> | null>(null);
const el = computed(() => (btn.value?.$el as HTMLButtonElement | undefined) ?? null);
watch(
  () => props.busy,
  async (b) => {
    const node = el.value;
    if (!node) return;
    if (b) node.style.width = `${node.offsetWidth}px`;
    else {
      await nextTick();
      node.style.width = '';
    }
  },
  { flush: 'pre' },
);
function onClick() {
  emit('click');
}
</script>

<template>
  <FlatButton ref="btn" :type="props.type" :variant="props.secondary ? 'soft' : 'primary'" intent="neutral" :size="'44'" pill :left-icon="!!$slots.leading" :right-icon="!!$slots.trailing && !props.busy" :loading="props.busy" :class="clsx(!props.secondary && styles.send)" @click="onClick">
    <slot />
    <template v-if="$slots.leading" #swapLeftIcon><slot name="leading" /></template>
    <template v-if="$slots.trailing && !props.busy" #swapRightIcon><slot name="trailing" /></template>
  </FlatButton>
</template>
