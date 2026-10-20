<script setup lang="ts">
import { computed, nextTick, reactive, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconChevronDown } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import { SelectOption } from '../SelectOption';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation, type ListItemProps } from '../../internal/useListNavigation';
import styles from '@orvain/styles/components/ColorValueInput/ColorValueInput.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

/** Figma "Type" axis — the colour-value format the field expects. */
export type ColorInputFormat = 'Hex' | 'RGB' | 'CSS';

export interface ColorValueInputProps {
  /** Controlled selected format (Figma "Type"). */
  type?: ColorInputFormat;
  /** Initial format when uncontrolled. Defaults to "Hex" (Figma default variant). */
  defaultType?: ColorInputFormat;
  /** Accessible label for the format-selector trigger. */
  typeLabel?: string;
  /** Disabled state — locks both the selector and the input. */
  disabled?: boolean;
  /** Error state — the value could not be parsed. Sets `aria-invalid` on the
   *  input and paints the field red (Figma's "Verify" step, role-implied). */
  invalid?: boolean;
  /** Field text (v-model). */
  modelValue?: string;
  /** Initial field text when uncontrolled; seeds the initially selected format. */
  defaultValue?: string;
  /** Native input placeholder — defaults to the per-format example. */
  placeholder?: string;
  /** Native input id. */
  id?: string;
  /** Overrides forwarded to every `<Icon>` rendered by this component (2 instances).
   *  @example <ColorValueInput :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
}

const props = withDefaults(defineProps<ColorValueInputProps>(), {
  defaultType: 'Hex',
  typeLabel: 'Color format',
  disabled: false,
  invalid: false,
  modelValue: undefined,
});
const { ariaLabel, restAttrs } = useAriaLabel(() => 'Color value');
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
  (e: 'update:type', type: ColorInputFormat): void;
  (e: 'typeChange', type: ColorInputFormat): void;
}>();

/** Figma symbol order: Hex → RGB → CSS. */
const FORMATS: ColorInputFormat[] = ['Hex', 'RGB', 'CSS'];

/** Per-format example value (Figma sample text) — used as the placeholder and as
 *  the per-format seed so switching format reflects that format's value. */
const SAMPLE: Record<ColorInputFormat, string> = {
  Hex: '#335CFF',
  RGB: '0',
  CSS: 'rgba (0, 92, 248, 1)',
};

const generated = useId();
const inputId = computed(() => props.id ?? `${generated}-cit`);
const listId = computed(() => `${inputId.value}-list`);

const [activeType, setActiveType] = useControllableState<ColorInputFormat>({
  value: () => props.type,
  defaultValue: props.defaultType,
  onChange: (format) => {
    emit('update:type', format);
    emit('typeChange', format);
  },
  name: 'ColorValueInput type',
});

const resolvedPlaceholder = computed(() => props.placeholder ?? SAMPLE[activeType.value]);

/* Per-format value — switching format shows that format's value (the Figma
   sample, or whatever the user has typed for it). `modelValue` seeds the
   initially-selected format and keeps it in sync if the parent updates it. */
const values = reactive<Record<ColorInputFormat, string>>({ ...SAMPLE });
const seed = props.modelValue || props.defaultValue;
if (seed !== undefined) values[props.type ?? props.defaultType] = seed;
const fieldValue = computed(() => values[activeType.value]);
watch(
  () => props.modelValue,
  (next) => {
    if (next !== undefined && next !== values[activeType.value]) {
      values[activeType.value] = next;
    }
  },
);

const isOpen = ref(false);
const triggerRef = ref<HTMLButtonElement | null>(null);
const listRef = ref<HTMLUListElement | null>(null);
const { present: listPresent } = usePresence(() => isOpen.value, listRef);
// 6px under the type selector; flips above it when there's no room below.
useFloating({
  open: () => listPresent.value,
  anchor: () => triggerRef.value?.parentElement,
  floating: () => listRef.value,
  options: () => ({ offset: 6 }),
});
const optionEls: (HTMLElement | null)[] = [];
// Roving focus; the option holding focus draws the Select's keyboard-active row.
const nav = useListNavigation({
  count: FORMATS.length,
  getLabel: (i) => FORMATS[i]!,
});
const { activeIndex, setActiveIndex } = nav;

/* Options stay tabindex -1 (not a roving Tab stop), so Tab leaves the list
   (and closes it) instead of stepping into it. */
function optionProps(index: number): ListItemProps {
  const { ref: register, onFocus } = nav.getItemProps(index);
  return {
    tabindex: -1,
    onFocus,
    ref: (el) => {
      // SelectOption components: keep their root <li> for the focus on open.
      optionEls[index] = (el as { $el?: HTMLElement } | null)?.$el ?? null;
      register?.(el);
    },
  };
}

/* On open, move focus onto the selected option (APG listbox popup). */
watch(isOpen, async (open) => {
  if (!open) return;
  await nextTick();
  optionEls[Math.max(0, FORMATS.indexOf(activeType.value))]?.focus();
});

function closeList() {
  isOpen.value = false;
}

function openList() {
  isOpen.value = true;
}

useDismiss({
  open: isOpen,
  ignore: [triggerRef, listRef],
  onDismiss: (reason) => {
    closeList();
    if (reason === 'escape') {
      triggerRef.value?.focus();
      return;
    }
    /* The focused option unmounts with the list: hand focus back to the trigger,
       but only when it fell to <body> (a click on another control keeps focus there). */
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) {
        triggerRef.value?.focus({ preventScroll: true });
      }
    });
  },
});

function onTriggerClick() {
  if (props.disabled) return;
  if (isOpen.value) closeList();
  else openList();
}

function onSelect(format: ColorInputFormat) {
  setActiveType(format);
  closeList();
  triggerRef.value?.focus();
}

/* ArrowDown/ArrowUp on the closed trigger open the list (APG). */
function onTriggerKeyDown(e: KeyboardEvent) {
  if (props.disabled || isOpen.value) return;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    openList();
  }
}

function onListKeyDown(e: KeyboardEvent) {
  if (nav.onKeyDown(e)) return;
  switch (e.key) {
    case 'Tab':
      closeList();
      return;
    case 'Enter':
    case ' ': {
      const format = FORMATS[activeIndex.value];
      if (!format) return;
      e.preventDefault();
      onSelect(format);
      return;
    }
    default:
      return;
  }
}

function onInput(event: Event) {
  const next = (event.target as HTMLInputElement).value;
  values[activeType.value] = next;
  emit('update:modelValue', next);
  emit('valueChange', next);
}

const rootClass = computed(() => clsx(styles.root, props.disabled && styles.disabled));
</script>

<template>
  <div :class="rootClass" v-bind="restAttrs()">
    <div :class="styles.selector">
      <button
        ref="triggerRef"
        type="button"
        :class="styles.trigger"
        :disabled="disabled"
        aria-haspopup="listbox"
        :aria-expanded="isOpen"
        :aria-controls="isOpen ? listId : undefined"
        @click="onTriggerClick"
        @keydown="onTriggerKeyDown"
      >
        <!-- Name starts with the visible format ("Hex Color format"), WCAG 2.5.3. -->
        <span :class="styles.triggerLabel">{{ activeType }}</span>
        <span :class="styles.srOnly"> {{ typeLabel }}</span>
        <span :class="[styles.chevron, isOpen && styles.chevronOpen]" aria-hidden="true">
          <!-- Figma 28px chevron frame at a 0.8px stroke (0.7 × 28/24). -->
          <IconBase :icon="iconChevronDown" :size="28" :stroke-width="0.7" v-bind="iconProps ?? {}" />
        </span>
      </button>

      <ul
        v-if="listPresent"
        :id="listId"
        ref="listRef"
        role="listbox"
        :aria-label="typeLabel"
        :class="[floatingClass, styles.list]"
      >
        <SelectOption
          v-for="(format, index) in FORMATS"
          :key="format"
          v-bind="optionProps(index)"
          :class="styles.listItem"
          :value="format"
          :label="format"
          :selected="format === activeType"
          :active="activeIndex === index"
          @blur="setActiveIndex(-1)"
          @click="onSelect(format)"
          @keydown="onListKeyDown"
        />
      </ul>
    </div>

    <div :class="[styles.field, invalid && styles.fieldInvalid]">
      <input
        :id="inputId"
        type="text"
        :class="styles.input"
        :placeholder="resolvedPlaceholder"
        :value="fieldValue"
        :disabled="disabled"
        :aria-label="ariaLabel"
        :aria-invalid="invalid || undefined"
        @input="onInput"
      />
    </div>
  </div>
</template>
