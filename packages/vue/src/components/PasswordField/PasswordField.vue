<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { iconEye, iconEyeOff } from '@orvain/icons';
import { enFormsShared, type FieldHeight } from '@orvain/utils';
import IconBase from '../Icon/IconBase.vue';
import type { IconProps } from '../Icon/Icon.vue';
import Input from '../Input/Input.vue';
import type { InputAppearance, InputSize, InputState, InputTextSize } from '../Input/Input.vue';
import FieldEdgeButton from '../../internal/FieldEdgeButton.vue';
import { useControllableState } from '../../internal/useControllableState';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/PasswordField/PasswordField.module.css';

export interface PasswordFieldProps {
  /** Whether the password shows as text (`v-model:revealed`). */
  revealed?: boolean;
  /** Initial reveal state while uncontrolled. Default false (masked). */
  defaultRevealed?: boolean;
  /** Show the eye toggle. Default true. */
  showToggle?: boolean;
  /** Name of the toggle (it is a pressed button, so the name stays the same). Default `forms.shared.showPassword` ("Show password"). */
  toggleLabel?: string;
  /** Header title text (see Input). */
  label?: string;
  /** Red asterisk; sets native `required`. */
  required?: boolean;
  /** Muted "(Optional)" when not required. */
  optional?: boolean;
  /** Border colour and which footer message shows. */
  state?: InputState;
  /** Full-radius field. */
  pill?: boolean;
  /** Field height in px (32 / 36 / 40 / 44 / 48 / 60), or a deprecated name. */
  size?: FieldHeight | InputSize;
  /** @deprecated Use `size`. */
  fieldSize?: 36 | 40 | 44 | 48;
  /** Field look: `outline`, `filled` or `ghost`. */
  appearance?: InputAppearance;
  /** Value text size. */
  textSize?: InputTextSize;
  /** xs drop shadow on the field. */
  shadow?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Neutral hint under the field. */
  helperText?: string;
  /** Error message under the field. */
  errorText?: string;
  /** Success message under the field. */
  successText?: string;
  /** Hint line under the label. */
  hint?: string;
  /** Info icon after the label. */
  showLabelInfo?: boolean;
  /** Dark info icon. */
  labelInfoFancy?: boolean;
  /** Footer right text. */
  infoNote?: string;
  /** Overrides forwarded to every `<Icon>` of the field. */
  iconProps?: Partial<IconProps>;
  /** The password (v-model). */
  modelValue?: string;
  placeholder?: string;
  id?: string;
  maxlength?: number;
  /** Native `autocomplete`. Default `current-password` (use `new-password` on a sign-up form). */
  autoComplete?: string;
}

const props = withDefaults(defineProps<PasswordFieldProps>(), {
  revealed: undefined,
  defaultRevealed: false,
  showToggle: true,
  required: false,
  optional: true,
  pill: false,
  shadow: false,
  disabled: false,
  readOnly: false,
  showLabelInfo: false,
  labelInfoFancy: false,
  modelValue: '',
  autoComplete: 'current-password',
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
  (e: 'update:revealed', revealed: boolean): void;
  (e: 'revealedChange', revealed: boolean): void;
}>();

defineSlots<{
  /** Shown under the field: a `PasswordStrength` bar or checklist, or your own meter. */
  strength?(): unknown;
  /** Interactive content after the toggle (as Input's `endAdornment`). */
  endAdornment?(): unknown;
  /** Leading glyph (as Input's `leadingIcon`). */
  leadingIcon?(): unknown;
  /** A divided segment after the toggle (as Input's `endSegment`), e.g. a Suggest button. */
  endSegment?(): unknown;
}>();

defineOptions({ inheritAttrs: false });

const slots = useSlots();
const t = useMessages(enFormsShared);
const [revealed, setRevealed] = useControllableState<boolean>({
  value: () => props.revealed,
  defaultValue: () => props.defaultRevealed,
  onChange: (v) => {
    emit('update:revealed', v);
    emit('revealedChange', v);
  },
  name: 'PasswordField revealed',
});

const inputProps = computed(() => ({
  label: props.label,
  required: props.required,
  optional: props.optional,
  state: props.state,
  pill: props.pill,
  size: props.size,
  fieldSize: props.fieldSize,
  appearance: props.appearance,
  textSize: props.textSize,
  shadow: props.shadow,
  disabled: props.disabled,
  readOnly: props.readOnly,
  helperText: props.helperText,
  errorText: props.errorText,
  successText: props.successText,
  hint: props.hint,
  showLabelInfo: props.showLabelInfo,
  labelInfoFancy: props.labelInfoFancy,
  infoNote: props.infoNote,
  iconProps: props.iconProps,
  modelValue: props.modelValue,
  placeholder: props.placeholder,
  id: props.id,
  maxlength: props.maxlength,
  autocomplete: props.autoComplete,
  spellcheck: false,
  type: revealed.value ? 'text' : 'password',
}));

function onValue(v: string) {
  emit('update:modelValue', v);
  emit('valueChange', v);
}
</script>

<template>
  <!--
    PasswordField — an Input for a password: masked text, an eye toggle that
    shows it (a toggle button with aria-pressed, WAI-ARIA APG button), and a
    slot under the field for a strength meter.
  -->
  <div v-if="slots.strength" :class="styles.root">
    <Input v-bind="{ ...inputProps, ...$attrs }" :class="styles.masked" @value-change="onValue">
      <template v-if="slots.leadingIcon" #leadingIcon><slot name="leadingIcon" /></template>
      <template #endAdornment>
        <FieldEdgeButton
          v-if="showToggle && !disabled"
          variant="inline"
          :class="styles.toggle"
          :aria-label="toggleLabel ?? t('forms.shared.showPassword')"
          :aria-pressed="revealed"
          @click="setRevealed(!revealed)"
        >
          <IconBase :icon="revealed ? iconEyeOff : iconEye" :size="16" />
        </FieldEdgeButton>
        <slot name="endAdornment" />
      </template>
      <template v-if="slots.endSegment" #endSegment><slot name="endSegment" /></template>
    </Input>
    <div :class="styles.strength"><slot name="strength" /></div>
  </div>
  <Input v-else v-bind="{ ...inputProps, ...$attrs }" :class="styles.masked" @value-change="onValue">
    <template v-if="slots.leadingIcon" #leadingIcon><slot name="leadingIcon" /></template>
    <template #endAdornment>
      <FieldEdgeButton
        v-if="showToggle && !disabled"
        variant="inline"
        :class="styles.toggle"
        :aria-label="toggleLabel ?? t('forms.shared.showPassword')"
        :aria-pressed="revealed"
        @click="setRevealed(!revealed)"
      >
        <IconBase :icon="revealed ? iconEyeOff : iconEye" :size="16" />
      </FieldEdgeButton>
      <slot name="endAdornment" />
    </template>
    <template v-if="slots.endSegment" #endSegment><slot name="endSegment" /></template>
  </Input>
</template>
