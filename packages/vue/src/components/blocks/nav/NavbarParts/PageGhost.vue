<script setup lang="ts">
import { clsx } from 'clsx';
import Skeleton from '../../../Skeleton/Skeleton.vue';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

/** A grey page under the bar: says "a page lives here" without competing. Resting Skeleton shapes (no shimmer). */
withDefaults(defineProps<{ app?: boolean; lines?: number; double?: boolean }>(), { lines: 2 });
</script>

<template>
  <div v-if="app" :class="clsx(styles.pageG, styles.app)" aria-hidden="true">
    <Skeleton still shape="rect" :height="96" :radius="16" />
    <Skeleton still shape="rect" :height="96" :radius="16" />
    <Skeleton still shape="rect" :height="96" :radius="16" />
    <Skeleton still shape="rect" :height="180" :radius="16" :class="styles.w" />
  </div>
  <div v-else :class="styles.pageG" aria-hidden="true">
    <Skeleton still shape="rect" :height="32" :radius="10" :class="styles.h" />
    <Skeleton v-if="double" still shape="rect" :height="32" :radius="10" :class="styles.h2" />
    <Skeleton still shape="rect" :height="16" :class="styles.t" />
    <Skeleton v-if="lines > 1" still shape="rect" :height="16" :class="styles.t2" />
  </div>
</template>
