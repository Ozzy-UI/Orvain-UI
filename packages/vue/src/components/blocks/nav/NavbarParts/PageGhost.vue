<script setup lang="ts">
import { clsx } from 'clsx';
import Skeleton from '../../../Skeleton/Skeleton.vue';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

const RADIUS_CARD = 'calc(var(--orvain-border-radius-xl) * 1px)';
const RADIUS_BAR = 'calc(var(--orvain-border-radius-md-plus) * 1px)';

/** A grey page under the bar: says "a page lives here" without competing. Resting Skeleton shapes (no shimmer). */
withDefaults(defineProps<{ app?: boolean; lines?: number; double?: boolean }>(), { lines: 2 });
</script>

<template>
  <div v-if="app" :class="clsx(styles.pageG, styles.app)" aria-hidden="true">
    <Skeleton still shape="rect" :height="96" :radius="RADIUS_CARD" />
    <Skeleton still shape="rect" :height="96" :radius="RADIUS_CARD" />
    <Skeleton still shape="rect" :height="96" :radius="RADIUS_CARD" />
    <Skeleton still shape="rect" :height="180" :radius="RADIUS_CARD" :class="styles.w" />
  </div>
  <div v-else :class="styles.pageG" aria-hidden="true">
    <Skeleton still shape="rect" :height="32" :radius="RADIUS_BAR" :class="styles.h" />
    <Skeleton v-if="double" still shape="rect" :height="32" :radius="RADIUS_BAR" :class="styles.h2" />
    <Skeleton still shape="rect" :height="16" :class="styles.t" />
    <Skeleton v-if="lines > 1" still shape="rect" :height="16" :class="styles.t2" />
  </div>
</template>
