<script setup lang="ts">
import BrandMark from './BrandMark.vue';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** The brand mark with its name: the one lockup the bar's link and the phone sheet's header share. */
defineProps<{ /** The app bar's store name and the line under it; without it the brand's own name. */ app?: { name: string; sub: string } | undefined }>();
const env = useNavbarEnv();
</script>

<template>
  <BrandMark />
  <span v-if="app" :class="styles.bt">
    <b>{{ app.name }}</b>{{ ' ' }}
    <span :class="styles.sub">{{ app.sub }}</span>
  </span>
  <b v-else>{{ env.content.brand.name }}</b>
</template>
