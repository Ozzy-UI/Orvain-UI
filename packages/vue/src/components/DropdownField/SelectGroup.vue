<script setup lang="ts">
import { useId } from 'vue';
import styles from '@orvain/styles/components/DropdownField/DropdownField.module.css';

export interface SelectGroupProps {
  /** Group header text (Figma "Dropdown Items [1.0]" section label). */
  label: string;
}

defineProps<SelectGroupProps>();
defineSlots<{
  /** `<SelectOption>` rows belonging to this group. */
  default?(): unknown;
}>();

const headerId = `${useId()}-group`;
</script>

<!-- listbox > group > option, labelled by the header, so screen readers announce the group. -->
<template>
  <li role="presentation" :class="styles.groupWrapper">
    <span :id="headerId" :class="styles.groupLabel">{{ label }}</span>
    <ul role="group" :aria-labelledby="headerId" :class="styles.groupList">
      <slot />
    </ul>
  </li>
</template>
