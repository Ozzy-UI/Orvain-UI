<script setup lang="ts">
import ContentDivider from '../../../ContentDivider/ContentDivider.vue';
import { styles, useT } from './shell';

const t = useT();
</script>

<template>
  <ContentDivider type="centerLabelDivider" :class="styles.or">{{ t('data.signIn.or') }}</ContentDivider>
</template>
