<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { observeNarrow } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import Scrim from '../../../Scrim/Scrim.vue';
import { floatingClass, useFloating } from '../../../../internal/useFloating';

/** The panel card (a bottom sheet in a narrow block), with its scrim. */
const props = withDefaults(
  defineProps<{
    leaving: boolean;
    /** Width of the card on a wide block. Default: the width of what it hangs from. */
    width?: number | string;
    /** @deprecated The card no longer grows from a point (it fades and rises 4px). Kept so callers still compile. */
    origin?: number;
    sheetTitle?: string;
    role?: string;
    label?: string;
    labelledBy?: string;
    className?: string;
    /** The card of a menu of rows: the panel has no role of its own (the list inside it has). */
    menu?: boolean;
    /**
     * Place the card with `useFloating` on a wide block (top layer, flips, shifts, never clipped by a
     * parent). A block narrower than 560px keeps the bottom sheet. Off by default: a host that places
     * the card itself (breadcrumb menus) keeps its own CSS.
     */
    floating?: boolean;
    /** Extra classes for the scrim. */
    scrimClassName?: string;
  }>(),
  {
    width: undefined,
    origin: undefined,
    sheetTitle: undefined,
    role: undefined,
    label: undefined,
    labelledBy: undefined,
    className: undefined,
    menu: false,
    floating: false,
    scrimClassName: undefined,
  },
);
const emit = defineEmits<{
  scrim: [];
  pointerDown: [e: PointerEvent];
  keyDown: [e: KeyboardEvent];
}>();
const style = computed(() => ({
  ...(props.width != null
    ? { '--dd-w': typeof props.width === 'number' ? `${props.width}px` : props.width }
    : null),
}));

const el = ref<HTMLDivElement | null>(null);
// A block narrower than 560px draws the card as a bottom sheet inside it (position: absolute, set by CSS).
const sheet = ref(false);
let off: (() => void) | undefined;
onMounted(() => {
  const root = el.value?.closest<HTMLElement>(`.${styles.root}`);
  if (props.floating && root) off = observeNarrow(root, 560, (n) => (sheet.value = n));
});
onBeforeUnmount(() => off?.());
const placed = computed(() => props.floating && !sheet.value);
useFloating({
  open: () => placed.value,
  anchor: () => el.value?.parentElement,
  floating: () => el.value,
  options: () => ({ offset: 8 }),
});
// Back in the sheet: drop the coordinates the floating placement left on the card.
watch(placed, (now) => {
  if (!now && el.value) {
    el.value.style.removeProperty('left');
    el.value.style.removeProperty('top');
  }
});
defineSlots<{ default(): unknown }>();
</script>

<template>
  <!-- The panel only relays the keys and pointer presses of the widgets inside it (menu keys, focus kept on the combobox). -->
  <!-- eslint-disable vuejs-accessibility/no-static-element-interactions -->
  <Scrim :class="[styles.scrim, scrimClassName]" @pointerdown.prevent="emit('scrim')" />
  <div
    ref="el"
    :class="[
      styles.panel,
      menu ? styles.panelMenu : styles.panelCard,
      placed ? floatingClass : !floating ? styles.panelAbs : undefined,
      leaving ? styles.panelOut : undefined,
      className,
    ]"
    :style="style"
    :role="role ?? (menu ? 'none' : undefined)"
    :aria-label="label"
    :aria-labelledby="labelledBy"
    @pointerdown="emit('pointerDown', $event)"
    @keydown="emit('keyDown', $event)"
  >
    <span :class="styles.grab" aria-hidden="true" />
    <div v-if="sheetTitle" :class="styles.sheetTitle" aria-hidden="true">{{ sheetTitle }}</div>
    <slot />
  </div>
</template>
