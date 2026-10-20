<script setup lang="ts">
import { computed, useId, useSlots } from 'vue';
import IconBase from '../Icon/IconBase.vue';
import { iconInfoCircle } from '@orvain/icons';
import styles from '@orvain/styles/components/DropzoneField/DropzoneField.module.css';

/** Wiring the field hands to its body so the drop zone's input is labelled and described. */
export interface DropzoneFieldBodyProps {
  /** `id` for the drop zone's native `<input type="file">` (the label's `for`). */
  inputId: string;
  /** Space-separated ids of the hint and footer, for `aria-describedby`. */
  describedBy: string;
  /** True when the field shows an error. */
  invalid: boolean;
}

export interface DropzoneFieldProps {
  /** Field label. Defaults to Figma's "Upload/Add attachments". */
  label?: string;
  /** Show the red required asterisk. */
  required?: boolean;
  /** Show the "(Optional)" mark. */
  optional?: boolean;
  /** Hint under the label. */
  hint?: string;
  /** Footer helper text (shown when there is no `error`). */
  helper?: string;
  /** Right-aligned footer text. */
  aside?: string;
  /** Error message — turns the footer red and announces it. */
  error?: string;
  /** `id` of the body's file input; generated when omitted. */
  inputId?: string;
}

/**
 * Figma "Upload DOCS/Field" (node 4931:54026): header + body + footer,
 * 8px apart. The default slot is the body (drop zone and/or file rows) and
 * receives `{ inputId, describedBy, invalid }`.
 */
const props = withDefaults(defineProps<DropzoneFieldProps>(), {
  label: 'Upload/Add attachments',
  required: false,
  optional: false,
});

defineSlots<{
  default?: (body: DropzoneFieldBodyProps) => unknown;
  /** Overrides `label`. */
  label?(): unknown;
  /** Overrides `hint`. */
  hint?(): unknown;
  /** Overrides `helper`. */
  helper?(): unknown;
  /** Overrides `aside`. */
  aside?(): unknown;
  /** Overrides `error`; turns the footer red like the prop. */
  error?(): unknown;
}>();
const slots = useSlots();

const id = useId();
const hintId = `${id}-hint`;
const footerId = `${id}-footer`;

const resolvedInputId = computed(() => props.inputId ?? `${id}-input`);
// Slots are not reactive, so whatever reads them is evaluated per render.
const hasHint = () => !!slots.hint || !!props.hint;
const hasError = () => !!slots.error || !!props.error;
const bodyProps = (): DropzoneFieldBodyProps => ({
  inputId: resolvedInputId.value,
  describedBy: [hasHint() ? hintId : null, footerId].filter(Boolean).join(' '),
  invalid: hasError(),
});
</script>

<template>
  <div :class="styles.field" data-upload-field="">
    <div :class="styles.header">
      <div :class="styles.labelRow">
        <label :class="styles.fieldLabel" :for="resolvedInputId"><slot name="label">{{ label }}</slot></label>
        <span v-if="required" :class="styles.required" aria-hidden="true">*</span>
        <span v-if="optional" :class="styles.optional">(Optional)</span>
        <span :class="styles.infoIcon" aria-hidden="true"><IconBase :icon="iconInfoCircle" :size="16" /></span>
      </div>
      <p v-if="hasHint()" :id="hintId" :class="styles.hint"><slot name="hint">{{ hint }}</slot></p>
    </div>

    <slot v-bind="bodyProps()" />

    <div :id="footerId" :class="styles.fieldFooter" :data-error="hasError() ? '' : undefined">
      <span :class="styles.footerIcon" aria-hidden="true"><IconBase :icon="iconInfoCircle" :size="16" /></span>
      <span :class="styles.footerText" :role="hasError() ? 'alert' : undefined">
        <slot v-if="hasError()" name="error">{{ error }}</slot>
        <slot v-else name="helper">{{ helper }}</slot>
      </span>
      <span v-if="aside || $slots.aside" :class="styles.footerAside"><slot name="aside">{{ aside }}</slot></span>
    </div>
  </div>
</template>
