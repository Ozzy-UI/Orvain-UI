<script setup lang="ts">
/**
 * DatePickerInput — field + calendar trigger that opens `<DatePicker>` in a
 * popover following the WAI-ARIA APG date-picker dialog pattern.
 *
 * Figma has no "Date Input" trigger for this component, so the field reuses
 * the system Text Input look (60px, r16, as wide as the 368px card). The
 * behaviour is what the QA review asks for: `aria-haspopup="dialog"` +
 * `aria-expanded` trigger, `role="dialog"` popover, focus moves to the
 * selected / today day on open, Escape and Cancel close it and return focus
 * to the trigger, Save commits the value.
 */
import { computed, nextTick, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { toISODate } from '@orvain/utils';
import IconBase from '../Icon/IconBase.vue';
import { iconCalendar } from '@orvain/icons';
import DatePicker from './DatePicker.vue';
import FieldEdgeButton from '../../internal/FieldEdgeButton.vue';
import type { DatePickerProps } from './DatePicker.vue';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { usePresence } from '../../internal/usePresence';
import FormValue from '../../internal/FormValue.vue';
import { useFocusOut, useFormReset } from '../../internal/formField';
import { floatingClass, useFloating } from '../../internal/useFloating';
import styles from '@orvain/styles/components/DatePicker/DatePickerInput.module.css';

export interface DatePickerInputProps {
  /**
   * Form field name. Submits the committed date as an ISO `yyyy-mm-dd`
   * string (the local calendar day, as `<input type="date">` does), or an
   * empty string when no date is set.
   */
  name?: string;
  /** Id of the `<form>` the field belongs to when it isn't inside it (native `form` attribute). */
  form?: string;
  /** No date blocks a native form submit (constraint validation). */
  required?: boolean;
  /** Committed date (`v-model`). */
  modelValue?: Date | null;
  /** Initial committed date for uncontrolled use. */
  defaultValue?: Date | null;
  /** Open state of the popover (`v-model:open`). */
  open?: boolean;
  /** Initial open state for uncontrolled use. */
  defaultOpen?: boolean;
  /** BCP 47 locale for the field text and the picker. */
  locale?: string;
  /** Format the committed date in the field. Default: locale `dd/mm/yyyy`-style digits. */
  formatValue?: (date: Date) => string;
  /** Field placeholder when no date is committed. */
  placeholder?: string;
  /** Accessible name of the (read-only) text field. */
  inputAriaLabel?: string;
  /** Accessible name of the calendar trigger button. */
  triggerAriaLabel?: string;
  /** Accessible name of the popover dialog. */
  dialogAriaLabel?: string;
  /** Disable the field and trigger. */
  disabled?: boolean;
  /** Props forwarded to the inner `<DatePicker>` (selection is owned here). */
  pickerProps?: Omit<Partial<DatePickerProps>, 'modelValue' | 'defaultValue'>;
}

const props = withDefaults(defineProps<DatePickerInputProps>(), {
  modelValue: undefined,
  defaultValue: null,
  open: undefined,
  defaultOpen: false,
  locale: 'en-GB',
  placeholder: 'DD/MM/YYYY',
  inputAriaLabel: 'Date',
  triggerAriaLabel: 'Choose date',
  dialogAriaLabel: 'Choose date',
  disabled: false,
  required: false,
});

const emit = defineEmits<{
  (e: 'update:modelValue', date: Date | null): void;
  (e: 'valueChange', date: Date | null): void;
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean): void;
  /** Focus left the whole field, popover included. */
  (e: 'blur', event: FocusEvent): void;
}>();

const FOCUSABLE =
  'button:not([disabled]):not([tabindex="-1"]), input:not([disabled]), [tabindex="0"]';

const dialogId = `orvain-datepickerinput-${useId()}-dialog`;
const [valueRef, commit, isControlled] = useControllableState<Date | null>({
  value: () => props.modelValue,
  defaultValue: props.defaultValue,
  onChange: (v) => {
    emit('update:modelValue', v);
    emit('valueChange', v);
  },
  name: 'DatePickerInput modelValue',
});
const [isOpen, setOpenState] = useControllableState<boolean>({
  value: () => props.open,
  defaultValue: props.defaultOpen,
  onChange: (v) => {
    emit('update:open', v);
    emit('openChange', v);
  },
  name: 'DatePickerInput open',
});
// Working selection inside the open popover — only Save commits it.
const draft = ref<Date | null>(valueRef.value);

const rootEl = ref<HTMLDivElement | null>(null);
const triggerEl = ref<InstanceType<typeof FieldEdgeButton> | null>(null);
const dialogEl = ref<HTMLDivElement | null>(null);
const { present: popoverPresent } = usePresence(() => isOpen.value, dialogEl);
// 8px under the field, start-aligned; above it when there is no room below and
// more room above. Placed before the day takes focus, so the page never
// scrolls to reveal the dialog.
useFloating({
  open: () => popoverPresent.value,
  anchor: () => rootEl.value,
  floating: () => dialogEl.value,
  options: () => ({ offset: 8 }),
});

/** focus() lands on the calendar trigger (the field's focus target). */
defineExpose({ focus: () => triggerEl.value?.focus() });
const focusOut = useFocusOut((event) => emit('blur', event));
useFormReset(rootEl, () => props.form, () => {
  if (!isControlled.value) commit(props.defaultValue);
});

function setOpen(next: boolean, returnFocus = false) {
  if (next) draft.value = valueRef.value;
  setOpenState(next);
  if (!next && returnFocus) triggerEl.value?.focus();
}

// Escape closes and returns focus to the trigger; a press outside closes
// without committing and leaves focus where the press put it, or returns it
// to the trigger when it landed on nothing focusable.
useDismiss({
  open: isOpen,
  ignore: [rootEl],
  onDismiss: (reason, event) => {
    if (reason === 'escape') {
      setOpen(false, true);
      return;
    }
    setOpen(false);
    const target = event.target as HTMLElement | null;
    if (!target?.closest?.('button, a[href], input, select, textarea, [tabindex]')) {
      requestAnimationFrame(() => triggerEl.value?.focus({ preventScroll: true }));
    }
  },
});

// On open: reset the draft and move focus to the grid's tab stop
// (selected day, else today, else the first selectable day).
watch(
  isOpen,
  async (open) => {
    if (typeof document === 'undefined' || !open) return;
    draft.value = valueRef.value;
    await nextTick();
    dialogEl.value
      ?.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')
      ?.focus({ preventScroll: true });
  },
  { immediate: true },
);

// aria-modal: keep Tab inside the dialog. The dialog isn't a control, so
// the trap listens on it directly (as `trapFocus` in @orvain/utils does).
watch(dialogEl, (dialog, _, onCleanup) => {
  if (!dialog) return;
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Tab') return;
    const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
    if (items.length === 0) return;
    const first = items[0]!;
    const last = items[items.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };
  dialog.addEventListener('keydown', onKeyDown);
  onCleanup(() => dialog.removeEventListener('keydown', onKeyDown));
});

const displayValue = computed(() => {
  const v = valueRef.value;
  if (!v) return '';
  if (props.formatValue) return props.formatValue(v);
  return new Intl.DateTimeFormat(props.locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(v);
});

const pickerDefaultMonth = computed<Date | undefined>(
  () => valueRef.value ?? props.pickerProps?.today ?? undefined,
);

function handleSave() {
  commit(draft.value);
  setOpen(false, true);
}
</script>

<template>
  <div
    ref="rootEl"
    :class="clsx(styles.root, disabled && styles.disabled)"
    :data-state="isOpen ? 'open' : 'closed'"
    v-on="focusOut"
  >
    <div :class="styles.field">
      <input
        type="text"
        readonly
        :class="styles.input"
        :value="displayValue"
        :placeholder="placeholder"
        :aria-label="inputAriaLabel"
        :aria-required="required || undefined"
        :disabled="disabled"
        @click="!disabled && setOpen(true)"
      />
      <FieldEdgeButton
        ref="triggerEl"
        variant="inline"
        :class="styles.trigger"
        :aria-label="triggerAriaLabel"
        aria-haspopup="dialog"
        :aria-expanded="isOpen"
        :aria-controls="isOpen ? dialogId : undefined"
        :disabled="disabled"
        @click="setOpen(!isOpen, isOpen)"
      >
        <IconBase
          :icon="iconCalendar"
          :size="20"
          :stroke-width="1.5"
          aria-hidden="true"
        />
      </FieldEdgeButton>
    </div>

    <FormValue
      :name="name"
      :form="form"
      :value="toISODate(valueRef)"
      :required="required"
      :disabled="disabled"
      @focus-request="triggerEl?.focus()"
    />

    <div
      v-if="popoverPresent"
      :id="dialogId"
      ref="dialogEl"
      role="dialog"
      aria-modal="true"
      :aria-label="dialogAriaLabel"
      :class="[floatingClass, styles.popover]"
    >
      <DatePicker
        :locale="locale"
        :fixed-weeks="true"
        :default-month="pickerDefaultMonth"
        v-bind="pickerProps"
        :model-value="draft"
        @value-change="(d: Date) => (draft = d)"
        @reset="draft = null"
        @cancel="setOpen(false, true)"
        @save="handleSave"
      />
    </div>
  </div>
</template>
