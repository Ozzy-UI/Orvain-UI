<script setup lang="ts">
/**
 * Wires a `Tooltip` to a trigger: hidden until needed, 300ms hover-in / 100ms
 * hover-out (hoverable, WCAG 1.4.13), immediate on keyboard focus, Escape hides
 * without moving focus, `role="tooltip"` + `aria-describedby`, 4px from the tail
 * tip, flip + shift inside the viewport (the tail follows the flipped placement).
 *
 * A `dismissible` card holds a button, so it becomes a toggletip: opens on click,
 * `role="dialog"`, focus moves to the Dismiss button, Escape / Dismiss close it and
 * return focus to the trigger.
 */
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  useId,
  watch,
  type ComponentPublicInstance,
} from 'vue';
import type { IconSource } from '@orvain/icons';
import Tooltip from './Tooltip.vue';
import type { IconProps } from '../Icon/Icon.vue';
import type { TooltipPlacement, TooltipSize, TooltipTheme, TooltipAppearance } from './Tooltip.vue';
import {
  resolveTooltipPlacement,
  tooltipFloatingOptions,
  tooltipPlacementFor,
  tooltipTailOptions,
  type TooltipAlign,
  type TooltipSide,
} from './tooltipPlacement';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { usePresence } from '../../internal/usePresence';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import styles from '@orvain/styles/components/Tooltip/Tooltip.module.css';

export interface TooltipTriggerProps {
  /** Bubble content: the 2XS/XS label, or the Large description fallback.
   *  The `content` slot overrides it. */
  content?: string;
  /** Controlled open state (`v-model:open`). Uncontrolled when omitted. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Hover delay before showing, in ms. Keyboard focus shows immediately. Defaults to 300. */
  openDelay?: number;
  /** Delay before hiding once the pointer leaves, in ms. Defaults to 100. */
  closeDelay?: number;
  /** Tail tip → trigger distance in px. Defaults to 4. */
  gap?: number;
  /** Minimum distance from the viewport edges in px. Defaults to 8. */
  collisionPadding?: number;
  /** Disable all behaviour (the bubble never shows). */
  disabled?: boolean;
  /** Class on the inline wrapper around the trigger. */
  wrapperClass?: string;
  /** Tooltip id. Auto-generated when omitted. */
  id?: string;
  /** Preferred placement (Figma "Type" axis — names the tail). */
  placement?: TooltipPlacement;
  /** Alias for `placement` in "where is the bubble" terms: the side of the trigger
   *  the bubble sits on. `side="bottom" align="start"` = `placement="top-left"`.
   *  Overrides `placement` when set. */
  side?: TooltipSide;
  /** Alignment for the `side` alias (top / bottom only). Defaults to `'center'`. */
  align?: TooltipAlign;
  size?: TooltipSize;
  theme?: TooltipTheme;
  /** Surface look: `outline` (default), `solid` or `flat` (the rich editor's looks). `flat` draws no tail. */
  appearance?: TooltipAppearance;
  /** Fully rounded bubble. */
  pill?: boolean;
  tail?: boolean;
  title?: string;
  description?: string;
  icon?: IconSource;
  dismissible?: boolean;
  dismissLabel?: string;
  /** Overrides forwarded to the bubble's inner `<Icon>` (Large card). */
  iconProps?: Partial<IconProps>;
  /** Show the bubble only while the trigger's text is cut off (an ellipsis or a line clamp on the
   *  trigger or on its first element). For a tip that repeats a text in full. Default off. */
  onlyWhenCut?: boolean;
  /** A selector inside the trigger for what the bubble hangs from (a bar inside a table cell).
   *  Default: the trigger itself. */
  anchor?: string;
  /** Escape hides the bubble and still reaches the dialog or popover around it, so one press closes
   *  both (a tip on a control inside a card). Default off: Escape only hides the bubble. */
  shareEscape?: boolean;
}

const props = withDefaults(defineProps<TooltipTriggerProps>(), {
  open: undefined,
  defaultOpen: false,
  openDelay: 300,
  closeDelay: 100,
  gap: 4,
  collisionPadding: 8,
  disabled: false,
  placement: 'top-left',
  size: '2xs',
  // `theme` and `dismissLabel` stay unset: Tooltip applies its own defaults.
  tail: true,
  // `appearance` and `pill` stay unset too: Tooltip applies its own defaults.
  pill: undefined,
  dismissible: false,
  onlyWhenCut: false,
  anchor: undefined,
  shareEscape: false,
});

const emit = defineEmits<{
  /** Fired whenever the tooltip wants to open or close. */
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean): void;
  /** Fired when the dismiss button is activated. */
  (e: 'dismiss'): void;
}>();

defineSlots<{
  /** The trigger. Its first element receives `aria-describedby` (tooltip) or
   *  `aria-expanded` / `aria-controls` (dismissible card = toggletip). */
  default?(): unknown;
  /** Rich bubble content (overrides the `content` prop). */
  content?(): unknown;
  /** Large card — replaces `title`. */
  title?(): unknown;
  /** Large card — replaces `description`. */
  description?(): unknown;
  /** A key hint after the single-line label (a `KbdKey`). */
  shortcut?(): unknown;
}>();

// Preferred placement; the resolved (flipped) one is fed back to the bubble.
const placement = computed(() =>
  resolveTooltipPlacement(props.placement, props.side, props.align),
);
const autoId = useId();
const tooltipId = computed(() => props.id ?? `tt-${autoId.replace(/:/g, '')}`);
const [openValue, setOpenValue] = useControllableState({
  value: () => props.open,
  defaultValue: props.defaultOpen,
  onChange: (next) => {
    emit('update:open', next);
    emit('openChange', next);
  },
  name: 'TooltipTrigger open',
});
const isOpen = computed(() => !props.disabled && openValue.value);
const isToggletip = computed(() => props.dismissible);
const wrapperEl = ref<HTMLSpanElement | null>(null);
const tooltipCmp = ref<ComponentPublicInstance | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

// Stays shown (and positioned) while the bubble fades out.
const { present } = usePresence(() => isOpen.value, tooltipCmp);

const tooltipEl = () => (tooltipCmp.value?.$el as HTMLElement | undefined) ?? null;
const getTrigger = () => wrapperEl.value?.firstElementChild as HTMLElement | null;

const getAnchor = () => (props.anchor ? getTrigger()?.querySelector<HTMLElement>(props.anchor) ?? getTrigger() : getTrigger());
/** True when the element, or its first element, shows less text than it holds. */
function isCut(el: HTMLElement | null): boolean {
  const cut = (n: Element | null | undefined) => !!n && (n.scrollWidth > n.clientWidth + 1 || n.scrollHeight > n.clientHeight + 1);
  return cut(el) || cut(el?.firstElementChild);
}

function setOpen(next: boolean) {
  clearTimeout(timer);
  if (next && props.onlyWhenCut && !isCut(getTrigger())) return;
  setOpenValue(next);
}

function schedule(next: boolean, delay: number) {
  clearTimeout(timer);
  // Already in the wanted state (e.g. pointer moved from the trigger onto the
  // bubble within the close delay): only cancel the pending change.
  if (next === isOpen.value) return;
  if (delay <= 0) setOpen(next);
  else timer = setTimeout(() => setOpen(next), delay);
}

// ── ARIA wiring on the trigger element ────────────────────────────────
function syncAria() {
  const trigger = getTrigger();
  if (!trigger || trigger === tooltipEl()) return;
  if (isToggletip.value) {
    trigger.setAttribute('aria-expanded', String(isOpen.value));
    trigger.setAttribute('aria-controls', tooltipId.value);
    trigger.setAttribute('aria-haspopup', 'dialog');
    return;
  }
  const ids = (trigger.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
  if (!ids.includes(tooltipId.value)) {
    trigger.setAttribute('aria-describedby', [...ids, tooltipId.value].join(' '));
  }
}

// ── Positioning (top layer, flip + shift) ─────────────────────────────
function readPx(style: ReturnType<typeof getComputedStyle>, name: string): number {
  return parseFloat(style.getPropertyValue(name)) || 0;
}

const { layout } = useFloating({
  open: () => present.value,
  anchor: getAnchor,
  floating: tooltipEl,
  options: () => tooltipFloatingOptions(placement.value, { gap: props.gap, padding: props.collisionPadding }),
  measure: (root) => {
    const cs = getComputedStyle(root);
    return tooltipTailOptions({
      tail: props.tail && props.appearance !== 'flat',
      tailWidth: readPx(cs, '--tt-tail-w'),
      tailHeight: readPx(cs, '--tt-tail-h'),
      tailOffset: readPx(cs, '--tt-tail-offset'),
      gap: props.gap,
    });
  },
});

// Escape closes both kinds; a press outside closes the toggletip only.
// (`shareEscape` leaves the stack of open surfaces alone: the bubble hides on its own listener below)
useDismiss({
  open: () => isOpen.value && !(props.shareEscape && !isToggletip.value),
  ignore: [wrapperEl],
  outsidePress: isToggletip,
  onDismiss: (reason) => {
    setOpen(false);
    if (reason === 'escape' && isToggletip.value) getTrigger()?.focus();
  },
});

// `shareEscape`: hide on Escape without taking the key from the surface around the trigger.
function onSharedEscape(e: KeyboardEvent) {
  if (e.key === 'Escape') setOpen(false);
}
watch(
  () => isOpen.value && props.shareEscape && !isToggletip.value,
  (on, _prev, onCleanup) => {
    if (!on) return;
    document.addEventListener('keydown', onSharedEscape);
    onCleanup(() => document.removeEventListener('keydown', onSharedEscape));
  },
  { immediate: true },
);

watch(
  isOpen,
  async (open) => {
    syncAria();
    if (!open) return;
    await nextTick();
    // Toggletip: move focus into the card once it is shown.
    if (isToggletip.value) {
      await nextTick();
      tooltipEl()?.querySelector<HTMLElement>('button')?.focus();
    }
  },
  { flush: 'post' },
);

onMounted(syncAria);
onUpdated(syncAria);
onBeforeUnmount(() => {
  clearTimeout(timer);
  const trigger = getTrigger();
  if (!trigger || isToggletip.value) return;
  const rest = (trigger.getAttribute('aria-describedby') ?? '')
    .split(/\s+/)
    .filter((v) => v && v !== tooltipId.value);
  if (rest.length) trigger.setAttribute('aria-describedby', rest.join(' '));
  else trigger.removeAttribute('aria-describedby');
});

// ── Interaction handlers ──────────────────────────────────────────────
function onMouseEnter() {
  if (!isToggletip.value) schedule(true, props.openDelay);
}
function onMouseLeave() {
  if (!isToggletip.value) schedule(false, props.closeDelay);
}
function onFocusIn(e: FocusEvent) {
  if (isToggletip.value) return;
  let visible = true;
  try {
    visible = (e.target as HTMLElement).matches(':focus-visible');
  } catch {
    /* old engines: treat all focus as keyboard focus */
  }
  if (visible) schedule(true, 0);
}
function onFocusOut(e: FocusEvent) {
  if (isToggletip.value) return;
  if (!wrapperEl.value?.contains(e.relatedTarget as Node)) schedule(false, 0);
}
function handleClick(e: MouseEvent) {
  if (!isToggletip.value || tooltipEl()?.contains(e.target as Node)) return;
  setOpen(!isOpen.value);
}
function handleDismiss() {
  emit('dismiss');
  setOpen(false);
  getTrigger()?.focus();
}

const resolvedPlacement = computed(() =>
  layout.value ? tooltipPlacementFor(layout.value.side, layout.value.align) : placement.value,
);
</script>

<!-- The wrapper only delegates: the trigger child is the focusable control and
     its own click (Enter / Space included) bubbles here, focusin / focusout too.
     `role="presentation"` states that the wrapper itself is not a widget. -->
<template>
  <span
    ref="wrapperEl"
    role="presentation"
    :class="[styles.trigger, wrapperClass]"
    @click="handleClick"
    @mouseenter="onMouseEnter"
    @mouseleave="onMouseLeave"
    @focusin="onFocusIn"
    @focusout="onFocusOut"
  >
    <slot />
    <Tooltip
      :id="tooltipId"
      ref="tooltipCmp"
      :open="present"
      :placement="resolvedPlacement"
      :size="size"
      :theme="theme"
      :appearance="appearance"
      :pill="pill"
      :tail="tail"
      :title="title"
      :description="description"
      :icon="icon"
      :dismissible="dismissible"
      :dismiss-label="dismissLabel"
      :icon-props="iconProps"
      :class="[floatingClass, styles.floating]"
      @dismiss="handleDismiss"
    >
      <template v-if="content != null || $slots.content" #default>
        <slot name="content">{{ content }}</slot>
      </template>
      <template v-if="$slots.title" #title><slot name="title" /></template>
      <template v-if="$slots.description" #description><slot name="description" /></template>
      <template v-if="$slots.shortcut" #shortcut><slot name="shortcut" /></template>
    </Tooltip>
  </span>
</template>
