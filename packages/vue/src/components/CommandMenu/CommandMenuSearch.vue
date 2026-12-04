<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import { iconSearch } from '@orvain/icons';
import BareInput from '../BareInput/BareInput.vue';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuSearchProps {
  /** Id of the listbox the field drives (`aria-controls`). */
  listId: string;
  /** Id of the active option (`aria-activedescendant`). */
  activeId?: string | undefined;
  /** The text (`v-model`). */
  modelValue?: string;
  /** Initial text while uncontrolled. */
  defaultValue?: string;
  /** Class of the header row (the field takes `class`). */
  headerClassName?: string | undefined;
}

defineOptions({ inheritAttrs: false });

withDefaults(defineProps<CommandMenuSearchProps>(), {
  activeId: undefined,
  modelValue: undefined,
  defaultValue: undefined,
  headerClassName: undefined,
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  valueChange: [value: string];
}>();

defineSlots<{
  /** The leading glyph. Default the search icon. */
  icon?(): unknown;
  /** Content between the glyph and the field (a scope token). */
  before?(): unknown;
  /** Content after the field (a Cancel button). */
  after?(): unknown;
}>();

const field = ref<InstanceType<typeof BareInput> | null>(null);
const input = computed<HTMLInputElement | null>(() => (field.value?.input as HTMLInputElement | null | undefined) ?? null);
defineExpose({ focus: () => field.value?.focus(), input });
</script>

<template>
  <div :class="clsx(styles.search, headerClassName)">
    <span :class="styles.searchIcon" aria-hidden="true">
      <slot name="icon"><IconBase :icon="iconSearch" :size="18" /></slot>
    </span>
    <slot name="before" />
    <BareInput
      ref="field"
      v-bind="$attrs"
      :class="clsx(styles.input, $attrs.class as string | undefined)"
      type="text"
      role="combobox"
      aria-autocomplete="list"
      aria-expanded="true"
      :aria-controls="listId"
      :aria-activedescendant="activeId"
      autocomplete="off"
      :spellcheck="false"
      :model-value="modelValue"
      :default-value="defaultValue"
      @update:model-value="(v: string) => { emit('update:modelValue', v); emit('valueChange', v); }"
    />
    <slot name="after" />
  </div>
</template>
