<script setup lang="ts">
import { computed, onMounted, onUpdated, provide, ref, useAttrs, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { usePresence } from '../../../../internal/usePresence';
import { useDismiss } from '../../../../internal/useDismiss';
import { useOverlayOpen } from '../../../../internal/useOverlayOpen';
import { focusQuietly } from '@orvain/utils';
import type { OverlayCloseReason, OverlayOpenChangeDetails } from '@orvain/utils';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import styles from '@orvain/styles/components/blocks/overlay/Popover/Popover.module.css';
import { POPOVER_CONTEXT, type PopoverAlign, type PopoverPlacement } from './popoverContext';

export type { PopoverAlign, PopoverPlacement };

/** Panel surface: `default` (light) or `inverse` (a dark panel, e.g. a draft
 *  or follow-up popover; put inverse-on-dark controls inside). */
export type PopoverAppearance = 'default' | 'inverse';

/** Panel card: `default` (Figma Context Popover: 10% lift, 16x8 tail),
 *  `raised` (the blocks' card: inset highlight, 22% lift, 17px caret) or
 *  `bare` (no padding, hairline or fill: the content brings its own card). */
export type PopoverLook = 'default' | 'raised' | 'bare';

export interface PopoverProps {
  /** Controlled open state (`v-model:open`). The trigger is yours: open it from its click. */
  open?: boolean;
  /** Initial open state for uncontrolled use. Ignored when `open` is provided. */
  defaultOpen?: boolean;
  /** Side of the trigger the panel opens on. Figma names the tail instead:
   *  "Top *" = `bottom`, "Bottom *" = `top`, "Left *" = `right`, "Right *" = `left`. */
  placement?: PopoverPlacement;
  /** Edge of the trigger the panel lines up with — Figma Left / Center / Right
   *  (Top / Center / Bottom on the sides). Also moves the tail. Defaults to `start`. */
  align?: PopoverAlign;
  /** Distance from the trigger to the tail tip (or the panel, without a tail) in px. Defaults to 8. */
  offset?: number;
  /** Show the tail pointing at the trigger. */
  arrow?: boolean;
  /** Flip to the opposite side and shift along the edge to stay 8px inside
   *  the viewport. Defaults to true. */
  collision?: boolean;
  /** What the panel keeps inside: the viewport (default), or also the nearest
   *  size container around the trigger (a block's frame) once that is 480px or narrower. */
  boundary?: 'viewport' | 'container';
  /** Move focus into the panel when it is opened from the trigger (click,
   *  Enter, Space), so screen readers read its label first. Defaults to true. */
  focusOnOpen?: boolean;
  /** Where focus lands on open instead of the panel — a CSS selector
   *  resolved inside the panel (e.g. `'[data-autofocus]'`), for a popover
   *  with a single primary action. Falls back to the panel. */
  initialFocus?: string;
  /** Value written to the trigger's `aria-haspopup` — `menu` when the panel
   *  holds a `role="menu"` list. Defaults to `dialog`.
   *
   *  With `menu` / `listbox` the panel is only the positioned surface: it gets
   *  no role (the `role="menu"` / `"listbox"` element inside is the popup, per
   *  the WAI-ARIA APG menu-button pattern) and the trigger's `aria-controls`
   *  points at that element. With `dialog` the panel is a non-modal
   *  `role="dialog"`; name it with `aria-label` / `aria-labelledby`. */
  haspopup?: 'dialog' | 'menu' | 'listbox';
  /** Panel role. Defaults to `dialog` when `haspopup` is `dialog`, otherwise none. */
  role?: string;
  /** `inverse` draws a dark panel (and tail) with light text; controls inside
   *  get a white focus ring with a dark gap. Default `default`. */
  appearance?: PopoverAppearance;
  /** `raised` draws the blocks' card: an inset top highlight, a deeper
   *  0 12 32 -12 22% lift and a 17px caret (radius 3) instead of the 16x8 tail.
   *  Default `default`. */
  look?: PopoverLook;
  /** Where the tail (or caret) points, in px from the panel's start edge
   *  (from its top on the left / right sides), instead of the alignment's
   *  default. A shift to stay inside the viewport still re-aims it. */
  tailOffset?: number;
  /** Panel width in px (a string is used as is). Content-driven by default. */
  width?: number | string;
  /** Slide to the new place instead of jumping when the trigger moves or the
   *  panel re-places (the handoff motion between anchors). */
  glide?: boolean;
  /** Render the panel in the flow, absolutely placed next to the trigger,
   *  instead of in the top layer: for mock frames and pinned demos that clip
   *  or scroll it with their content. No flip or shift. */
  inline?: boolean;
}

const props = withDefaults(defineProps<PopoverProps>(), {
  open: undefined,
  defaultOpen: false,
  placement: 'bottom',
  align: 'start',
  offset: 8,
  arrow: true,
  collision: true,
  boundary: 'viewport',
  focusOnOpen: true,
  haspopup: 'dialog',
  role: undefined,
  appearance: 'default',
  look: 'default',
  tailOffset: undefined,
  width: undefined,
  glide: false,
  inline: false,
});

const emit = defineEmits<{
  /** The popover asks to close, with why: `'escape'`, `'outside'` (a press or
   *  focus moving outside) or `'close'` (its own close control). */
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean, details: OverlayOpenChangeDetails): void;
}>();

const [isOpen, requestClose] = useOverlayOpen({
  open: () => props.open,
  defaultOpen: props.defaultOpen,
  onOpenChange: (open, details) => {
    emit('update:open', open);
    emit('openChange', open, details);
  },
  name: 'Popover',
});

defineSlots<{
  /** The trigger element — the popover anchors to its bounding box. Its first
   *  focusable element gets `aria-haspopup="dialog"`, `aria-expanded` and
   *  `aria-controls` (unless it already sets them); a plain text field only
   *  gets `aria-controls`. */
  trigger?(): unknown;
  /** Popover content. */
  default?(): unknown;
}>();

defineOptions({ inheritAttrs: false });
// Multi-root component (wrapper + panel), so inheritAttrs is off. Forward
// every non-class attribute onto the panel — previously only $attrs.class was
// read, so style/id/data-*/listeners were silently dropped.
const attrs = useAttrs();
const restAttrs = computed(() =>
  Object.fromEntries(Object.entries(attrs).filter(([k]) => k !== 'class' && k !== 'style' && k !== 'id')),
);

const autoId = useId();
const panelId = computed(() => (attrs.id as string | undefined) ?? `ods-popover-${autoId.replace(/:/g, '')}`);

const wrapperRef = ref<HTMLDivElement | null>(null);
const triggerWrapRef = ref<HTMLSpanElement | null>(null);
const panelRef = ref<HTMLDivElement | null>(null);
// Stays rendered, in its last position, while it fades out.
const { present } = usePresence(() => isOpen.value, panelRef);

/** The tail is 8px tall and stays 24px clear of the panel's 16px corners. */
const TAIL_HEIGHT = 8;
const TAIL_INSET = 24;

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
const OWNED_ATTRS = ['aria-haspopup', 'aria-expanded', 'aria-controls'] as const;
// A plain text field (role textbox, e.g. PasswordPopover's password input)
// supports neither aria-haspopup nor aria-expanded, so it only gets aria-controls.
const TEXT_FIELD =
  'textarea:not([role]), input:not([role]):not([type="button"], [type="submit"], [type="reset"], [type="checkbox"], [type="radio"], [type="image"], [type="file"], [type="range"], [type="color"])';
const ownableAttrs = (el: HTMLElement): readonly string[] =>
  el.matches(TEXT_FIELD) ? ['aria-controls'] : OWNED_ATTRS;
const getTrigger = () => triggerWrapRef.value?.querySelector<HTMLElement>(FOCUSABLE) ?? null;
const panelRole = computed(() => props.role ?? (props.haspopup === 'dialog' ? 'dialog' : undefined));

/** Id of the element that is the popup: the panel itself when it has a role
 *  (dialog), otherwise the `role="menu"` / `"listbox"` element inside it (given
 *  an id derived from the panel's when it has none). */
function popupId(): string {
  const panel = panelRef.value;
  if (panelRole.value || !panel) return panelId.value;
  const popup = panel.querySelector<HTMLElement>(`[role="${props.haspopup}"]`);
  if (!popup) return panelId.value;
  if (!popup.id) popup.id = `${panelId.value}-${props.haspopup}`;
  return popup.id;
}

// Only Escape and the close button return focus to the trigger; a click
// outside or Tab-ing away lets focus go where the user sent it.
function close(returnFocus = true, reason: OverlayCloseReason = 'close') {
  requestClose(reason);
  if (returnFocus) getTrigger()?.focus();
}

provide(POPOVER_CONTEXT, {
  close,
  get panelId() {
    return panelId.value;
  },
});

const inside = (t: Node | null) =>
  !!t && (!!wrapperRef.value?.contains(t) || !!panelRef.value?.contains(t));

// Non-modal: a press outside, Escape or Tab-ing out of trigger + panel closes it.
useDismiss({
  open: () => isOpen.value,
  ignore: [wrapperRef, panelRef],
  focusOut: true,
  onDismiss: (reason) => {
    if (reason === 'escape') close(inside(document.activeElement), 'escape');
    else close(false, 'outside');
  },
});

// Trigger ARIA — written on the DOM node so any trigger (native button,
// FlatButton, …) is wired without having to forward props. Attributes the
// consumer already sets (e.g. aria-haspopup="menu") are left alone.
let owned: { el: HTMLElement; attrs: Set<string> } | null = null;
function syncTriggerAria() {
  const el = getTrigger();
  if (!el) return;
  if (owned?.el !== el) {
    owned = { el, attrs: new Set(ownableAttrs(el).filter((a) => !el.hasAttribute(a))) };
  }
  const own = owned.attrs;
  if (own.has('aria-haspopup')) el.setAttribute('aria-haspopup', props.haspopup);
  if (own.has('aria-expanded')) el.setAttribute('aria-expanded', String(isOpen.value));
  // aria-controls must reference an element that exists: only while open.
  if (own.has('aria-controls')) {
    if (isOpen.value) el.setAttribute('aria-controls', popupId());
    else el.removeAttribute('aria-controls');
  }
}
onMounted(syncTriggerAria);
onUpdated(syncTriggerAria);

// Placed in the top layer next to the trigger; flips and shifts to stay 8px
// inside the viewport unless `collision` is off. Figma names the alignment
// Left / Center / Right and the tail is placed physically, so it doesn't
// mirror in RTL.
/** The nearest size container around an element, if any. */
function containerOf(el: Element | null): Element | undefined {
  for (let a = el?.parentElement; a; a = a.parentElement) if (getComputedStyle(a).containerType !== 'normal') return a;
  return undefined;
}
/** The container as the boundary only once it is phone-narrow, so a wide layout places exactly as with the viewport. */
function narrowContainer(el: Element | null): { boundary?: Element } {
  const c = containerOf(el);
  return c && c.getBoundingClientRect().width <= 480 ? { boundary: c } : {};
}

const { layout } = useFloating({
  open: () => present.value && !props.inline,
  anchor: () => wrapperRef.value,
  floating: () => panelRef.value,
  options: () => ({
    side: props.placement,
    align: props.align,
    offset: props.offset + (props.arrow ? TAIL_HEIGHT : 0),
    flip: props.collision,
    shift: props.collision,
    arrowInset: TAIL_INSET,
    rtl: false,
  }),
  // read on each update, so the container is the one around the trigger now
  measure: () => (props.boundary === 'container' ? narrowContainer(wrapperRef.value) : {}),
});

// Focus moves into the panel when it was opened from the trigger; the
// panel is named by its content, so its label is read first.
watch(
  () => isOpen.value,
  (open) => {
    if (!open || !props.focusOnOpen) return;
    const panel = panelRef.value;
    const active = document.activeElement;
    if (!panel || panel.contains(active)) return;
    if (!triggerWrapRef.value?.contains(active)) return;
    const target = (props.initialFocus && panel.querySelector<HTMLElement>(props.initialFocus)) || panel;
    focusQuietly(target, { preventScroll: true });
  },
  { flush: 'post' },
);

defineExpose({ close });

const resolved = computed(() => (!props.inline && layout.value?.side) || props.placement);
const resolvedAlign = computed(() => (!props.inline && layout.value?.align) || props.align);
const raised = computed(() => props.look === 'raised');
// Once shifted, the tail is re-aimed at the trigger centre.
const tailX = computed(() =>
  !props.inline && layout.value?.shifted && layout.value.arrow != null ? layout.value.arrow : props.tailOffset,
);
const panelStyle = computed(() => [
  tailX.value != null ? { '--ods-popover-tail-x': `${tailX.value}px` } : null,
  props.width != null ? { width: typeof props.width === 'number' ? `${props.width}px` : props.width } : null,
  props.inline ? { '--ods-popover-offset': `${props.offset + (props.arrow ? TAIL_HEIGHT : 0)}px` } : null,
  attrs.style as never,
]);
</script>

<!--
  The panel stays a DOM child of the wrapper and is lifted into the top layer
  (useFloating), so Tab order, inherited styles and dismiss containment are
  unchanged while no ancestor can clip it.
-->
<template>
  <div ref="wrapperRef" :class="styles.wrapper">
    <span ref="triggerWrapRef" :class="styles.triggerWrap"><slot name="trigger" /></span>
    <div
      v-if="present"
      :id="panelId"
      ref="panelRef"
      :role="panelRole"
      :tabindex="panelRole === 'dialog' ? -1 : undefined"
      :data-placement="resolved"
      :data-align="resolvedAlign"
      :data-appearance="appearance === 'inverse' ? appearance : undefined"
      :data-side="raised ? resolved : undefined"
      :data-caret="raised && !arrow ? 'off' : undefined"
      :data-glide="glide ? '' : undefined"
      :class="clsx(
        !inline && floatingClass,
        styles.popover,
        styles[`placement-${resolved}`],
        arrow && !raised && styles.withArrow,
        raised && styles.raised,
        look === 'bare' && styles.bare,
        inline && styles.inline,
        appearance === 'inverse' && styles.inverse,
        (attrs.class as string) || undefined,
      )"
      :style="panelStyle"
      v-bind="restAttrs"
    >
      <span v-if="raised" :class="styles.caret" aria-hidden="true" />
      <slot />
    </div>
  </div>
</template>
