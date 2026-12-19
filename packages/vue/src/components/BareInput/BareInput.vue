<script setup lang="ts">
import { computed, ref, useAttrs } from 'vue';
import { clsx } from 'clsx';
import { iconClose } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import { applyInputFormat, defaultFieldHeight, enCommon, type InputFormat } from '@orvain/utils';
import IconBase from '../Icon/IconBase.vue';
import IconButton from '../IconButton/IconButton.vue';
import { useControllableState } from '../../internal/useControllableState';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/BareInput/BareInput.module.css';

/** Box height of the host in px, on the text fields' scale: 32 (text 13), 36 / 40 (14),
 *  44 (14.5), 48 (16) or 60 (14, the 60px field's type); the glyph is 16, or 20 at 48 and 60. */
export type BareInputSize = 32 | 36 | 40 | 44 | 48 | 60;

/**
 * BareInput — the text box that lives inside something else: a search menu,
 * a combobox popover, a tag input, a command palette row or an inline edit
 * field. It has no border, background or ring of its own and fills the height
 * of its host, so the host draws the field and its focus ring (it can use
 * `:focus-within`). Pass the combobox attributes (`role="combobox"`,
 * `aria-expanded`, `aria-controls`, `aria-activedescendant`) when it drives a list.
 * Other attributes (`placeholder`, `aria-label`, `name`, events) land on the `<input>`.
 */
export interface BareInputProps {
  /** Height of the host that draws the field: `32`–`60`, default 44 as every text field. */
  size?: BareInputSize;
  /** Leading glyph (a definition or an icon name, usually `search`): muted at rest, primary while the host has focus. */
  icon?: IconSource;
  /** Shows a × button while there is text. Esc clears the text first. */
  clearable?: boolean;
  /** Accessible name of the × button. Default `common.clearSearch` ("Clear search"). */
  clearLabel?: string;
  /** The text (use with `v-model`). */
  modelValue?: string;
  /** Initial text while uncontrolled. */
  defaultValue?: string;
  type?: string;
  disabled?: boolean;
  /** Rewrites the text after every edit (card number, phone number, amount) and keeps the
   *  caret on the same character. A function, or a ready-made one from `inputFormats`. */
  format?: InputFormat;
  /** Where the text sits in the box. `end` right-aligns digits against a suffix (opacity, angle, position). Default `start`. */
  textAlign?: 'start' | 'center' | 'end';
  /** The field is as wide as its text instead of filling its host: the width follows the characters (at least `minChars`). Pair with `textAlign="end"` and a `suffix`. */
  fitContent?: boolean;
  /** With `fitContent`: the narrowest width in characters (default 1). */
  minChars?: number;
  /** Text after the input, muted and not read out (`%`, `°`, a unit). */
  suffix?: string;
  /** Takes the colour of the host (white on a dark chip) instead of the primary text colour. The placeholder is a softer step of it; a host can set `--bi-placeholder` for another. */
  inheritColor?: boolean;
  /** Takes the font, size and spacing of the host instead of the size's own type (a blank inside running text). */
  inheritFont?: boolean;
  /** Combobox mode: the input itself owns `role="combobox"` (APG combobox with a list popup).
   *  Sets `aria-autocomplete="list"`, `aria-haspopup="listbox"` and `aria-expanded`; Down/Up
   *  open the list, Esc closes it before it clears the text. Drive the rest with `expanded`,
   *  `listboxId` and `activeDescendant`. */
  combobox?: boolean;
  /** Combobox mode: whether the list is open (`aria-expanded`). Default false. */
  expanded?: boolean;
  /** Combobox mode: id of the list (`aria-controls`). */
  listboxId?: string;
  /** Combobox mode: id of the highlighted option (`aria-activedescendant`, only while open). */
  activeDescendant?: string;
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<BareInputProps>(), {
  size: defaultFieldHeight,
  textAlign: 'start',
  fitContent: false,
  minChars: 1,
  suffix: undefined,
  inheritColor: false,
  inheritFont: false,
  icon: undefined,
  clearable: false,
  clearLabel: undefined,
  modelValue: undefined,
  defaultValue: undefined,
  type: 'text',
  disabled: false,
  format: undefined,
  combobox: false,
  expanded: false,
  listboxId: undefined,
  activeDescendant: undefined,
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
  /** The new text, on every edit and when the × button or Esc empties the field. */
  valueChange: [value: string];
  /** After the × button (or Esc) empties the field. In a controlled field, reset your value here. */
  clear: [];
  /** Combobox mode: the host should open (Down/Up) or close (Esc) the list (`v-model:expanded`). */
  'update:expanded': [open: boolean];
  expandedChange: [open: boolean];
}>();

const attrs = useAttrs();
const t = useMessages(enCommon);

const input = ref<HTMLInputElement | null>(null);
const [value, setValue] = useControllableState<string>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue ?? '',
  onChange: (v) => {
    emit('update:modelValue', v);
    emit('valueChange', v);
  },
  name: 'BareInput modelValue',
});

const canClear = computed(() => props.clearable && !props.disabled && value.value !== '');
const clearName = computed(() => props.clearLabel ?? t('common.clearSearch'));
const comboboxAttrs = computed(() =>
  props.combobox
    ? {
        role: 'combobox',
        'aria-autocomplete': 'list' as const,
        'aria-haspopup': 'listbox' as const,
        'aria-expanded': props.expanded ? ('true' as const) : ('false' as const),
        'aria-controls': props.listboxId,
        'aria-activedescendant': props.expanded ? props.activeDescendant : undefined,
      }
    : {},
);
const rootClass = computed(() =>
  clsx(styles.root, styles[`size${props.size}`], props.fitContent && styles.fit, props.inheritColor && styles.inheritColor, props.inheritFont && styles.inheritFont, attrs.class as string | undefined),
);
const rootStyle = computed(() => (props.fitContent ? { '--bi-chars': Math.max(props.minChars, String(value.value ?? '').length) } : undefined));
const inputClass = computed(() => clsx(styles.input, props.textAlign === 'end' && styles.alignEnd, props.textAlign === 'center' && styles.alignCenter));
const inputAttrs = computed(() => {
  const { class: _class, onKeydown: _keydown, onInput: _input, ...rest } = attrs;
  return rest;
});

function onInput(event: Event) {
  const target = event.target as HTMLInputElement;
  applyInputFormat(target, props.format);
  const next = target.value;
  setValue(next);
  const handler = attrs.onInput as ((e: Event) => void) | undefined;
  handler?.(event);
}
function clear() {
  setValue('');
  emit('clear');
  input.value?.focus();
}
function onKeydown(event: KeyboardEvent) {
  (attrs.onKeydown as ((e: KeyboardEvent) => void) | undefined)?.(event);
  if (props.combobox && !event.defaultPrevented) {
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && !props.expanded) {
      event.preventDefault();
      emit('update:expanded', true);
      emit('expandedChange', true);
      return;
    }
    if (event.key === 'Escape' && props.expanded) {
      // Esc closes the list first; a second Esc clears the text.
      event.preventDefault();
      event.stopPropagation();
      emit('update:expanded', false);
      emit('expandedChange', false);
      return;
    }
  }
  if (event.key === 'Escape' && canClear.value && !event.defaultPrevented) {
    // Esc clears first; only an empty field lets Esc reach the host (to close it).
    event.preventDefault();
    event.stopPropagation();
    setValue('');
    emit('clear');
  }
}

defineExpose({ focus: () => input.value?.focus(), input });
</script>

<template>
  <span :class="rootClass" :style="rootStyle">
    <span v-if="icon !== undefined" :class="styles.glyph" aria-hidden="true">
      <IconBase :icon="icon" :size="size === 48 || size === 60 ? 20 : 16" aria-hidden="true" />
    </span>
    <!-- The accessible name comes from the caller's aria-label / aria-labelledby (passed through inputAttrs). -->
    <!-- eslint-disable-next-line vuejs-accessibility/form-control-has-label -->
    <input
      v-bind="{ ...comboboxAttrs, ...inputAttrs }"
      ref="input"
      :type="type"
      :class="inputClass"
      :value="value"
      :disabled="disabled"
      @input="onInput"
      @keydown="onKeydown"
    />
    <span v-if="suffix" :class="styles.suffix" aria-hidden="true">{{ suffix }}</span>
    <IconButton
      v-if="canClear"
      :class="styles.clear"
      :icon="iconClose"
      :size="size === 48 || size === 60 ? 24 : 20"
      shape="round"
      look="tertiary"
      :aria-label="clearName"
      @click="clear"
    />
  </span>
</template>
