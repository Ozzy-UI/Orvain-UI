<script setup lang="ts">
import { clsx } from 'clsx';
import type { IslandMachine, ToastBlockLabels, ToastItem } from '@orvain/utils';
import Gl from '../AlertParts/Gl.vue';
import CountdownRing from './CountdownRing.vue';
import { pillStatus } from './pill';
import ToastFace from './ToastFace.vue';
import styles from '@orvain/styles/components/blocks/alerts/ToastBlocks/ToastBlocks.module.css';

/** The words of the island pill: case disc in its ring (a spinner while busy), text, the one action and the dismiss (the shared toast face). The front pill and the one that is leaving draw the same. */
defineProps<{
  item: ToastItem;
  machine: IslandMachine;
  labels: ToastBlockLabels;
  /** The pill is on its way out: no id, no handlers, nothing to tab to. */
  leaving?: boolean;
}>();
</script>

<template>
  <ToastFace
    look="island"
    :title-id="leaving ? undefined : `${item.id}l`"
    :action-attrs="{ 'data-a': leaving ? undefined : 'act', tabindex: leaving ? -1 : undefined }"
    :dismiss-label="labels.dismiss"
    :dismiss-attrs="{ 'data-a': leaving ? undefined : 'x', tabindex: leaving ? -1 : undefined }"
    :classes="{ mark: styles.tring, text: clsx(styles.tx, styles.sw) }"
    @action="!leaving && item.on?.('act', item, machine)"
    @dismiss="!leaving && machine.dismiss(item)"
  >
    <template #mark>
      <CountdownRing :status="item.busy && !leaving ? 'busy' : pillStatus(item.k)" />
    </template>
    <template #title>{{ item.text }}</template>
    <template v-if="item.act" #action>{{ item.act }}</template>
    <template v-if="item.actIcon" #actionIcon><Gl :n="item.actIcon" :class="styles.ico" /></template>
  </ToastFace>
</template>
