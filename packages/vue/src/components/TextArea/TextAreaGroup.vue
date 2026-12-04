<script lang="ts">
export type TextAreaVariant = 'v1' | 'v2' | 'v3';

/**
 * Props for the `TextArea` dispatcher. Discriminated by `variant`; defaults to
 * `'v1'` (the text field); `'v3'` is kept for compatibility and renders the
 * text field too — the AI prompt composer is the Prompt field blocks. For the rich-text editor formerly known as
 * V4, use the separately-exported `TextAreaWithToolbar`.
 */
export interface TextAreaGroupProps {
  variant?: TextAreaVariant;
  [key: string]: unknown;
}
</script>

<script setup lang="ts">
import { computed, useAttrs, type Component } from 'vue';
import TextAreaV1 from './TextArea.vue';
import type { TextAreaRadius } from './TextArea.vue';
import MessageComposer from '../MessageComposer/MessageComposer.vue';

// `variant`, `defaultValue` and the typed chat-composer options below are
// props; everything else reaches the variant through `$attrs`. The options are
// forwarded only when set, so each variant keeps its own defaults.
const props = withDefaults(
  defineProps<
    Pick<TextAreaGroupProps, 'variant'> & {
      /** Initial text when uncontrolled (`v-model` unbound). */
      defaultValue?: string;
      /** `v2`: Enter sends when there is text. */
      submitOnEnter?: boolean;
      /** `v1`: a slim field that grows with its text, the toolbar inside. */
      compact?: boolean;
      /** `v1`: field corner radius, `16` (default) or `20`. */
      radius?: TextAreaRadius;
      /** `v1`: the dark (Fancy Button) info icon after the label. */
      labelInfoFancy?: boolean;
      /** `v1`: auto-grow from this many rows (with `maxRows`, the most it grows to). */
      minRows?: number;
      /** `v1`: neutral text under the field (state `default`). */
      helperText?: string;
      /** `v1`: error text under the field (state `error`). */
      errorText?: string;
      /** `v1`: success text under the field (state `success`). */
      successText?: string;
      /** `v1`: read-only, like `state="readonly"`. */
      readOnly?: boolean;
    }
  >(),
  {
    variant: 'v1',
    defaultValue: undefined,
    submitOnEnter: undefined,
    compact: undefined,
    radius: undefined,
    labelInfoFancy: undefined,
    minRows: undefined,
    helperText: undefined,
    errorText: undefined,
    successText: undefined,
    readOnly: undefined,
  },
);

const FORWARDED = [
  'submitOnEnter',
  'compact',
  'radius',
  'labelInfoFancy',
  'minRows',
  'helperText',
  'errorText',
  'successText',
  'readOnly',
] as const;
const attrs = useAttrs();
/** `$attrs` plus the declared options that are set. */
const forwardedAttrs = computed(() => ({
  ...attrs,
  ...Object.fromEntries(FORWARDED.filter((k) => props[k] !== undefined).map((k) => [k, props[k]])),
}));

// Forwarded to the variant; each slot belongs to the variant named in its doc.
const slots = defineSlots<{
  /** `v1`: the toolbar row under the field. */
  toolbar?(): unknown;
  /** `v1`: a row at the bottom of the field, after the toolbar. */
  footer?(): unknown;
  /** `v2`: the line between attach and send. */
  status?(): unknown;
}>();
// Forward the slots the caller passes, typed by the declaration above.
const slotNames = () => Object.keys(slots) as (keyof typeof slots)[];

const VARIANTS = { v1: TextAreaV1, v2: MessageComposer, v3: TextAreaV1 } as const;
const Variant = computed<Component>(() => VARIANTS[props.variant]);
</script>

<template>
  <component :is="Variant" v-bind="forwardedAttrs" :default-value="defaultValue">
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </component>
</template>
