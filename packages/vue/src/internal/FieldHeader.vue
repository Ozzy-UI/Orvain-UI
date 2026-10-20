<script setup lang="ts">
import IconBase from '../components/Icon/IconBase.vue';
import { iconInfoCircle } from '@orvain/icons';
import type { IconProps } from '../components/Icon/Icon.vue';
import styles from '@orvain/styles/internal/FieldHeader.module.css';

/** Figma "Field Header Label [1.0]" for the premium Text Input fields. */
withDefaults(
  defineProps<{
    label: string;
    htmlFor: string;
    required?: boolean;
    optional?: boolean;
    showLabelInfo?: boolean;
    /** Figma "Field Header Label [1.0]" Fancy Button = Yes: the info-circle is drawn in Neutrals/Content/Primary instead of the faint default. Default `false`. */
    labelInfoFancy?: boolean;
    hint?: string;
    hintId: string;
    iconProps?: Partial<IconProps>;
  }>(),
  { required: false, optional: true, showLabelInfo: true, labelInfoFancy: false },
);
</script>

<template>
  <div :class="styles.header">
    <div :class="styles.headerRow">
      <!-- "(Optional)" sits inside the label so it is part of the input's accessible name. -->
      <label :for="htmlFor" :class="styles.title"
        >{{ label }}<span v-if="!required && optional" :class="styles.optional">(Optional)</span></label
      >
      <span v-if="required" :class="styles.required" aria-hidden="true">*</span>
      <span v-if="showLabelInfo" :class="[styles.headerInfo, labelInfoFancy && styles.headerInfoFancy]" aria-hidden="true">
        <IconBase :icon="iconInfoCircle" :size="16" v-bind="iconProps ?? {}" />
      </span>
    </div>
    <p v-if="hint" :id="hintId" :class="styles.hint">{{ hint }}</p>
  </div>
</template>
