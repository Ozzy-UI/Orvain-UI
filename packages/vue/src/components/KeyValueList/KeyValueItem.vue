<script setup lang="ts">
import { inject, ref, useSlots } from 'vue';
import type { Component, VNode } from 'vue';
import type { IconSource } from '@orvain/icons';
import IconBase from '../Icon/IconBase.vue';
import { Skeleton } from '../Skeleton';
import Text from '../Text/Text.vue';
import styles from '@orvain/styles/components/KeyValueList/KeyValueList.module.css';
import { KeyValueRender, isEmptyNodes, type KeyValueContent } from './KeyValueRender';
import { KEY_VALUE_LIST_CONTEXT } from './context';

export interface KeyValueItemProps {
  /** The label (the `<dt>`): text, a VNode or a component. For rich markup you can also use the `label` slot. */
  label?: KeyValueContent | undefined;
  /** Glyph before the label (14 px, in `--key-value-icon-color`). */
  icon?: IconSource | undefined;
  /** Draws a Skeleton text line in place of the value. Defaults to the list's `loading`. */
  loading?: boolean | undefined;
  /** What an empty value (no slot content) shows. Defaults to the list's `emptyValue` ("—"). */
  emptyValue?: string | number | VNode | Component | undefined;
}

const props = withDefaults(defineProps<KeyValueItemProps>(), {
  label: undefined,
  icon: undefined,
  loading: undefined,
  emptyValue: undefined,
});

const slots = useSlots();
const ctx = inject(KEY_VALUE_LIST_CONTEXT, null);
const isLoading = () => props.loading ?? ctx?.loading.value ?? false;
const hasValue = () => !isEmptyNodes(slots.default?.());
const placeholder = () => props.emptyValue ?? ctx?.emptyValue.value ?? '—';

defineSlots<{
  /** The value (the `<dd>`); mirrors React `children`. */
  default?(): unknown;
  /** Rich label content; replaces the `label` prop. */
  label?(): unknown;
}>();

const el = ref<HTMLDivElement | null>(null);
/** The root `<div>` (the Vue twin of the React ref). */
defineExpose({ el });
</script>

<!-- KeyValueItem — one pair of a KeyValueList: a <div> holding the <dt> label and the <dd> value. -->
<template>
  <div ref="el" :class="styles.item">
    <dt :class="[styles.label, icon != null && styles.withIcon]">
      <IconBase v-if="icon != null" :icon="icon" :size="14" :class="styles.icon" />
      <slot name="label">
        <Text v-if="ctx?.truncateLabels?.value && typeof label === 'string'" as="span" truncate full-text-on-hover size="inherit" weight="inherit" tone="inherit" leading="inherit" family="inherit" tracking="inherit">{{ label }}</Text>
        <KeyValueRender v-else :content="label" />
      </slot>
    </dt>
    <dd :class="[styles.value, !isLoading() && !hasValue() && styles.empty]">
      <Skeleton v-if="isLoading()" shape="text" size="md" width="60%" />
      <slot v-else-if="hasValue()" />
      <KeyValueRender v-else :content="placeholder()" />
    </dd>
  </div>
</template>
