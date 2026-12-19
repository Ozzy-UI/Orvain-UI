<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { createTypeahead, focusQuietly, keyToMove, moveIndex } from '@orvain/utils';
import { useDismiss } from '../../../../internal/useDismiss';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import { useIsClient } from '../../../../internal/useIsClient';
import { useNavbarEnv } from './context';
import { NAV_MS, useLeave } from './hooks';
import Drawer from '../../overlay/Drawer/Drawer.vue';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import Menu from '../../../Menu/Menu.vue';

/**
 * The account menu and the notifications: the shared 20px card with its caret, 8px
 * under the bar; on a phone a floating bottom Drawer contained in the block root.
 * Internal to the navbar blocks.
 */
const props = withDefaults(
  defineProps<{
    open: boolean;
    trigger: HTMLElement | null;
    kind: 'menu' | 'dialog';
    label: string;
    width: number;
    /** Which control takes focus when it opens. */
    focus?: 'first' | 'last';
  }>(),
  { focus: 'first' },
);
const emit = defineEmits<{
  close: [restoreFocus: boolean];
  /** An item (a `[role=menuitem]` or `[data-pi]` row) was activated. */
  pick: [item: HTMLElement];
}>();
defineSlots<{ default?(): unknown }>();

const itemsOf = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('[role="menuitem"], [data-pi]')].filter((x) => x.offsetParent !== null);

const env = useNavbarEnv();
const isClient = useIsClient();
const { mounted, leaving } = useLeave(() => props.open, NAV_MS.popover);
// The account menu is the Menu card; the notifications dialog keeps the panel card.
const card = ref<HTMLElement | { el?: HTMLElement | null } | null>(null);
const el = computed<HTMLElement | null>(() => (card.value instanceof HTMLElement ? card.value : (card.value?.el ?? null)));
const id = useId();
const typeahead = createTypeahead();
// A trigger inside the phone nav sheet opens a sheet too.
const sheet = computed(() => env.fit.sheet || !props.trigger || !env.root?.contains(props.trigger) || !!props.trigger.closest('[data-nav-sheet]'));

let cleanup: (() => void) | null = null;
watch(
  () => props.open,
  async (open) => {
    cleanup?.();
    cleanup = null;
    const trigger = props.trigger;
    if (!open || !trigger) return;
    trigger.setAttribute('aria-controls', id);
    cleanup = () => trigger.removeAttribute('aria-controls');
    await nextTick();
    const card = el.value;
    if (!card) return;
    // A phone sheet's Drawer shows its dialog a tick after it mounts: focus once it is open.
    for (let i = 0; i < 3 && card.closest('dialog:not([open])'); i++) await nextTick();
    if (!card.isConnected) return;
    // Focus moves in on open.
    const items = itemsOf(card);
    const f = props.focus === 'last' ? items[items.length - 1] : (items[0] ?? card.querySelector<HTMLElement>('button'));
    focusQuietly(f, { preventScroll: true });
  },
  { flush: 'post' },
);
onBeforeUnmount(() => cleanup?.());

// Right-aligned 8px under the bar, inside the block; the caret follows the trigger.
const { layout } = useFloating({
  open: () => !sheet.value && mounted.value && isClient.value,
  anchor: () => {
    const t = props.trigger;
    if (!t) return null;
    const bar = t.closest<HTMLElement>('[data-bar]');
    return {
      contextElement: t,
      getBoundingClientRect: () => {
        const r = t.getBoundingClientRect();
        const bottom = Math.max(r.bottom, bar?.getBoundingClientRect().bottom ?? 0);
        return { left: r.left, top: r.top, width: r.width, height: bottom - r.top };
      },
    };
  },
  floating: () => el.value,
  options: () => ({ side: 'bottom', align: 'end', offset: 8, flip: false, padding: 0, boundary: 'clippingAncestors', arrowInset: 20 }),
  updateOn: () => [props.trigger != null, isClient.value],
});
// A press or focus elsewhere, or Escape, closes. The phone sheet (a Drawer): anywhere in it is not outside.
useDismiss({
  open: () => props.open,
  onDismiss: (reason) => emit('close', reason === 'escape'),
  ignore: () => [el.value, el.value?.closest('dialog'), props.trigger],
  focusOut: true,
});

const onKeydown = (e: KeyboardEvent) => {
  const items = el.value ? itemsOf(el.value) : [];
  const i = items.indexOf(document.activeElement as HTMLElement);
  const move = keyToMove(e.key, 'vertical');
  if (move) {
    e.preventDefault();
    items[moveIndex(move, i, items.length, () => false, true)]?.focus();
  } else if (e.key === 'Tab' && props.kind !== 'dialog') {
    emit('close', false);
  } else if (props.kind !== 'dialog') {
    const hit = typeahead.handle(e.key, i, items.length, (n) => items[n]?.textContent ?? '', () => false);
    if (hit != null && hit >= 0) items[hit]?.focus();
  }
};
function onSheetDown(e: PointerEvent) {
  if (!(e.target as HTMLElement).hasAttribute('data-scrim')) return;
  e.preventDefault();
  emit('close', true);
}
const onClick = (e: MouseEvent) => {
  const it = (e.target as Element).closest<HTMLElement>('[role="menuitem"], [data-pi]');
  if (it) emit('pick', it);
};
</script>

<template>
  <template v-if="mounted">
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
    <component
      :is="kind === 'menu' ? Menu : 'div'"
      v-if="!sheet"
      :id="id"
      ref="card"
      :role="kind === 'dialog' ? 'dialog' : 'none'"
      :aria-label="kind === 'dialog' ? label : undefined"
      :data-closing="leaving ? '' : undefined"
      :class="clsx(floatingClass, styles.pop, kind !== 'menu' && styles.popCard, styles.cr, leaving && styles.out)"
      :style="{ width: `${width}px`, '--ox': layout?.arrow != null ? `${layout.arrow}px` : undefined }"
      @keydown="onKeydown"
      @click="onClick"
    >
      <slot />
    </component>
    <!-- The phone sheet is the real Drawer, shown inside the block root: its Scrim and the sheet fill that box. -->
    <Teleport v-else-if="isClient && env.root" :to="env.root">
      <Drawer
        contained
        side="bottom"
        appearance="floating"
        handle
        :show-close-button="false"
        :dismiss-on-backdrop="false"
        :open="!leaving"
        :aria-label="label"
        :class="styles.sheetDrawer"
        @open-change="(o: boolean) => { if (!o) emit('close', true); }"
        @pointerdown="onSheetDown"
      >
        <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
        <div
          :id="id"
          ref="card"
          :data-closing="leaving ? '' : undefined"
          :class="clsx(styles.pop, styles.cr, styles.sheet, leaving && styles.out)"
          @keydown="onKeydown"
          @click="onClick"
        >
          <slot />
        </div>
      </Drawer>
    </Teleport>
  </template>
</template>
