<script lang="ts">
export interface PopMenuProps {
  open: boolean;
  /** The element that holds the trigger and the card (`position: relative`). */
  anchor: HTMLElement | null;
  trigger: HTMLElement | null;
  label: string;
  /** `menu` (default), `listbox` or `dialog`. */
  role?: 'menu' | 'listbox' | 'dialog';
  /** Opens above the trigger (default) or below. */
  below?: boolean;
  /** Aligns the card's right edge to the trigger. */
  alignEnd?: boolean;
  /** Spans the whole block instead of a fixed width (a narrow block). */
  dock?: boolean;
  className?: string;
  /** Focus a row on open (default). A dialog manages focus itself. */
  focusRows?: boolean;
  /** The row that is current when the card opens, by `data-k`. */
  current?: string;
  /** `x`: rows sit in a line and move with Left / Right. */
  axis?: 'x';
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import Menu from '../../../Menu/Menu.vue';
import { keepInView, useDismiss, useGlide, usePresence } from './hooks';
const DWELL_600_MS = 600;

const ITEMS = '[role^="menuitem"], [role="option"]';

/**
 * The white popover card of the text-area blocks: a list with a gliding highlight and the APG menu
 * keys (arrows, Home, End, type-ahead, Escape, Tab). It hangs inside the block, never fixed to the
 * window, and keeps mounted for its exit animation.
 */
const props = withDefaults(defineProps<PopMenuProps>(), { role: 'menu', below: false, alignEnd: false, dock: false, className: undefined, focusRows: true, current: undefined, axis: undefined });
const emit = defineEmits<{ close: [restore: boolean] }>();
defineSlots<{ default?(): unknown; header?(): unknown; footer?(): unknown }>();

const panelC = ref<InstanceType<typeof Menu> | null>(null);
const panel = computed(() => (panelC.value?.el as HTMLDivElement | null | undefined) ?? null);
const list = ref<HTMLDivElement | null>(null);
const { mounted, leaving } = usePresence(() => props.open);
const active = ref<string | null>(null);
let typed = '';
let typedT: ReturnType<typeof setTimeout> | undefined;
const glide = useGlide(list, () => active.value, () => [mounted.value, props.open]);
useDismiss(() => props.open, () => [props.anchor], () => emit('close', false));

const rows = () => [...(list.value?.querySelectorAll<HTMLElement>(ITEMS) ?? [])].filter((x) => x.getAttribute('aria-disabled') !== 'true');
function focusRow(el: HTMLElement | undefined) {
  if (!el) return;
  rows().forEach((x) => {
    x.tabIndex = -1;
  });
  el.tabIndex = 0;
  el.focus({ preventScroll: true });
  active.value = el.dataset.k ?? null;
  keepInView(list.value, el);
}

watch(
  () => [props.open, mounted.value] as const,
  async ([o, m]) => {
    if (!o) {
      active.value = null;
      return;
    }
    if (!m) return;
    await nextTick();
    const rs = rows();
    rs.forEach((x) => {
      x.tabIndex = -1;
    });
    const sel = rs.find((x) => x.getAttribute('aria-checked') === 'true' || x.getAttribute('aria-selected') === 'true') ?? rs.find((x) => x.dataset.k === props.current) ?? rs[0];
    if (props.focusRows) focusRow(sel);
    else if (props.role === 'dialog') panel.value?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    else active.value = sel?.dataset.k ?? null;
  },
  { flush: 'post', immediate: true },
);

function onKeydown(e: KeyboardEvent) {
  const L = rows();
  const i = L.indexOf(document.activeElement as HTMLElement);
  const horizontal = props.axis === 'x';
  const next = horizontal ? 'ArrowRight' : 'ArrowDown';
  const prev = horizontal ? 'ArrowLeft' : 'ArrowUp';
  if (e.key === next || e.key === prev) {
    e.preventDefault();
    focusRow(L[(i + (e.key === next ? 1 : -1) + L.length) % L.length]);
  } else if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault();
    focusRow(L[e.key === 'Home' ? 0 : L.length - 1]);
  } else if ((e.key === 'Enter' || e.key === ' ') && i >= 0 && L[i]!.tagName !== 'BUTTON') {
    e.preventDefault();
    L[i]!.click();
  } else if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    emit('close', true);
    props.trigger?.focus({ preventScroll: true });
  } else if (e.key === 'Tab') emit('close', false);
  else if (e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && props.role !== 'dialog') {
    clearTimeout(typedT);
    typed += e.key.toLowerCase();
    typedT = setTimeout(() => {
      typed = '';
    }, DWELL_600_MS);
    const from = typed.length > 1 ? i : i + 1;
    const hit = [...L.slice(from), ...L.slice(0, from)].find((x) => (x.dataset.label ?? x.textContent ?? '').trim().toLowerCase().startsWith(typed));
    if (hit) focusRow(hit);
  }
}
function onPointerover(e: PointerEvent) {
  const el = (e.target as HTMLElement).closest<HTMLElement>(ITEMS);
  if (el) active.value = el.dataset.k ?? null;
}
function onPointerleave() {
  active.value = list.value?.contains(document.activeElement) ? ((document.activeElement as HTMLElement).dataset.k ?? null) : null;
}
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
  <Menu
    v-if="mounted"
    ref="panelC"
    flush
    :class="clsx(styles.pop, below ? styles.popBelow : styles.popAbove, alignEnd && styles.popEnd, dock && styles.popDock, className)"
    :data-closing="leaving ? '' : undefined"
    :role="role === 'dialog' ? 'dialog' : 'presentation'"
    :aria-label="role === 'dialog' ? label : undefined"
    @keydown="onKeydown"
  >
    <slot name="header" />
    <div ref="list" :class="clsx(styles.lst, axis === 'x' && styles.lstRow)" :role="role === 'dialog' ? undefined : role" :aria-label="role === 'dialog' ? undefined : label" @pointerover="onPointerover" @pointerleave="onPointerleave">
      <span :class="clsx(styles.glide, glide.on && styles.glideOn, glide.still && styles.glideStill)" :style="{ width: `${glide.w}px`, height: `${glide.h}px`, transform: `translate(${glide.x}px, ${glide.y}px)` }" aria-hidden="true" />
      <slot />
    </div>
    <slot name="footer" />
  </Menu>
</template>
