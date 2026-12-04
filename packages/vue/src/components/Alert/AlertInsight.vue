<script setup lang="ts">
import IconButton from '../IconButton/IconButton.vue';
import { useSlots } from 'vue';
import { clsx } from 'clsx';
import { enCommon } from '@orvain/utils';
import IconBase from '../Icon/IconBase.vue';
import IconTile from '../IconTile/IconTile.vue';
import { useMessages } from '../../internal/useMessages';
import { ALERT_CARD_GLYPHS } from './glyphs';
import type { AlertCardStatus } from './AlertCard.vue';
import styles from '@orvain/styles/components/Alert/AlertInsight.module.css';

/** Internal: the `insight` look of Alert. Alert maps its public props onto these. */
export interface AlertInsightProps {
  status: AlertCardStatus;
  title?: string | undefined;
  showDismiss?: boolean | undefined;
  dismissAriaLabel?: string | undefined;
}

withDefaults(defineProps<AlertInsightProps>(), { showDismiss: true });
const emit = defineEmits<{ (e: 'dismiss'): void }>();
defineSlots<{
  default?(): unknown;
  title?(): unknown;
  icon?(): unknown;
  actions?(): unknown;
}>();
const slots = useSlots();
const t = useMessages(enCommon);
</script>

<template>
  <div :class="clsx(styles.root, styles[`st-${status}`])">
    <IconTile appearance="tone" :size="40" :class="styles.sq">
      <slot name="icon"><IconBase :icon="ALERT_CARD_GLYPHS.sparkles" :size="20" :stroke-width="1.6" /></slot>
    </IconTile>
    <div :class="styles.txt">
      <b v-if="title != null || slots.title" :class="styles.ttl"><slot name="title">{{ title }}</slot></b>
      <span v-if="slots.default" :class="styles.bd"><slot /></span>
    </div>
    <div v-if="slots.actions || showDismiss" :class="styles.acts">
      <slot name="actions" />
      <IconButton v-if="showDismiss"
        unstyled
        type="button"
        :class="styles.x"
        data-alert-dismiss=""
        :aria-label="dismissAriaLabel ?? t('common.dismiss')"
        @click="emit('dismiss')"
      >
        <IconBase :icon="ALERT_CARD_GLYPHS['cancel-01']" :size="24" :stroke-width="1.6" />
      </IconButton>
    </div>
  </div>
</template>
