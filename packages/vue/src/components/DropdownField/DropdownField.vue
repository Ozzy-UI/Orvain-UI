<script setup lang="ts">
import { computed, nextTick, provide, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import IconBase from '../Icon/IconBase.vue';
import { iconInfoCircle } from '@orvain/icons';
import { DropdownFieldContextKey, type SelectOptionEntry } from './context';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import FormValue from '../../internal/FormValue.vue';
import { useFocusOut, useFormReset } from '../../internal/formField';
import { sameList } from '@orvain/utils';
import styles from '@orvain/styles/components/DropdownField/DropdownField.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';

export type DropdownFieldState = 'default' | 'error' | 'success' | 'warning';

/** Field height mode — sm 48 / md 60 (Figma sheet) / lg 68. */
export type DropdownFieldSize = 'xs' | 'sm' | 'md' | 'lg';

export interface DropdownFieldProps {
  /**
   * Form field name. The value is submitted as one hidden input carrying the
   * selected option's `value` (an empty string when nothing is selected), or,
   * with `multiple`, one entry per selected value under the same name
   * (`formData.getAll(name)`), nothing when empty.
   */
  name?: string;
  /** Id of the `<form>` the field belongs to when it isn't inside it (native `form` attribute). */
  form?: string;
  /** Controlled value — a string when single-select, `string[]` when `multiple`. */
  modelValue?: string | string[];
  /** Initial value when uncontrolled. */
  defaultValue?: string | string[];
  placeholder?: string;
  /** Header title text. Header is shown when `label` is set. */
  label?: string;
  /** Renders the muted "(Optional)" suffix after the title when `required` is false. */
  optional?: boolean;
  /** Renders the small info icon at the end of the title row. */
  showLabelInfo?: boolean;
  /** Header hint line below the title (Figma "Field Header Label [1.0]"). */
  hint?: string;
  /** Neutral hint text below the field. Shown when `state` is `default`. */
  helperText?: string;
  /** Error message below the field. Shown when `state` is `error` (falls back to `helperText`). */
  errorText?: string;
  /** Footer info note — right-aligned trailing text (Figma footer "Info Here"). */
  infoNote?: string;
  /** Disabled state — flat surface, no border, no chevron, menu can't open. */
  disabled?: boolean;
  /**
   * Read-only — the committed value is shown and the field stays focusable,
   * but it can't be opened or changed (no chevron). Unlike `disabled` it
   * still submits.
   */
  readOnly?: boolean;
  /**
   * Renders the red asterisk next to the title and makes an empty field
   * block a native form submit (constraint validation).
   */
  required?: boolean;
  /** Figma "Pill" axis — rounds the field to a full pill. */
  pill?: boolean;
  /** Figma "Shadow" axis — adds the xs drop shadow on the field. */
  shadow?: boolean;
  /** Figma "State" axis — drives the border colour + footer message shown. */
  state?: DropdownFieldState;
  /** Multi-select — value/change become `string[]`, options render checkboxes,
   *  and picking an option doesn't close the menu. */
  multiple?: boolean;
  /** Renders an editable filter input inside the field instead of a static trigger. */
  searchable?: boolean;
  /** Loading state — replaces the trailing chevron with a spinner; menu won't open. */
  loading?: boolean;
  /**
   * Pins the field geometry to one mode — xs 40px (inline rows) / sm 48px /
   * md 60px (Figma sheet) / lg 68px. Omitted, the field follows the
   * viewport (48 → 60 at 768px → 68 at 1024px). The menu scales with it:
   * compact rows for xs / sm, Figma's panel for md / lg.
   */
  size?: DropdownFieldSize;
  id?: string;
  /** Uncontrolled — open the menu on mount (Storybook / testing). */
  defaultOpen?: boolean;
}

const props = withDefaults(defineProps<DropdownFieldProps>(), {
  placeholder: 'Select...',
  optional: false,
  showLabelInfo: false,
  disabled: false,
  readOnly: false,
  required: false,
  pill: false,
  shadow: false,
  state: 'default',
  multiple: false,
  searchable: false,
  loading: false,
  defaultOpen: false,
});
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | string[]): void;
  (e: 'valueChange', value: string | string[]): void;
  /** Focus left the whole field (not a move between its own parts). */
  (e: 'blur', event: FocusEvent): void;
}>();

defineSlots<{
  /** `<SelectOption>` / `<SelectGroup>` rows that populate the menu. */
  default?(): unknown;
}>();

const generated = useId();
const selectId = computed(() => props.id ?? `${generated}-sel`);
const listId = computed(() => `${selectId.value}-list`);
const footerId = computed(() => `${selectId.value}-footer`);
const hintId = computed(() => `${selectId.value}-hint`);

function toArray(v: string | string[] | undefined): string[] {
  return v == null ? [] : Array.isArray(v) ? v : [v];
}

const [selectedValues, commit, isControlled] = useControllableState<string[]>({
  value: () => (props.modelValue === undefined ? undefined : toArray(props.modelValue)),
  defaultValue: toArray(props.defaultValue),
  onChange: (next) => {
    const out = props.multiple ? next : (next[0] ?? '');
    emit('update:modelValue', out);
    emit('valueChange', out);
  },
  name: 'Select value',
});

const canInteract = computed(() => !props.disabled && !props.readOnly && !props.loading);

const isOpen = ref(props.defaultOpen && canInteract.value);
const query = ref('');
const activeValue = ref<string | undefined>(undefined);

const rootRef = ref<HTMLDivElement | null>(null);
const inputRef = ref<HTMLInputElement | null>(null);
const chevronRef = ref<HTMLButtonElement | null>(null);
const menuRef = ref<HTMLDivElement | null>(null);
const { present: menuPresent } = usePresence(() => isOpen.value, menuRef);

defineExpose({ focus: () => inputRef.value?.focus() });

const focusOut = useFocusOut((event) => emit('blur', event));
useFormReset(rootRef, () => props.form, () => {
  if (isControlled.value) return;
  const initial = toArray(props.defaultValue);
  commit((prev) => (sameList(prev, initial) ? prev : initial));
});

// ── Registered <SelectOption> entries (template-order, populated on mount) ──
const registeredOptions = ref<SelectOptionEntry[]>([]);

function register(entry: SelectOptionEntry) {
  if (registeredOptions.value.some((o) => o.value === entry.value)) return;
  registeredOptions.value = [...registeredOptions.value, entry];
}
function unregister(value: string) {
  registeredOptions.value = registeredOptions.value.filter((o) => o.value !== value);
}

const filteredOptions = computed(() => {
  if (!props.searchable) return registeredOptions.value;
  const q = query.value.trim().toLowerCase();
  if (!q) return registeredOptions.value;
  return registeredOptions.value.filter((o) => o.label.toLowerCase().includes(q));
});
const filteredValues = computed(() => new Set(filteredOptions.value.map((o) => o.value)));
const enabledValues = computed(() => filteredOptions.value.filter((o) => !o.disabled).map((o) => o.value));

function isVisible(value: string): boolean {
  return filteredValues.value.has(value);
}

// Options render themselves from the context, so the active row is kept as
// a value; the navigation hook works on its index in the filtered list.
const nav = useListNavigation({
  count: () => filteredOptions.value.length,
  isDisabled: (i) => !!filteredOptions.value[i]?.disabled,
  getLabel: (i) => filteredOptions.value[i]?.label ?? '',
  activeIndex: () => filteredOptions.value.findIndex((o) => o.value === activeValue.value),
  onActiveIndexChange: (i) => {
    activeValue.value = filteredOptions.value[i]?.value;
  },
  focusStrategy: 'activedescendant',
});

// Seed the active option from the current selection when possible, so
// opening a Select whose value is (say) the last option highlights it and
// ArrowDown walks from there. Only fall back to the first enabled option
// when the selection is not itself enabled.
watch(enabledValues, (next) => {
  const first = selectedValues.value.find((v) => next.includes(v));
  if (first !== undefined) {
    activeValue.value = first;
    return;
  }
  if (!next.includes(activeValue.value ?? '')) activeValue.value = next[0];
});

// Option order, not click order — a multi value reads the same way the
// menu lists it.
const selectedOptions = computed(() =>
  registeredOptions.value.filter((o) => selectedValues.value.includes(o.value)),
);
// Long multi selections summarise as "Apple, Cherry +2".
const MULTI_SUMMARY_MAX = 2;

/** Smallest gap kept between a menu that outgrows its trigger and the viewport edge. */
const MENU_VIEWPORT_MARGIN = 8;
/** Size-dependent gap between the component and its menu (CSS). */
const menuOffset = (root: Element | null) =>
  (root && parseFloat(getComputedStyle(root).getPropertyValue('--sel-menu-offset'))) || 16;
const displayText = computed(() => {
  const labels = selectedOptions.value.map((o) => o.label);
  return labels.length > MULTI_SUMMARY_MAX
    ? `${labels.slice(0, MULTI_SUMMARY_MAX).join(', ')} +${labels.length - MULTI_SUMMARY_MAX}`
    : labels.join(', ');
});
// Figma "Filled": the single selected option's icon + sub-label ride along
// in the trigger.
const selectedSingle = computed(() => (!props.multiple ? selectedOptions.value[0] : undefined));
const isFiltering = computed(() => props.searchable && isOpen.value);
const leadIcon = computed(() => (!isFiltering.value ? selectedSingle.value?.icon : undefined));
const subLabel = computed(() => (!props.searchable ? selectedSingle.value?.subLabel : undefined));
const fieldValue = computed(() => {
  if (isFiltering.value) return query.value;
  return subLabel.value ? `${displayText.value} ${subLabel.value}` : displayText.value;
});
const showChevron = computed(() => !props.loading && !props.disabled && !props.readOnly);

function openMenu(seedFromSelection = true) {
  if (!canInteract.value || isOpen.value) return;
  if (seedFromSelection) {
    // Seed the active row from the selection so the menu opens on it.
    const sel = enabledValues.value.find((v) => selectedValues.value.includes(v));
    if (sel !== undefined) activeValue.value = sel;
  }
  isOpen.value = true;
}
function closeMenu() {
  if (!isOpen.value) return;
  isOpen.value = false;
  query.value = '';
}

// The menu sits in the top layer but stays a DOM child of the root.
useDismiss({
  open: isOpen,
  ignore: [rootRef, menuRef],
  onDismiss: (reason) => {
    closeMenu();
    if (reason === 'escape') inputRef.value?.focus();
  },
});

// The menu sits in the top layer, --sel-menu-offset below the component, at
// least as wide as it (it may grow past its right edge and then shifts left
// to stay in the viewport); it flips above the component when there's more
// room there, and follows the field on scroll / resize.
useFloating({
  open: () => menuPresent.value,
  anchor: () => rootRef.value,
  floating: () => menuRef.value,
  options: () => ({ padding: MENU_VIEWPORT_MARGIN }),
  measure: () => ({ offset: menuOffset(rootRef.value) }),
});

// Keep the keyboard-active row in view in a scrolling menu. Pointer hover
// also moves the active row, but must not scroll the list under the cursor.
let hoverNav = false;
watch(
  [isOpen, activeValue],
  () => {
    if (hoverNav) {
      hoverNav = false;
      return;
    }
    const menu = menuRef.value;
    const row =
      isOpen.value && activeValue.value != null
        ? document.getElementById(`${selectId.value}-opt-${activeValue.value}`)
        : null;
    if (!menu || !row) return;
    // Scroll the menu only (not `scrollIntoView`, which would also scroll
    // the page / Storybook docs when a menu mounts open).
    const pad = parseFloat(getComputedStyle(menu).paddingTop) || 0;
    const m = menu.getBoundingClientRect();
    const rr = row.getBoundingClientRect();
    if (rr.top < m.top + pad) menu.scrollTop -= m.top + pad - rr.top;
    else if (rr.bottom > m.bottom - pad) menu.scrollTop += rr.bottom - (m.bottom - pad);
  },
  { flush: 'post' },
);

function selectOption(value: string, disabled: boolean) {
  if (disabled || !canInteract.value) return;
  if (props.multiple) {
    const next = selectedValues.value.includes(value)
      ? selectedValues.value.filter((v) => v !== value)
      : [...selectedValues.value, value];
    commit(next);
  } else {
    // Re-picking the selected option is a no-op (no update:modelValue / valueChange).
    commit((prev) => (prev.length === 1 && prev[0] === value ? prev : [value]));
    closeMenu();
    // Focus never left the input (rows cancel mousedown); this is a safety
    // net and can't re-open the menu, since focus alone doesn't open it.
    nextTick(() => inputRef.value?.focus());
  }
}

function setActive(value: string) {
  if (activeValue.value === value) return;
  hoverNav = true;
  activeValue.value = value;
}

provide(DropdownFieldContextKey, {
  get selectId() {
    return selectId.value;
  },
  multiple: computed(() => props.multiple),
  selectedValues,
  activeValue,
  query,
  searchable: computed(() => props.searchable),
  isVisible: (value: string) => isVisible(value),
  select: selectOption,
  setActive,
  register,
  unregister,
});

function handleInputChange(e: Event) {
  if (!props.searchable) return;
  // While closed the input shows the committed label; start the filter from
  // what was typed instead of appending to it ("Banana" + "c").
  const typed = (e as Event & { data?: string | null }).data;
  query.value = !isOpen.value && typed != null ? typed : (e.target as HTMLInputElement).value;
  if (!isOpen.value) openMenu();
}

function onKeyDown(e: KeyboardEvent) {
  if (!canInteract.value) return;
  // Closed, the first arrow only opens (on the selected row).
  if (!isOpen.value && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
    e.preventDefault();
    openMenu();
    return;
  }
  // Open: arrows, Home / End and typeahead move the active row. Closed,
  // Home / End and typeahead (select-only) open on the row they reach. A
  // searchable field types printable keys into its query instead.
  const typing = props.searchable && e.key.length === 1;
  if ((isOpen.value || !props.searchable) && !typing && nav.onKeyDown(e)) {
    if (!isOpen.value) openMenu(false);
    return;
  }
  switch (e.key) {
    case 'Enter':
    case ' ': {
      if (e.key === ' ' && props.searchable) break; // let the user type spaces while filtering
      if (!isOpen.value) {
        e.preventDefault();
        openMenu();
        break;
      }
      if (activeValue.value != null) {
        e.preventDefault();
        const entry = registeredOptions.value.find((o) => o.value === activeValue.value);
        if (entry) selectOption(entry.value, entry.disabled);
      }
      break;
    }
    case 'Tab':
      if (isOpen.value) closeMenu();
      break;
    default:
      break;
  }
}

/**
 * Figma ships two distinct focus visuals — "Active" (muted wash, no
 * ring) and "Focused" (white surface, full ring) — that a plain
 * `:focus-visible` can't distinguish, since browsers treat text fields
 * as focus-visible on click as well as keyboard, even when `readOnly`
 * (the non-searchable trigger case). Per product decision (see TextArea
 * V1): Active = focused via pointer AND nothing selected yet; Focused =
 * has a selection, or focus arrived via keyboard.
 */
const pointerDownRef = ref(false);
const isFocused = ref(false);
const focusedViaPointer = ref(false);

// Set by a real press on the field; a label click only dispatches a
// synthetic click on the input, which must focus without opening.
let fieldPress = false;
function onFieldPointerDown() {
  pointerDownRef.value = true;
  fieldPress = true;
}
// Focus alone never opens the menu (APG select-only combobox): Tab,
// Shift+Tab and label clicks only focus the field.
function onFocus() {
  isFocused.value = true;
  focusedViaPointer.value = pointerDownRef.value;
  pointerDownRef.value = false;
}
function onBlur() {
  isFocused.value = false;
  focusedViaPointer.value = false;
}

// The whole field is the trigger: a click on its padding, the leading icon
// or the chevron focuses the input and opens (the chevron toggles).
// mousedown is cancelled off the input so focus never bounces to the
// chevron button / body.
function onFieldMouseDown(e: MouseEvent) {
  if (e.target !== inputRef.value) e.preventDefault();
}
function onFieldClick(e: MouseEvent) {
  const pressed = fieldPress;
  fieldPress = false;
  if (!canInteract.value || !pressed) return;
  inputRef.value?.focus();
  // Select-only combobox toggles on click; a searchable field stays open so
  // clicking into the text to edit does not close it.
  if (isOpen.value && (!props.searchable || chevronRef.value?.contains(e.target as Node))) closeMenu();
  else openMenu();
}

const isActiveState = computed(
  () => isFocused.value && focusedViaPointer.value && selectedValues.value.length === 0,
);
const isFocusedState = computed(() => isFocused.value && !isActiveState.value);

const interactionState = computed(() =>
  isActiveState.value ? 'active' : isFocusedState.value ? 'focused' : undefined,
);

const fieldClass = computed(() =>
  clsx(styles.field, isActiveState.value && styles.active, isFocusedState.value && styles.focusedRing),
);

const isError = computed(() => props.state === 'error');
const isSuccess = computed(() => props.state === 'success');
const isWarning = computed(() => props.state === 'warning');
const footerText = computed(() => (isError.value ? (props.errorText ?? props.helperText) : props.helperText));
const showFooter = computed(() => !!footerText.value || !!props.infoNote);
const accessibleName = computed(() => ariaLabel.value ?? props.label);
const describedBy = computed(
  () =>
    [props.label && props.hint ? hintId.value : null, footerText.value ? footerId.value : null]
      .filter(Boolean)
      .join(' ') || undefined,
);
const activeOptionId = computed(() =>
  isOpen.value && activeValue.value != null ? `${selectId.value}-opt-${activeValue.value}` : undefined,
);

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.pill && styles.pill,
    props.shadow && styles.shadow,
    isError.value && styles.error,
    isSuccess.value && styles.success,
    isWarning.value && styles.warning,
    props.disabled && styles.disabled,
    props.readOnly && !props.disabled && styles.readonly,
    props.size === 'xs' && styles.sizeXs,
    props.size === 'sm' && styles.sizeSm,
    props.size === 'md' && styles.sizeMd,
    props.size === 'lg' && styles.sizeLg,
  ),
);
const footerClass = computed(() =>
  clsx(
    styles.footerRow,
    isError.value && styles.errorText,
    isSuccess.value && styles.successText,
    isWarning.value && styles.warningText,
  ),
);
</script>

<template>
  <div
    ref="rootRef"
    :class="rootClass"
    :data-open="isOpen || undefined"
    :data-searchable="searchable || undefined"
    :data-interaction="interactionState"
    v-bind="restAttrs()"
    v-on="focusOut"
  >
    <div v-if="label" :class="styles.header">
      <label :for="selectId" :class="styles.title">{{ label }}</label>
      <span v-if="required" :class="styles.required" aria-hidden="true">*</span>
      <span v-if="!required && optional" :class="styles.optional">(Optional)</span>
      <span v-if="showLabelInfo" :class="styles.info" aria-hidden="true">
        <IconBase :icon="iconInfoCircle" :size="16" />
      </span>
      <p v-if="hint" :id="hintId" :class="styles.hint">{{ hint }}</p>
    </div>

    <!-- Pointer surface only — keyboard + AT drive the combobox input, so the
         frame itself carries no role. -->
    <div
      role="presentation"
      :class="fieldClass"
      @pointerdown="onFieldPointerDown"
      @mousedown="onFieldMouseDown"
      @click="onFieldClick"
    >
      <span v-if="leadIcon" :class="styles.lead" aria-hidden="true">
        <IconBase :icon="leadIcon" :size="20" />
      </span>

      <span :class="styles.control">
        <input
          :id="selectId"
          ref="inputRef"
          type="text"
          role="combobox"
          :class="[styles.input, subLabel && styles.inputMasked]"
          :placeholder="placeholder"
          :value="fieldValue"
          :readonly="!searchable || readOnly"
          :disabled="disabled"
          autocomplete="off"
          :aria-label="label ? ariaLabel : accessibleName"
          :aria-required="required || undefined"
          :aria-invalid="isError || undefined"
          :aria-expanded="isOpen"
          aria-haspopup="listbox"
          :aria-controls="isOpen ? listId : undefined"
          :aria-autocomplete="searchable ? 'list' : 'none'"
          :aria-activedescendant="activeOptionId"
          :aria-describedby="describedBy"
          :aria-busy="loading || undefined"
          @input="handleInputChange"
          @focus="onFocus"
          @blur="onBlur"
          @keydown="onKeyDown"
        />
        <span v-if="subLabel" :class="styles.valueDisplay" aria-hidden="true">
          <span :class="styles.valueLabel">{{ displayText }}</span>
          <span :class="styles.valueSubLabel">{{ subLabel }}</span>
        </span>
      </span>

      <span v-if="loading" :class="styles.spinner" role="img" aria-label="Loading" />
      <button
        v-if="showChevron"
        ref="chevronRef"
        type="button"
        :class="styles.chevron"
        :tabindex="-1"
        :aria-label="isOpen ? 'Close options' : 'Open options'"
      >
        <!-- Figma "Dropdown Input [1.0]" chevron — 18px box, 7.5 × 3.2 path, 1.5px stroke; CSS rotates it while open. -->
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
          <path
            d="M5.25 7.5L8.46968 10.7197C8.76255 11.0126 9.23745 11.0126 9.53032 10.7197L12.75 7.5"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <FormValue
      :name="name"
      :form="form"
      :value="multiple ? selectedValues : (selectedValues[0] ?? '')"
      :required="required"
      :disabled="disabled"
      @focus-request="inputRef?.focus()"
    />

    <div v-if="showFooter" :class="footerClass">
      <template v-if="footerText">
        <span :class="styles.info" aria-hidden="true">
          <IconBase :icon="iconInfoCircle" :size="16" />
        </span>
        <p :id="footerId" :class="styles.footerText" :role="isError ? 'alert' : undefined">
          {{ footerText }}
        </p>
      </template>
      <span v-if="infoNote" :class="styles.trailing">{{ infoNote }}</span>
    </div>

    <!-- v-show, not v-if: SelectOption registers on mount, so v-if would unregister every option when the menu closes and blank the field. -->
    <div
      v-show="menuPresent"
      ref="menuRef"
      :class="[floatingClass, styles.menu]"
    >
      <ul
        :id="listId"
        role="listbox"
        :aria-label="accessibleName"
        :aria-multiselectable="multiple || undefined"
        :class="styles.list"
      >
        <li v-if="filteredOptions.length === 0" role="presentation" :class="styles.empty">No options</li>
        <slot />
      </ul>
    </div>
  </div>
</template>
