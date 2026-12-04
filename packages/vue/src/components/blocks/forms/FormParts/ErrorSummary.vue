<script setup lang="ts">
import { ref } from 'vue';
import { enDataFormBlocks, formChipLabel, formSummaryTitle, type FormSummary } from '@orvain/utils';
import { iconAlert, iconCheck } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import Alert from '../../../Alert/Alert.vue';
import Badge from '../../../Badge/Badge.vue';
import Tag from '../../../Tag/Tag.vue';
import { useMessages } from '../../../../internal/useMessages';
import RollText from '../../../RollText/RollText.vue';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';

/**
 * The shared error summary: a DS Alert (neutral tint, red or green only on its icon) with a rolling "N of M fixed" badge and one chip per field that
 * failed. A chip jumps to its field; fixed ones tick green and drop out; the banner folds away when
 * the last is fixed. It is an alert region and takes focus when it opens.
 */
const props = defineProps<{ summary: FormSummary; errors: Record<string, string> }>();
const t = useMessages(enDataFormBlocks);
const emit = defineEmits<{ jump: [key: string] }>();
const el = ref<{ $el?: HTMLElement } | null>(null);
defineExpose({ focus: () => el.value?.$el?.focus({ preventScroll: true }) });
</script>

<template>
  <Alert
    ref="el"
    look="tint"
    appearance="neutral"
    :intent="props.summary.done ? 'success' : 'error'"
    :class="styles.sum"
    tabindex="-1"
    role="alert"
    aria-labelledby="fm-sum-title"
  >
    <template #title><span id="fm-sum-title" :class="styles.sumTitle">{{ formSummaryTitle(props.summary) }}</span></template>
    <template #icon><span :class="styles.sumIcon"><IconBase :icon="props.summary.done ? iconCheck : iconAlert" :size="20" /></span></template>
    <template #action>
      <Badge appearance="soft" :intent="props.summary.done ? 'success' : 'neutral'" pill size="sm">
        <span :class="styles.sumCount"><RollText look="chars" :value="String(props.summary.total - props.summary.left)" :class="styles.rollText" />{{ ' ' }}{{ t('data.formBlocks.ofFixed', { total: props.summary.total }) }}</span>
      </Badge>
    </template>
    <ul :class="styles.chips" :aria-label="t('data.formBlocks.fieldsToFix')">
      <li v-for="it in props.summary.items" :key="it.key" :class="styles.chip">
        <Tag variant="soft" action size="md" shape="pill" :tone="it.fixed ? 'success' : 'neutral'" :dot="false" :aria-label="formChipLabel(it, props.errors[it.key] ?? '')" :aria-disabled="it.fixed || undefined" @click="!it.fixed && emit('jump', it.key)">
          <template v-if="it.fixed" #leading><IconBase :icon="iconCheck" :size="12" :stroke-width="2.4" /></template>
          {{ it.short }}
        </Tag>
      </li>
    </ul>
  </Alert>
</template>
