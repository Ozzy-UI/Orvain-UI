<script setup lang="ts">
import { computed } from 'vue';
import { uploadSplitName } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/upload/UploadParts/UploadParts.module.css';

/** A file name: the stem truncates, the extension always shows. Internal. */
const props = defineProps<{ name: string }>();
const parts = computed(() => uploadSplitName(props.name));
</script>

<template>
  <span :class="styles.fn" :title="props.name"><span :class="styles.fnStem">{{ parts[0] }}</span><span :class="styles.fnExt">{{ parts[1] }}</span></span>
</template>
