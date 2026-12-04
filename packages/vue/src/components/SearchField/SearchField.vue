<script setup lang="ts">
import { computed, ref, useAttrs, watch } from 'vue';
import IconBase from '../Icon/IconBase.vue';
import { iconClose, iconFilter, iconSearch } from '@orvain/icons';
import { shortcutAria, shortcutLabel, type FieldHeight } from '@orvain/utils';
import KbdKey from '../KbdKey/KbdKey.vue';
import { useShortcut } from '../../internal/useShortcut';
import type { IconProps } from '../Icon/Icon.vue';
import Input from '../Input/Input.vue';
import FieldEdgeButton from '../../internal/FieldEdgeButton.vue';
import { enCommon, enFormsSearchField } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/SearchField/SearchField.module.css';

export type SearchFieldState = 'default' | 'error';
/**
 * @deprecated Use a pixel height ({@link FieldHeight}): `md` = `60`, `sm` = `40`.
 */
export type SearchFieldSize = 'sm' | 'md';

export interface SearchFieldProps {
  /** Figma "State" axis. */
  state?: SearchFieldState;
  /** Figma "Pill" axis — full-radius field when true. */
  pill?: boolean;
  /** @deprecated Use `size` (`36`, `40`, `44`, `48`), which draws the same field. */
  fieldSize?: 36 | 40 | 44 | 48;
  /** Field height in px: `32`, `36`, `40`, `44` (default), `48` or `60`, as Input.
   *  The names `sm` (40) and `md` (60) still work but are deprecated. */
  size?: FieldHeight | SearchFieldSize;
  /** Figma "Shadow" axis — adds the xs drop shadow on the field (as Input). */
  shadow?: boolean;
  /** Header title text. Header is shown when `label` is set. */
  label?: string;
  /** Renders the red asterisk; suppresses (Optional). */
  required?: boolean;
  /** Renders the muted "(Optional)" suffix when `required` is false. */
  optional?: boolean;
  /** Renders the small info icon at the end of the title row. */
  showLabelInfo?: boolean;
  /** Figma "Field Header Label [1.0]" Fancy Button = Yes: the info-circle is drawn in Neutrals/Content/Primary instead of the faint default. Default `false`. */
  labelInfoFancy?: boolean;
  /** @deprecated Use `message`. The hint is drawn under the box (one field anatomy);
   *  `hint` shows there when `message` is not set. */
  hint?: string;
  /** Hint line under the box (an error message when `state="error"`), left of the info note. */
  message?: string;
  /** Trailing note at the end of the hint line under the box (right-aligned). */
  infoNote?: string;
  /** Accessible label for the trailing action button. Default `common.filter` ("Filter"). */
  actionLabel?: string;
  /** Show a clear (×) button while the field holds text (website "Search
   *  people"). Clearing empties the field and returns focus to it. Default false. */
  clearable?: boolean;
  /** Accessible label for the clear button. Default `common.clearSearch` ("Clear search"). */
  clearLabel?: string;
  /** Hide the trailing action button. */
  hideActionButton?: boolean;
  /** Disabled state (Figma "State=Disabled"): #F2F2F2 borderless field, no
   *  filter button. */
  disabled?: boolean;
  /** Read-only state (Figma "State=Read Only"): #F2F2F2 borderless field. The text
   *  shows in primary colour and stays focusable/selectable but cannot be edited;
   *  the trailing action button is hidden. */
  readOnly?: boolean;
  /** Native input value (v-model). */
  modelValue?: string;
  /** Native input placeholder. Default `forms.searchField.placeholder` ("Type or search for anything..."). */
  placeholder?: string;
  /** Native input id. */
  id?: string;
  /** Page-wide keyboard shortcut, written the `aria-keyshortcuts` way
   *  (`"Mod+K"`, `"/"`; `Mod` is ⌘ or Ctrl). Shows as a keycap at the end of
   *  the field, is announced through `aria-keyshortcuts`, and focuses the
   *  field (or presses the `trigger`). */
  shortcut?: string;
  /** Launcher face: the field is drawn as a `<button>` showing the
   *  placeholder, which opens something (a command palette) through
   *  `@click` (it bubbles from the button to the field) instead of taking text. The clear and action buttons are left out. */
  trigger?: boolean;
  /** Overrides forwarded to every `<Icon>` rendered by this component (4 instances).
   *  @example <SearchField :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

defineOptions({ inheritAttrs: false });

// Accessible-name attributes belong on the <input> (Input routes aria-* there);
// everything else (class, style, data-*, listeners) stays on the root.
const attrs = useAttrs();

const props = withDefaults(defineProps<SearchFieldProps>(), {
  state: 'default',
  pill: false,
  size: undefined,
  shadow: false,
  required: false,
  optional: true,
  showLabelInfo: true,
  labelInfoFancy: false,
  actionLabel: undefined,
  hideActionButton: false,
  clearable: false,
  clearLabel: undefined,
  disabled: false,
  readOnly: false,
  trigger: false,
  modelValue: '',
  placeholder: undefined,
});
const t = useMessages(enCommon, enFormsSearchField);
const actionText = computed(() => props.actionLabel ?? t('common.filter'));
const clearText = computed(() => props.clearLabel ?? t('common.clearSearch'));
const placeholderText = computed(() => props.placeholder ?? t('forms.searchField.placeholder'));

const slots = defineSlots<{
  /** Overrides the search glyph. */
  leftIcon?(): unknown;
  /** Content between the search glyph and the text, e.g. a filter chip (Input's chips row). */
  leading?(): unknown;
  /** Overrides the action button's glyph. */
  actionIcon?(): unknown;
  /** Content at the end of the field, e.g. a shortcut hint or a menu button. */
  trailing?(): unknown;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
  (e: 'action', event: MouseEvent): void;
  /** The clear button emptied the field. */
  (e: 'clear'): void;
}>();

// Local copy of the value so the field also works without v-model
// (uncontrolled); a new modelValue from the parent still wins.
const localValue = ref(props.modelValue);
watch(
  () => props.modelValue,
  (v) => {
    localValue.value = v;
  },
);

const fieldRef = ref<{ focus: () => void; input: HTMLInputElement | null } | null>(null);
const inputEl = () => (fieldRef.value?.input as unknown as { value?: HTMLInputElement } | HTMLInputElement | null) ?? null;
const nativeInput = (): HTMLInputElement | null => {
  const el = inputEl();
  if (!el) return null;
  return el instanceof HTMLElement ? (el as HTMLInputElement) : (el.value ?? null);
};
const inputRef = computed(() => nativeInput());
defineExpose({ focus: () => nativeInput()?.focus(), input: inputRef });
useShortcut(
  () => (props.disabled ? undefined : props.shortcut),
  () => {
    if (props.trigger) nativeInput()?.click();
    else nativeInput()?.focus();
  },
);
const keys = computed(() => (props.shortcut ? shortcutAria(props.shortcut) : undefined));
const footer = computed(() => props.message ?? props.hint);
const interactive = computed(() => !props.trigger && !props.disabled && !props.readOnly);

function onValue(v: string) {
  if (props.trigger) return;
  localValue.value = v;
  emit('update:modelValue', v);
  emit('valueChange', v);
}

function clear() {
  localValue.value = '';
  emit('update:modelValue', '');
  emit('valueChange', '');
  nativeInput()?.focus();
  emit('clear');
}

function onActionClick(event: MouseEvent) {
  emit('action', event);
}
</script>

<template>
  <Input
    :id="id"
    ref="fieldRef"
    v-bind="attrs"
    :class="[styles.root, trigger && styles.triggerMode]"
    :type="trigger ? 'button' : 'search'"
    :model-value="trigger ? placeholderText : localValue"
    :placeholder="trigger ? undefined : placeholderText"
    :aria-haspopup="trigger ? 'dialog' : undefined"
    :aria-keyshortcuts="keys"
    :data-trigger="trigger || undefined"
    :state="state"
    :pill="pill"
    :field-size="fieldSize"
    :size="size"
    :shadow="shadow"
    :label="label"
    :required="required"
    :optional="optional"
    :show-label-info="showLabelInfo"
    :label-info-fancy="labelInfoFancy"
    :helper-text="footer"
    :error-text="footer"
    :info-note="infoNote"
    :disabled="disabled"
    :read-only="trigger ? false : readOnly"
    :icon-props="iconProps"
    @update:model-value="onValue"
  >
    <template #leadingIcon>
      <slot name="leftIcon">
        <IconBase :icon="iconSearch" :size="20" :stroke-width="1.5" v-bind="iconProps ?? {}" />
      </slot>
    </template>
    <template v-if="slots.leading" #chips>
      <slot name="leading" />
    </template>
    <template #endAdornment>
      <FieldEdgeButton
        v-if="clearable && localValue !== '' && interactive"
        variant="inline"
        :class="styles.clearButton"
        :aria-label="clearText"
        @click="clear"
      >
        <IconBase :icon="iconClose" :size="16" v-bind="iconProps ?? {}" />
      </FieldEdgeButton>
      <FieldEdgeButton
        v-if="!hideActionButton && interactive"
        variant="inline"
        :class="styles.actionButton"
        :aria-label="actionText"
        @click="onActionClick"
      >
        <slot name="actionIcon">
          <IconBase :icon="iconFilter" :size="16" :stroke-width="1.6" v-bind="iconProps ?? {}" />
        </slot>
      </FieldEdgeButton>
      <KbdKey v-if="shortcut" :class="styles.shortcut" :label="shortcutLabel(shortcut)" aria-hidden="true" />
      <slot name="trailing" />
    </template>
  </Input>
</template>
