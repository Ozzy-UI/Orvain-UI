<script setup lang="ts">
import { useSlots } from 'vue';
import IconBase from '../Icon/IconBase.vue';
import { iconInfoCircle } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import { enFormsShared } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/FieldLabel/FieldLabel.module.css';

export interface FieldLabelProps {
  /** The title (or the `label` slot). */
  label?: string;
  /** Id of the control the `<label>` names (`for`). */
  htmlFor?: string;
  /** Id of the `<label>` element itself, for a control named through `aria-labelledby`. */
  labelId?: string;
  /** Red asterisk after the title (aria-hidden; set `required` on the control). Hides "(Optional)". */
  required?: boolean;
  /** Muted "(Optional)" after the title, part of the control's name. Ignored when `required`. */
  optional?: boolean;
  /** Replaces the "(Optional)" word (`forms.shared.optionalTag`). */
  optionalText?: string;
  /** 16px info-circle at the end of the title row (decorative). */
  showInfo?: boolean;
  /** Figma Fancy Button = Yes: the info-circle in Neutrals/Content/Primary instead of the faint default. */
  infoFancy?: boolean;
  /** Hint line below the title (or the `hint` slot). Give it `hintId` and point the control's `aria-describedby` at it. */
  hint?: string;
  /** Id of the hint line. */
  hintId?: string;
  /** Overrides forwarded to the info-circle `<Icon>`. */
  iconProps?: Partial<IconProps>;
}

withDefaults(defineProps<FieldLabelProps>(), {
  required: false,
  optional: false,
  showInfo: false,
  infoFancy: false,
});

defineSlots<{
  /** Overrides `label`. */
  label?(): unknown;
  /** Interactive content at the end of the title row, e.g. an info tip button. */
  action?(): unknown;
  /** Overrides `hint`. */
  hint?(): unknown;
}>();

const slots = useSlots();
const t = useMessages(enFormsShared);
</script>

<template>
  <!--
    FieldLabel — Figma "Field Header Label [1.0]" (4992:29547). The header of a
    text field: title, required asterisk or "(Optional)", info icon or tip,
    hint line. Input, SearchField, PhoneNumberField, TextArea and FormField
    draw their header with it; use it on its own above a custom control.
  -->
  <div :class="styles.root">
    <div :class="styles.row">
      <label :id="labelId" :for="htmlFor" :class="styles.title"
        ><slot name="label">{{ label }}</slot
        ><span v-if="required" :class="styles.required" aria-hidden="true">*</span
        ><template v-else-if="optional">{{ ' ' }}<span :class="styles.optional">{{ optionalText ?? t('forms.shared.optionalTag') }}</span></template></label
      >
      <span v-if="showInfo" :class="[styles.info, infoFancy && styles.infoFancy]" aria-hidden="true">
        <IconBase :icon="iconInfoCircle" :size="16" v-bind="iconProps ?? {}" />
      </span>
      <span v-if="slots.action" :class="styles.action"><slot name="action" /></span>
    </div>
    <p v-if="slots.hint || hint" :id="hintId" :class="styles.hint"><slot name="hint">{{ hint }}</slot></p>
  </div>
</template>
