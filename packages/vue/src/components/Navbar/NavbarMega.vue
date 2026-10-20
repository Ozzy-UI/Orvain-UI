<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import FlatTertiaryButton from '../FlatTertiaryButton/FlatTertiaryButton.vue';
import IconBase from '../Icon/IconBase.vue';
import { iconKbdChevronDown } from '@orvain/icons';
import MegaMenuPanel from '../MegaMenuPanel/MegaMenuPanel.vue';
import type { MegaMenuPanelColumn, MegaMenuPanelContent } from '../MegaMenuPanel/MegaMenuPanel.vue';
import type { MegaMenuLinkItem, MegaMenuPanelTone } from '../MegaMenuPanel/MegaMenuLinkColumn.vue';
import type { MegaMenuFooterBarAction, MegaMenuFooterBarProps } from '../MegaMenuPanel/MegaMenuFooterBar.vue';
import type { MegaMenuCtaLinkItem } from '../MegaMenuPanel/MegaMenuCtaLink.vue';
import { useDismiss } from '../../internal/useDismiss';
import { floatingClass, useFloating } from '../../internal/useFloating';
import styles from '@orvain/styles/components/Navbar/Navbar.module.css';

/* The panel content is a `MegaMenuPanel`; these names describe it from the Navbar side. */
export type NavbarMegaLink = MegaMenuLinkItem;
export type NavbarMegaTone = MegaMenuPanelTone;
export type NavbarMegaColumn = MegaMenuPanelColumn;
export type NavbarMegaFooter = MegaMenuFooterBarProps;
export type NavbarMegaFooterLink = MegaMenuCtaLinkItem;
export type NavbarMegaFooterAction = MegaMenuFooterBarAction;

/** Mega-menu panel for a Navbar item: a `MegaMenuPanel` card 12px under the bar. */
export interface NavbarMegaMenu extends MegaMenuPanelContent {
  /** Panel width (px or any CSS length). Defaults to the content width. */
  width?: number | string;
  /** Gap between the bar and the panel in px (default 12). */
  offset?: number;
  /** Panel x from the bar's left edge (px or CSS length) instead of centring
   *  (v1 Resources: 216). Kept at least 24px inside both bar edges. */
  left?: number | string;
  /** Accessible name of the panel region; defaults to the item label. */
  'aria-label'?: string;
}

const props = withDefaults(
  defineProps<{
    label: string;
    mega: NavbarMegaMenu;
    open: boolean;
    /** Another panel is open: hovering this trigger switches without the open delay. */
    instant?: boolean;
  }>(),
  { instant: false },
);
const emit = defineEmits<{ 'update:open': [open: boolean]; openChange: [open: boolean] }>();

/*
 * Mega-menu item: WAI-ARIA APG disclosure navigation (not a menu). The trigger
 * is a button with `aria-expanded` / `aria-controls`; Tab walks through the
 * panel's links in DOM order. Escape closes and returns focus to the trigger;
 * focus or a click leaving the item closes it. Pointer hover opens it (Figma
 * State=Hover) and leaving closes it after a short delay; a click while
 * hover-opened keeps it open.
 */
const uid = useId();
const triggerId = `${uid}-trigger`;
const panelId = `${uid}-panel`;
const rootRef = ref<HTMLLIElement | null>(null);
let hoverOpened = false;
let closeTimer: ReturnType<typeof setTimeout> | undefined;
let openTimer: ReturnType<typeof setTimeout> | undefined;
/* Hover intent (navbar.motion.openDelay / closeDelay / exitDuration). */
const OPEN_DELAY = 120;
const CLOSE_DELAY = 300;
const CLOSE_ANIMATION = 160;

/* Keep the panel mounted for its exit animation. */
const leaving = ref(false);
let leaveTimer: ReturnType<typeof setTimeout> | undefined;
watch(
  () => props.open,
  (isOpen, was) => {
    clearTimeout(leaveTimer);
    leaving.value = !isOpen && was;
    if (leaving.value) leaveTimer = setTimeout(() => (leaving.value = false), CLOSE_ANIMATION);
  },
);

// The panel hangs --mega-offset under the bar, centred on it or `left` from its
// left edge (kept the gutter away from both edges), in the top layer.
const megaRef = ref<{ $el?: unknown } | null>(null);
const barEl = () => rootRef.value?.closest('nav') ?? null;
useFloating({
  open: () => props.open || leaving.value,
  anchor: barEl,
  floating: () => megaRef.value,
  options: () => ({ align: props.mega.left === undefined ? 'center' : 'start', flip: false, rtl: false }),
  measure: (panel) => {
    const cs = getComputedStyle(panel);
    const px = (name: string) => parseFloat(cs.getPropertyValue(name)) || 0;
    const offset = px('--mega-offset');
    const bar = barEl();
    if (props.mega.left === undefined || !bar) return { offset };
    const raw = cs.getPropertyValue('--mega-left').trim();
    const barWidth = bar.getBoundingClientRect().width;
    const at = raw.endsWith('%') ? (parseFloat(raw) / 100) * barWidth : parseFloat(raw) || 0;
    const gutter = px('--mega-gutter');
    return { offset, crossOffset: Math.max(gutter, Math.min(at, barWidth - panel.offsetWidth - gutter)) };
  },
});

/* What the MegaMenuPanel draws; the rest of `mega` places the panel. */
const content = computed<MegaMenuPanelContent>(() => {
  const { columns, tileSize, aside, footer } = props.mega;
  return { columns, ...(tileSize !== undefined && { tileSize }), ...(aside && { aside }), ...(footer && { footer }) };
});
const cssLength = (v: number | string) => (typeof v === 'number' ? `${v}px` : v);
/** Panel geometry: width, offset under the bar, optional x anchor. */
const panelStyle = computed(() => {
  const m = props.mega;
  const style: Record<string, string> = {};
  if (m.width !== undefined) {
    style.width = cssLength(m.width);
    style['--mega-w'] = cssLength(m.width);
  }
  if (m.offset !== undefined) style['--mega-offset'] = `${m.offset}px`;
  if (m.left !== undefined) style['--mega-left'] = cssLength(m.left);
  return Object.keys(style).length ? style : undefined;
});

function setOpen(next: boolean, viaHover = false) {
  clearTimeout(closeTimer);
  clearTimeout(openTimer);
  hoverOpened = next && viaHover;
  emit('update:open', next);
  emit('openChange', next);
}

onBeforeUnmount(() => {
  clearTimeout(closeTimer);
  clearTimeout(openTimer);
  clearTimeout(leaveTimer);
});

// A hover-opened panel closes on Escape too; focus returns to the trigger
// only when it was inside the item.
useDismiss({
  open: () => props.open,
  ignore: [rootRef],
  onDismiss: (reason) => {
    const refocus = reason === 'escape' && !!rootRef.value?.contains(document.activeElement);
    setOpen(false);
    if (refocus) document.getElementById(triggerId)?.focus();
  },
});

function onFocusout(e: FocusEvent) {
  if (props.open && !rootRef.value?.contains(e.relatedTarget as Node | null)) setOpen(false);
}
function onPointerenter(e: PointerEvent) {
  if (e.pointerType !== 'mouse') return;
  clearTimeout(closeTimer);
  clearTimeout(openTimer);
  if (props.open) return;
  if (props.instant) setOpen(true, true);
  else openTimer = setTimeout(() => setOpen(true, true), OPEN_DELAY);
}
function onPointerleave(e: PointerEvent) {
  if (e.pointerType !== 'mouse') return;
  clearTimeout(openTimer);
  if (!props.open || !hoverOpened) return;
  closeTimer = setTimeout(() => setOpen(false), CLOSE_DELAY);
}
function onTriggerClick() {
  if (props.open && hoverOpened) {
    hoverOpened = false; // pin it: the click confirms the hover-open
    return;
  }
  setOpen(!props.open);
}
</script>

<template>
  <li
    ref="rootRef"
    @focusout="onFocusout"
    @pointerenter="onPointerenter"
    @pointerleave="onPointerleave"
  >
    <FlatTertiaryButton
      :id="triggerId"
      size="sm"
      :label="label"
      :left-icon="false"
      :aria-expanded="open"
      :aria-controls="panelId"
      :class="styles.itemBtn"
      @click="onTriggerClick"
    >
      <template #swapRightIcon>
        <!-- Figma Icons/arrow-down; CSS turns it over while the panel is open. -->
        <IconBase :icon="iconKbdChevronDown" :size="16" :stroke-width="1" :class="styles.chevron" />
      </template>
    </FlatTertiaryButton>
    <MegaMenuPanel
      v-bind="content"
      :id="panelId"
      ref="megaRef"
      role="region"
      :aria-label="mega['aria-label'] ?? label"
      :hidden="!open && !leaving"
      :class="clsx(floatingClass, styles.mega, leaving && styles.megaLeaving, mega.left !== undefined && styles.megaAnchored)"
      :style="panelStyle"
      @select="setOpen(false)"
    />
  </li>
</template>
