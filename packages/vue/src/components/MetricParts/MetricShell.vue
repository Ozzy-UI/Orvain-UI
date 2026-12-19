<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue';
import { titleWhenCut } from '@orvain/utils';
import Card from '../Card/Card.vue';
import IconTile from '../IconTile/IconTile.vue';
import type { IconTileIntent } from '../IconTile/IconTile.vue';
import MetricFooter from './MetricFooter.vue';
import MetricPeriod from './MetricPeriod.vue';
import MetricState from './MetricState.vue';
import type { MetricAccent, MetricShellProps } from './types';
import styles from '@orvain/styles/components/MetricParts/MetricParts.module.css';

defineSlots<{ default?(): unknown; period?(): unknown; footer?(): unknown }>();
const props = withDefaults(defineProps<MetricShellProps>(), { headingLevel: 3, accent: 'blue', slim: false });
const emit = defineEmits<{ (e: 'stateAction'): void }>();
const inst = getCurrentInstance();
// The state action shows only when the parent listens (read on every render).
const hasStateAction = () => !!inst?.vnode.props?.onStateAction;
const accentClass: Record<MetricAccent, string | undefined> = {
  blue: styles.accentBlue,
  purple: styles.accentPurple,
  orange: styles.accentOrange,
  green: styles.accentGreen,
  red: styles.accentRed,
};
/** The header icon is a soft round IconTile in the palette nearest the card's accent. */
const TILE_INTENT: Record<MetricAccent, IconTileIntent> = { blue: 'brand', purple: 'purple', orange: 'warning', green: 'success', red: 'error' };
const heading = computed(() => `h${props.headingLevel}`);
</script>

<template>
  <Card as="article" variant="bordered" radius="xl" padding="none" :class="[styles.shell, accentClass[accent], slim && styles.slim]" :aria-busy="state === 'loading' || undefined">
    <div :class="styles.header">
      <div :class="styles.headerStart">
        <IconTile v-if="icon" :icon="icon" appearance="soft" :size="24" :icon-size="16" :intent="TILE_INTENT[accent]" />
        <component :is="heading" :class="[styles.title, props.state && styles.titleFull]" @pointerenter="titleWhenCut">{{ title }}</component>
      </div>
      <slot name="period"><MetricPeriod v-if="periods" v-bind="periods" /></slot>
    </div>
    <MetricState
      v-if="state"
      :state="state"
      :family="stateFamily"
      :label="title"
      :title="stateTitle"
      :description="stateDescription"
      :action-label="stateActionLabel"
      v-bind="hasStateAction() ? { onAction: () => emit('stateAction') } : {}"
    />
    <slot v-else />
    <slot name="footer"><MetricFooter v-if="footerProps" v-bind="footerProps" /></slot>
  </Card>
</template>
