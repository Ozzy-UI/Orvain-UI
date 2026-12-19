<script setup lang="ts">
import styles from '@orvain/styles/components/StepConnector/StepConnector.module.css';

export type StepConnectorOrientation = 'horizontal' | 'vertical';

export interface StepConnectorProps {
  /** `horizontal` joins bullets in a row, `vertical` in a column. Default `horizontal`. */
  orientation?: StepConnectorOrientation;
}

withDefaults(defineProps<StepConnectorProps>(), { orientation: 'horizontal' });
</script>

<!--
  The grey hairline between two step bullets. The layout places it (it grows in a flex row and
  stretches in a flex column); it is decorative and hidden from assistive tech.
-->
<template>
  <span :class="[styles.root, styles[orientation]]" :data-orientation="orientation" aria-hidden="true" />
</template>
