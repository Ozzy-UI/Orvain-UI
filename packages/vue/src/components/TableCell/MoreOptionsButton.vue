<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue';
import { SkeuomorphicButton, type SkeuomorphicButtonProps } from '../SkeuomorphicButton';
import { DropdownMenuItem } from '../DropdownMenuItem';
import { handleMenuKeydown } from '@orvain/utils';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useDismiss } from '../../internal/useDismiss';
import styles from '@orvain/styles/components/TableCell/TableCell.module.css';
import { ROW_ACTION_BUTTON_STYLE } from './rowActionButton';
import { useAriaLabel } from '../../internal/useAriaLabel';

export interface TableCellMoreMenuItem {
  /** Stable identity for the row; falls back to array index if omitted. */
  key?: string;
  label: string;
  onSelect?: () => void;
}

const props = defineProps<{
  items?: TableCellMoreMenuItem[];
  /** Overrides forwarded onto the trigger `SkeuomorphicButton`. */
  buttonProps?: Partial<SkeuomorphicButtonProps>;
}>();
// The name belongs to the trigger and the menu, not the wrapper span.
defineOptions({ inheritAttrs: false });
const { ariaLabel, restAttrs } = useAriaLabel(() => 'More options');

const generatedId = useId();
const menuId = `${generatedId}-trc-menu`;
const open = ref(false);
const rootRef = ref<HTMLSpanElement | null>(null);
const menuRef = ref<HTMLDivElement | null>(null);
const { present: menuPresent } = usePresence(() => open.value, menuRef);

// The cell is `overflow: clip` and the table scrolls, so the menu sits in the
// top layer: 8px under the button, end-aligned, flipping above it when there
// is no room below.
useFloating({
  open: () => menuPresent.value,
  anchor: () => rootRef.value?.querySelector('button'),
  floating: () => menuRef.value,
  options: () => ({ offset: 8, align: 'end', rtl: false }),
});

function focusTrigger() {
  rootRef.value?.querySelector<HTMLElement>('button')?.focus();
}

function close() {
  open.value = false;
}

function closeAndRefocusTrigger() {
  close();
  focusTrigger();
}

useDismiss({
  open,
  ignore: [rootRef],
  onDismiss: (reason) => (reason === 'escape' ? closeAndRefocusTrigger() : close()),
});

function onMenuKeyDown(e: KeyboardEvent) {
  if (e.key === 'Tab') {
    // APG menu button: Tab closes the menu; focus continues from the trigger.
    closeAndRefocusTrigger();
    return;
  }
  // Arrows (wrapping), Home / End and typeahead over the menu's items.
  if (menuRef.value) handleMenuKeydown(e, menuRef.value);
}

watch(open, (isOpen) => {
  if (!isOpen) return;
  // Move focus into the menu per the WAI-ARIA menu-button pattern.
  nextTick(() => {
    menuRef.value?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus({ preventScroll: true });
  });
});

function onItemSelect(item: TableCellMoreMenuItem) {
  item.onSelect?.();
  closeAndRefocusTrigger();
}

const menuIdIfOpen = computed(() => (open.value ? menuId : undefined));
</script>

<template>
  <span ref="rootRef" :class="styles.moreMenuRoot" v-bind="restAttrs()">
    <SkeuomorphicButton
      only-icon
      variant="tertiary"
      :aria-label="ariaLabel"
      :style="ROW_ACTION_BUTTON_STYLE"
      aria-haspopup="menu"
      :aria-expanded="open"
      :aria-controls="menuIdIfOpen"
      v-bind="buttonProps"
      @click="open = !open"
    >
      <!-- Figma's own more-vertical glyph, #6D6D6D (CSS),
           scoped here rather than the shared `Icon` registry. -->
      <template #swapLeftIcon>
        <svg width="20" height="20" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M5.5 3C5.5 3.27614 5.72385 3.5 6 3.5C6.27615 3.5 6.5 3.27614 6.5 3C6.5 2.72386 6.27615 2.5 6 2.5C5.72385 2.5 5.5 2.72386 5.5 3Z" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M5.5 6C5.5 6.27615 5.72385 6.5 6 6.5C6.27615 6.5 6.5 6.27615 6.5 6C6.5 5.72385 6.27615 5.5 6 5.5C5.72385 5.5 5.5 5.72385 5.5 6Z" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
          <path d="M5.5 9C5.5 9.27615 5.72385 9.5 6 9.5C6.27615 9.5 6.5 9.27615 6.5 9C6.5 8.72385 6.27615 8.5 6 8.5C5.72385 8.5 5.5 8.72385 5.5 9Z" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </template>
    </SkeuomorphicButton>

    <div
      v-if="menuPresent"
      :id="menuId"
      ref="menuRef"
      role="menu"
      tabindex="-1"
      :aria-label="ariaLabel"
      :class="[floatingClass, styles.moreMenu]"
      @keydown="onMenuKeyDown"
    >
      <DropdownMenuItem
        v-for="(item, i) in props.items"
        :key="item.key ?? i"
        :label="item.label"
        :show-sub-label="false"
        :show-leading="false"
        :show-checkbox="false"
        :tabindex="-1"
        @click="onItemSelect(item)"
      />
    </div>
  </span>
</template>
