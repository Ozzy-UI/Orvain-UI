<script setup lang="ts">
import { ref } from 'vue';
import { iconCheck } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';

/** The form's confirmation: a green tick square, a title that takes focus and a line saying where the copy went. */
defineProps<{ title: string }>();
defineSlots<{ default?(): unknown; action?(): unknown }>();
const h = ref<HTMLElement | null>(null);
defineExpose({ focus: () => h.value?.focus() });
</script>

<template>
  <div :class="styles.ok">
    <div :class="styles.okHead">
      <span :class="styles.okSq" aria-hidden="true"><IconBase :icon="iconCheck" :size="18" :stroke-width="2.2" /></span>
      <div :class="styles.okText">
        <h4 ref="h" tabindex="-1">{{ title }}</h4>
        <p><slot /></p>
      </div>
    </div>
    <slot name="action" />
  </div>
</template>
