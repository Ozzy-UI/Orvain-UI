<script setup lang="ts">
import { computed, ref, useAttrs, useId, watch } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconClose, iconFilter, iconSearch } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import FieldHintText from '../FieldHintText/FieldHintText.vue';
import FieldHeader from '../../internal/FieldHeader.vue';
import { useFieldInteraction } from '../../internal/useFieldInteraction';
import FieldEdgeButton from '../../internal/FieldEdgeButton.vue';
import styles from '@orvain/styles/components/SearchField/SearchField.module.css';

export type SearchFieldState = 'default' | 'error';
/** `md` = Figma's 60px field; `sm` = the 40px field of filter rows and toolbars. */
export type SearchFieldSize = 'sm' | 'md';

export interface SearchFieldProps {
  /** Figma "State" axis. */
  state?: SearchFieldState;
  /** Figma "Pill" axis — full-radius field when true. */
  pill?: boolean;
  /** Field height: `md` (60px, default) or `sm` (40px, for filter rows and
   *  toolbars whose other tools are 40px); the filter box scales to 32px. */
  size?: SearchFieldSize;
  /** Figma "Shadow" axis — adds xs drop shadow on the field and switches the
   *  trailing action button to its skeuomorphic style. */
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
  /** Header hint line below the title. */
  hint?: string;
  /** Footer message. */
  message?: string;
  /** Footer info note (right-aligned). */
  infoNote?: string;
  /** Accessible label for the trailing action button. */
  actionLabel?: string;
  /** Show a clear (×) button while the field holds text (website "Search
   *  people"). Clearing empties the field and returns focus to it. Default false. */
  clearable?: boolean;
  /** Accessible label for the clear button. */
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
  /** Native input placeholder. */
  placeholder?: string;
  /** Native input id. */
  id?: string;
  /** Overrides forwarded to every `<Icon>` rendered by this component (4 instances).
   *  @example <SearchField :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

defineOptions({ inheritAttrs: false });

// Accessible-name attributes belong on the <input> (React forwards them via
// `...rest`); everything else (class, style, data-*) stays on the root.
const attrs = useAttrs();
const INPUT_ATTRS = [
  'aria-label',
  'aria-labelledby',
  // Combobox wiring (e.g. SearchWithSuggestions) also belongs on the input.
  'role',
  'aria-expanded',
  'aria-controls',
  'aria-autocomplete',
  'aria-activedescendant',
  'autocomplete',
  'spellcheck',
];
const inputAttrs = computed(() =>
  Object.fromEntries(Object.entries(attrs).filter(([k]) => INPUT_ATTRS.includes(k))),
);
const rootAttrs = computed(() =>
  Object.fromEntries(Object.entries(attrs).filter(([k]) => !INPUT_ATTRS.includes(k))),
);

const props = withDefaults(defineProps<SearchFieldProps>(), {
  state: 'default',
  pill: false,
  size: 'md',
  shadow: false,
  required: false,
  optional: true,
  showLabelInfo: true,
  labelInfoFancy: false,
  actionLabel: 'Filter',
  hideActionButton: false,
  clearable: false,
  clearLabel: 'Clear search',
  disabled: false,
  readOnly: false,
  modelValue: '',
  placeholder: 'Type or search for anything...',
});

defineSlots<{
  /** Overrides the search glyph. */
  leftIcon?(): unknown;
  /** Content between the search glyph and the text, e.g. a filter chip. */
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

const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-sf`);
const messageId = computed(() => `${inputId.value}-msg`);
const hintId = computed(() => `${inputId.value}-hint`);

const inputRef = ref<HTMLInputElement | null>(null);
defineExpose({ focus: () => inputRef.value?.focus(), input: inputRef });
const { interaction, onFieldPointerDown, onInputFocus, onInputBlur } = useFieldInteraction(
  inputRef,
  () => props.disabled,
);

const isError = computed(() => props.state === 'error');
const showHeader = computed(() => !!props.label);

const describedBy = computed(() => {
  const ids: string[] = [];
  if (showHeader.value && props.hint) ids.push(hintId.value);
  if (props.message) ids.push(messageId.value);
  return ids.length ? ids.join(' ') : undefined;
});

const rootClass = computed(() =>
  clsx(
    styles.root,
    isError.value && styles.error,
    props.pill && styles.pill,
    props.size === 'sm' && styles.sizeSm,
    props.shadow && styles.shadow,
    props.disabled && styles.disabled,
    props.readOnly && !props.disabled && styles.readonly,
  ),
);

const fieldClass = computed(() =>
  clsx(
    styles.field,
    interaction.value === 'active' && styles.active,
    interaction.value === 'focused' && styles.focusedRing,
  ),
);

function onInput(event: Event) {
  localValue.value = (event.target as HTMLInputElement).value;
  emit('update:modelValue', localValue.value);
  emit('valueChange', localValue.value);
}

function clear() {
  localValue.value = '';
  emit('update:modelValue', '');
  emit('valueChange', '');
  inputRef.value?.focus();
  emit('clear');
}

function onActionClick(event: MouseEvent) {
  emit('action', event);
}
</script>

<template>
  <div
    v-bind="rootAttrs"
    :class="rootClass"
    :aria-disabled="disabled || undefined"
    :data-state="state"
    :data-pill="pill || undefined"
    :data-size="size"
    :data-shadow="shadow || undefined"
    :data-readonly="readOnly || undefined"
    :data-interaction="interaction"
  >
    <FieldHeader
      v-if="showHeader"
      :label="label!"
      :html-for="inputId"
      :required="required"
      :optional="optional"
      :show-label-info="showLabelInfo"
      :label-info-fancy="labelInfoFancy"
      :hint="hint"
      :hint-id="hintId"
      :icon-props="iconProps"
    />

    <div :class="fieldClass" @pointerdown="onFieldPointerDown">
      <span :class="styles.leftIcon" aria-hidden="true">
        <slot name="leftIcon">
          <!-- sm: Figma Icons/search 16px, 1px stroke = 1.5 on the 24-unit glyph. -->
          <IconBase
            v-if="size === 'sm'"
            :icon="iconSearch"
            :size="16"
            :stroke-width="1.5"
            v-bind="iconProps ?? {}"
          />
          <IconBase v-else :icon="iconSearch" :size="20" v-bind="iconProps ?? {}" />
        </slot>
      </span>

      <!-- Content between the search icon and the text, e.g. a filter chip. -->
      <slot name="leading" />

      <input
        :id="inputId"
        ref="inputRef"
        type="search"
        :class="styles.input"
        :placeholder="placeholder"
        :value="localValue"
        :disabled="disabled"
        :readonly="readOnly"
        :aria-invalid="isError || undefined"
        :aria-required="required || undefined"
        :aria-describedby="describedBy"
        v-bind="inputAttrs"
        @input="onInput"
        @focus="onInputFocus"
        @blur="onInputBlur"
      />

      <FieldEdgeButton
        v-if="clearable && localValue !== '' && !disabled && !readOnly"
        variant="inline"
        :class="styles.clearButton"
        :aria-label="clearLabel"
        @click="clear"
      >
        <IconBase :icon="iconClose" :size="16" v-bind="iconProps ?? {}" />
      </FieldEdgeButton>

      <FieldEdgeButton
        v-if="!hideActionButton && !disabled && !readOnly"
        variant="inline"
        :class="styles.actionButton"
        :aria-label="actionLabel"
        @click="onActionClick"
      >
        <span :class="styles.actionBox" data-edge-box="">
          <slot name="actionIcon">
            <!-- Figma Icons/filter 12px, 0.8px stroke (1.6 on the 24-unit glyph). -->
            <IconBase :icon="iconFilter" :size="16" :stroke-width="1.6" v-bind="iconProps ?? {}" />
          </slot>
        </span>
      </FieldEdgeButton>

      <!-- Content at the end of the field, e.g. a shortcut hint or a menu button. -->
      <slot name="trailing" />
    </div>

    <!-- Figma "Footer Hint Text" — always rendered so it acts as a polite
         live region: a message that appears later is announced. -->
    <FieldHintText
      :id="messageId"
      :class="styles.footer"
      :state="disabled ? 'disabled' : state"
      :hint="message"
      :info="infoNote"
      :icon-props="iconProps"
    />
  </div>
</template>