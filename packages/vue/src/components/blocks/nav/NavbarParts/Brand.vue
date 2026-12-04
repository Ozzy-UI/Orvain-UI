<script setup lang="ts">
import { clsx } from 'clsx';
import BrandMark from './BrandMark.vue';
import { useNavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** Brand mark and name; a link home. */
defineProps<{ label: string; /** The app bar's store name and the line under it. */ app?: { name: string; sub: string } | undefined }>();
const emit = defineEmits<{ home: [] }>();
const env = useNavbarEnv();
</script>

<template>
  <a href="#home" :class="clsx(styles.brand, styles.nf)" data-brand :aria-label="app ? `${app.name} ${app.sub}, ${label}` : label" @click.prevent="emit('home')">
    <BrandMark />
    <span v-if="app" :class="styles.bt">
      <b>{{ app.name }}</b>{{ ' ' }}
      <span :class="styles.sub">{{ app.sub }}</span>
    </span>
    <b v-else>{{ env.content.brand.name }}</b>
  </a>
</template>
