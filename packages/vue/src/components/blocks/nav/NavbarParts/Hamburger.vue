<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import { iconCancel01, iconMenu } from '@orvain/icons';
import IconButton from '../../../IconButton/IconButton.vue';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** The menu button: an Icon Button whose glyph turns into a cross while the sheet is open. */
defineProps<{ expanded: boolean; label: string; controls?: string | undefined }>();
const emit = defineEmits<{ click: [] }>();
const control = ref<InstanceType<typeof IconButton> | null>(null);
const button = computed(() => (control.value?.$el as HTMLButtonElement | undefined) ?? null);
defineExpose({ button });
</script>

<template>
  <IconButton ref="control" :size="40" shape="round" :icon="expanded ? iconCancel01 : iconMenu" :class="clsx(styles.nbIb, styles.nf, styles.onlyN)" data-hamburger :aria-expanded="expanded" :aria-controls="controls" :aria-label="label" @click="emit('click')" />
</template>
