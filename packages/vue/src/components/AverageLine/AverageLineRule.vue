<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import dash from '@orvain/styles/internal/ChartDash.module.css';

/**
 * The line of an AverageLine. It lives in its own module so the shared dash
 * stylesheet (ChartDash) is not tied to the Badge the tag brings: a consumer
 * of ChartGridLine or ChartLine would otherwise load Badge's CSS first. It
 * uses no other stylesheet: the parent passes the base classes in the fallthrough `class`.
 */
const props = defineProps<{ lineStyle: 'solid' | 'dotted' | 'dashed'; vertical: boolean }>();

const lineClass = computed(() =>
  clsx(
    props.lineStyle === 'dotted' && [dash.dotted, props.vertical ? dash.dottedV : dash.dottedH],
    props.lineStyle === 'dashed' && [dash.dashed, props.vertical ? dash.dashedV : dash.dashedH],
  ),
);
</script>

<template>
  <span :class="lineClass" aria-hidden="true" />
</template>
