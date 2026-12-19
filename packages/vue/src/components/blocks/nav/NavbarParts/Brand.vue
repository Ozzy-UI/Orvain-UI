<script setup lang="ts">
import { clsx } from 'clsx';
import BrandLockup from './BrandLockup.vue';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** Brand mark and name; a link home. */
defineProps<{ label: string; /** The app bar's store name and the line under it. */ app?: { name: string; sub: string } | undefined }>();
const emit = defineEmits<{ home: [] }>();
</script>

<template>
  <a href="#home" :class="clsx(styles.brand, styles.nf)" data-brand :aria-label="app ? `${app.name} ${app.sub}, ${label}` : label" @click.prevent="emit('home')">
    <BrandLockup :app="app" />
  </a>
</template>
