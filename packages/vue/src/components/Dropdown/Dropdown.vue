<script setup lang="ts">
import { computed, nextTick, onUpdated, ref, useId } from 'vue';
import { clsx } from 'clsx';
import { focusMenuItem, handleMenuKeydown, setMenuRovingItem, enFormsShared } from '@orvain/utils';
import { iconChevronDown } from '@orvain/icons';
import FieldTrigger from '../FieldTrigger/FieldTrigger.vue';
import type { FieldTriggerForcedState } from '../FieldTrigger/FieldTrigger.vue';
import FlatButton from '../FlatButton/FlatButton.vue';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/Dropdown/Dropdown.module.css';
import { useAriaLabel } from '../../internal/useAriaLabel';
import { glideHostClass, glideLayerClass, useGlideHighlight } from '../../internal/useGlideHighlight';

/**
 * Figma "🖱️ State" axis. `hover` / `active` / `focused` also light up from
 * real pointer / keyboard interaction; the prop forces the visual
 * (Storybook / regression). `disabled` mirrors the native `disabled` prop.
 */
export type DropdownState = 'default' | 'hover' | 'active' | 'focused' | 'disabled' | 'error';

/** `field` (default): the 48px field box. `quiet`: a small quiet Flat Button (28px, 12px text, a chevron that turns), as wide
 *  as its text, for a menu in a card header or a toolbar. The menu is then at least as wide as its rows. */
export type DropdownTriggerLook = 'field' | 'quiet';

export interface DropdownProps {
  /** Header title text above the trigger. */
  label?: string;
  /** Trigger copy shown while nothing is selected. Default `forms.shared.selectAnOption` ("Select an option"). */
  placeholder?: string;
  /** How the trigger is drawn, see {@link DropdownTriggerLook}. Default `field`. `shadow` and the error state belong to the field. */
  triggerLook?: DropdownTriggerLook;
  /** Figma "Pill" axis — full-radius trigger + panel items. */
  pill?: boolean;
  /** Figma "Shadow" axis — adds the xs drop shadow on the trigger. */
  shadow?: boolean;
  /** Figma "State" axis — forces the visual state. */
  state?: DropdownState;
  disabled?: boolean;
  /** Controlled open state (v-model:open). */
  open?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  /** One highlight layer glides to the hovered or focused row instead of each row painting its own
   *  hover surface (the motion of the website's pop menus). Off by default; no animation under
   *  `prefers-reduced-motion`. Keyboard focus still draws the row's ring. */
  glide?: boolean;
  /** Opens with the checked row (`aria-checked`) focused instead of the first. */
  focusSelected?: boolean;
  /** The trigger's whole accessible name (for example "Role: Designer"), replacing the shown text + `aria-label` pair. `quiet` look only. */
  triggerName?: string;
}

const props = withDefaults(defineProps<DropdownProps>(), {
  // Explicit `undefined` stops Vue's boolean casting (absent → false), so
  // controlled mode is only on when the parent binds the prop.
  open: undefined,
  placeholder: undefined,
  triggerLook: 'field',
  pill: false,
  shadow: false,
  state: 'default',
  disabled: false,
  defaultOpen: false,
  glide: false,
  focusSelected: false,
  triggerName: undefined,
});
const t = useMessages(enFormsShared);
const placeholderText = computed(() => props.placeholder ?? t('forms.shared.selectAnOption'));
const { ariaLabel, restAttrs } = useAriaLabel();
// The name goes on the labelled inner element; the root takes every other attr.
defineOptions({ inheritAttrs: false });

const emit = defineEmits<{
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean): void;
}>();

defineSlots<{
  /** Custom trigger content. Defaults to the label/placeholder + chevron field. */
  trigger?(): unknown;
  /** DropdownMenuItem rows rendered inside the floating menu. */
  default?(): unknown;
}>();

const generated = useId();
const triggerId = `${generated}-dd-trigger`;
const menuId = `${generated}-dd-menu`;

const [openValue, setOpen] = useControllableState({
  value: () => props.open,
  defaultValue: props.defaultOpen,
  onChange: (next) => {
    emit('update:open', next);
    emit('openChange', next);
  },
  name: 'Dropdown open',
});
const isOpen = computed(() => openValue.value && !props.disabled);

const rootRef = ref<HTMLDivElement | null>(null);
const triggerRef = ref<InstanceType<typeof FieldTrigger> | null>(null);
const quiet = computed(() => props.triggerLook === 'quiet');
/** Focus goes back to the trigger: the field exposes `focus`, the quiet Flat Button is found by its id. */
function focusTrigger() {
  if (quiet.value) document.getElementById(triggerId)?.focus();
  else triggerRef.value?.focus();
}
const menuRef = ref<HTMLDivElement | null>(null);
const { present: menuPresent } = usePresence(() => isOpen.value, menuRef);
// 8px under the trigger, as wide as the component.
useFloating({
  open: () => menuPresent.value,
  anchor: () => rootRef.value,
  floating: () => menuRef.value,
  options: () => ({ offset: 8 }),
});
/** Item to focus once the menu has rendered (APG menu button). */
let pendingFocus: 'first' | 'last' | null = null;
defineExpose({ focus: () => focusTrigger() });

function close() {
  setOpen(false);
}

/** Index of the checked row of a menu, or -1. */
const checkedIndex = (menu: HTMLElement) =>
  Array.from(menu.querySelectorAll('[role^="menuitem"]')).findIndex((el) => el.getAttribute('aria-checked') === 'true');

function syncMenuFocus() {
  if (!isOpen.value || !menuRef.value) return;
  setMenuRovingItem(menuRef.value);
  if (pendingFocus) {
    const at = props.focusSelected && pendingFocus === 'first' ? checkedIndex(menuRef.value) : -1;
    focusMenuItem(menuRef.value, at >= 0 ? at : pendingFocus);
    pendingFocus = null;
  }
}

function openWith(focus: 'first' | 'last') {
  if (isOpen.value && menuRef.value) {
    const at = props.focusSelected && focus === 'first' ? checkedIndex(menuRef.value) : -1;
    focusMenuItem(menuRef.value, at >= 0 ? at : focus);
    return;
  }
  pendingFocus = focus;
  setOpen(true);
  void nextTick(syncMenuFocus);
}
onUpdated(syncMenuFocus);

// Escape hands focus back to the trigger when it was inside the menu button;
// a press outside leaves focus where the user put it.
useDismiss({
  open: isOpen,
  ignore: [rootRef],
  onDismiss: (reason) => {
    const hadFocus = rootRef.value?.contains(document.activeElement) ?? false;
    close();
    if (reason === 'escape' && hadFocus) focusTrigger();
  },
});

function onTriggerKeyDown(e: KeyboardEvent) {
  if (props.disabled) return;
  if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openWith('first');
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    openWith('last');
  }
}

function onTriggerClick() {
  // Enter / Space are handled (and prevented) on keydown.
  if (isOpen.value) close();
  else openWith('first');
}

function onMenuKeyDown(e: KeyboardEvent) {
  if (!menuRef.value) return;
  if (handleMenuKeydown(e, menuRef.value)) return;
  if (e.key === 'Tab') close();
}

function onMenuClick(e: MouseEvent) {
  // A DropdownMenuItem click closes the menu and hands focus back to the trigger.
  if ((e.target as HTMLElement).closest('button')) {
    close();
    focusTrigger();
  }
}

const forcedTriggerState: Partial<Record<DropdownState, FieldTriggerForcedState>> = {
  hover: 'hover',
  active: 'active',
  focused: 'focused',
};

const isDisabled = computed(() => props.disabled || props.state === 'disabled');
const isError = computed(() => props.state === 'error');
const accessibleName = computed(() => ariaLabel.value ?? props.label ?? placeholderText.value);

const menuClass = computed(() =>
  clsx(floatingClass, styles.menu, quiet.value && styles.menuQuiet, props.glide && glideHostClass),
);
const quietState = computed(() => (props.state === 'active' ? 'pressed' : props.state === 'hover' || props.state === 'focused' ? props.state : 'default'));
const glideLayer = ref<HTMLSpanElement | null>(null);
useGlideHighlight(menuRef, glideLayer, () => props.glide, { items: '[role^="menuitem"]' });
</script>

<template>
  <div ref="rootRef" :class="[styles.root, quiet && styles.rootQuiet]" :data-open="isOpen || undefined" v-bind="restAttrs()">
    <!-- Plain text, not a <label>: the menu button takes its name from it
         through aria-labelledby, and a <label for> would also make a press on
         the text open the menu. -->
    <span v-if="label" :id="`${triggerId}-label`" :class="styles.label">{{ label }}</span>

    <FlatButton
      v-if="quiet"
      :id="triggerId"
      variant="quiet"
      size="3xs"
      :pill="pill"
      :left-icon="false"
      chevron
      :expanded="isOpen"
      :state="quietState"
      :disabled="isDisabled"
      aria-haspopup="menu"
      :aria-controls="isOpen ? menuId : undefined"
      :aria-label="triggerName ?? ($slots.trigger || ariaLabel ? accessibleName : undefined)"
      :aria-labelledby="triggerName ? undefined : $slots.trigger || ariaLabel ? `${triggerId}-shown ${triggerId}` : label ? `${triggerId}-label ${triggerId}` : undefined"
      @click="onTriggerClick"
      @keydown="onTriggerKeyDown"
    >
      <!-- what the trigger shows names it first, then its label (WCAG 2.5.3) -->
      <span :id="`${triggerId}-shown`" :class="styles.triggerShown"><slot name="trigger">{{ placeholderText }}</slot></span>
    </FlatButton>
    <FieldTrigger
      v-else
      :id="triggerId"
      ref="triggerRef"
      :size="48"
      :class="clsx(styles.trigger, isError && styles.triggerError)"
      :placeholder="placeholderText"
      :chevron-icon="iconChevronDown"
      :pill="pill"
      :shadow="shadow"
      :state="isError ? 'error' : 'default'"
      :forced-state="forcedTriggerState[state]"
      :disabled="isDisabled"
      haspopup="menu"
      :expanded="isOpen"
      :controls="menuId"
      :aria-label="$slots.trigger ? accessibleName : undefined"
      :aria-labelledby="$slots.trigger ? `${triggerId}-shown ${triggerId}` : label ? `${triggerId}-label ${triggerId}` : undefined"
      @click="onTriggerClick"
      @keydown="onTriggerKeyDown"
    >
      <!-- what the trigger shows names it first, then its label (WCAG 2.5.3) -->
      <template v-if="$slots.trigger" #default>
        <span :id="`${triggerId}-shown`" :class="styles.triggerShown"><slot name="trigger" /></span>
      </template>
    </FieldTrigger>

    <div
      v-if="menuPresent"
      :id="menuId"
      ref="menuRef"
      role="menu"
      tabindex="-1"
      :aria-labelledby="label ? `${triggerId}-label` : undefined"
      :aria-label="!label ? accessibleName : undefined"
      :class="menuClass"
      :data-glide="glide || undefined"
      @click="onMenuClick"
      @keydown="onMenuKeyDown"
    >
      <span v-if="glide" ref="glideLayer" :class="glideLayerClass" aria-hidden="true" />
      <slot />
    </div>
  </div>
</template>
