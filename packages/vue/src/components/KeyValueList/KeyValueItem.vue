<script setup lang="ts">
import type { IconSource } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/KeyValueList/KeyValueList.module.css';

export interface KeyValueItemProps {
  /** The label (the `<dt>`). For rich content (an icon and text) use the `label` slot. */
  label?: string | undefined;
  /** Glyph before the label (14 px, in `--key-value-icon-color`). */
  icon?: IconSource | undefined;
}

withDefaults(defineProps<KeyValueItemProps>(), {
  label: undefined,
  icon: undefined,
});

defineSlots<{
  /** The value (the `<dd>`); mirrors React `children`. */
  default?(): unknown;
  /** Rich label content; replaces the `label` prop. */
  label?(): unknown;
}>();
</script>

<!-- KeyValueItem — one pair of a KeyValueList: a <div> holding the <dt> label and the <dd> value. -->
<template>
  <div :class="styles.item">
    <dt :class="[styles.label, icon != null && styles.withIcon]">
      <IconBase v-if="icon != null" :icon="icon" :size="14" :class="styles.icon" />
      <slot name="label">{{ label }}</slot>
    </dt>
    <dd :class="styles.value"><slot /></dd>
  </div>
</template>
