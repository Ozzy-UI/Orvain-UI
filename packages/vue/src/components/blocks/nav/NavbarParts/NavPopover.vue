<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { popoverPosition } from '@orvain/utils';
import { useIsClient } from '../../../../internal/useIsClient';
import { useNavbarEnv } from './context';
import { useLeave } from './hooks';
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
const { mounted, leaving } = useLeave(() => props.open, 170);
// The account menu is the Menu card; the notifications dialog keeps the panel card.
const card = ref<HTMLElement | { el?: HTMLElement | null } | null>(null);
const el = computed<HTMLElement | null>(() => (card.value instanceof HTMLElement ? card.value : (card.value?.el ?? null)));
const id = useId();
const pos = ref({ left: 0, top: 0, origin: 0 });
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
    if (!sheet.value && env.root) pos.value = popoverPosition(env.root, trigger.closest<HTMLElement>('[data-bar]'), trigger, props.width);
    await nextTick();
    const card = el.value;
    if (!card) return;
    // A phone sheet's Drawer shows its dialog a tick after it mounts: focus once it is open.
    for (let i = 0; i < 3 && card.closest('dialog:not([open])'); i++) await nextTick();
    if (!card.isConnected) return;
    /** The phone sheet (a Drawer): a press or focus anywhere in it is not outside. */
    const box = card.closest('dialog') ?? card;
    // Focus moves in on open; a click or focus elsewhere closes.
    const items = itemsOf(card);
    const f = props.focus === 'last' ? items[items.length - 1] : (items[0] ?? card.querySelector<HTMLElement>('button'));
    f?.focus({ preventScroll: true });
    const down = (e: PointerEvent) => {
      const t = e.target as Node;
      if (box.contains(t) || trigger.contains(t)) return;
      emit('close', false);
    };
    const focusin = (e: FocusEvent) => {
      const t = e.target as Node;
      if (!box.contains(t) && !trigger.contains(t)) emit('close', false);
    };
    document.addEventListener('pointerdown', down);
    document.addEventListener('focusin', focusin);
    cleanup = () => {
      trigger.removeAttribute('aria-controls');
      document.removeEventListener('pointerdown', down);
      document.removeEventListener('focusin', focusin);
    };
  },
  { flush: 'post' },
);
onBeforeUnmount(() => cleanup?.());

const onKeydown = (e: KeyboardEvent) => {
  const items = el.value ? itemsOf(el.value) : [];
  const i = items.indexOf(document.activeElement as HTMLElement);
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    emit('close', true);
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  } else if (e.key === 'Home' || e.key === 'End') {
    e.preventDefault();
    (e.key === 'Home' ? items[0] : items[items.length - 1])?.focus();
  } else if (e.key === 'Tab' && props.kind !== 'dialog') {
    emit('close', false);
  } else if (props.kind !== 'dialog' && e.key.length === 1 && /\S/.test(e.key)) {
    const k = e.key.toLowerCase();
    const from = items.slice(i + 1).concat(items.slice(0, i + 1));
    from.find((x) => (x.textContent ?? '').trim().toLowerCase().startsWith(k))?.focus();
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
      :class="clsx(styles.pop, kind !== 'menu' && styles.popCard, styles.cr, leaving && styles.out)"
      :style="{ left: `${pos.left}px`, top: `${pos.top}px`, width: `${width}px`, '--ox': `${pos.origin}px` }"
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
