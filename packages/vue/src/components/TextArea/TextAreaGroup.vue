<script lang="ts">
export type TextAreaVariant = 'v1' | 'v2' | 'v3';

/**
 * Props for the `TextArea` dispatcher. Discriminated by `variant`; defaults to
 * `'v3'` (newest canonical layout). For the rich-text editor formerly known as
 * V4, use the separately-exported `TextAreaWithToolbar`.
 */
export interface TextAreaGroupProps {
  variant?: TextAreaVariant;
  [key: string]: unknown;
}
</script>

<script setup lang="ts">
import { computed, type Component } from 'vue';
import TextAreaV1 from './TextArea.vue';
import MessageComposer from '../MessageComposer/MessageComposer.vue';
import AiPromptBox from '../AiPromptBox/AiPromptBox.vue';

// Only `variant` and `defaultValue` are props; everything else reaches the
// variant through `$attrs`.
const props = withDefaults(
  defineProps<
    Pick<TextAreaGroupProps, 'variant'> & {
      /** Initial text when uncontrolled (`v-model` unbound). */
      defaultValue?: string;
    }
  >(),
  { variant: 'v3', defaultValue: undefined },
);

// Forwarded to the variant; each slot belongs to the variant named in its doc.
const slots = defineSlots<{
  /** `v1`: the toolbar row under the field. */
  toolbar?(): unknown;
  /** `v2`: tag / avatar chips above the field. */
  tagsAbove?(): unknown;
  /** `v3`: leading icon in the hint row. */
  hintIcon?(): unknown;
  /** `v3`: icon of the model selector. */
  modelIcon?(): unknown;
  /** `v3`: upload previews above the field. */
  uploads?(): unknown;
}>();
// Forward the slots the caller passes, typed by the declaration above.
const slotNames = () => Object.keys(slots) as (keyof typeof slots)[];

const VARIANTS = { v1: TextAreaV1, v2: MessageComposer, v3: AiPromptBox } as const;
const Variant = computed<Component>(() => VARIANTS[props.variant]);
</script>

<template>
  <component :is="Variant" v-bind="$attrs" :default-value="defaultValue">
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </component>
</template>
