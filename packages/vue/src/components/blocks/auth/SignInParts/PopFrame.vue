<script setup lang="ts">
import { computed, ref } from 'vue';
import { clsx } from 'clsx';
import { useIsClient } from '../../../../internal/useIsClient';
import { floatingClass, useFloating } from '../../../../internal/useFloating';
import Drawer from '../../overlay/Drawer/Drawer.vue';
import { styles, usePhone, useShell } from './shell';
import Menu from '../../../Menu/Menu.vue';
const isClient = useIsClient();

/** Where the card sits: under its anchor inside the block root (flipped above when it would leave the root), or, on a phone, a floating bottom Drawer contained in the block root. */
const props = defineProps<{ trigger: HTMLElement | null; anchor?: HTMLElement | null; width?: number; menu?: boolean; title: string; out: boolean }>();
const emit = defineEmits<{ scrimDown: [] }>();
defineSlots<{ default(): unknown }>();
const { root } = useShell();
const phone = usePhone();
const pop = ref<HTMLElement | null>(null);
/** A menu popup is the Menu card; the element is the card's (Menu exposes `el`). */
const setPop = (c: unknown) => {
  pop.value = c instanceof HTMLElement ? c : ((c as { el?: HTMLElement | null } | null)?.el ?? null);
};
// On a phone the dismiss boundary is the Drawer: a press anywhere on the sheet (grabber, padding) is inside it.
defineExpose({ pop: computed(() => (phone.value ? (pop.value?.closest('dialog') ?? pop.value) : pop.value)) });
const anchorEl = computed(() => props.anchor ?? props.trigger);
const rtl = computed(() => !!root.value && getComputedStyle(root.value).direction === 'rtl');
const w = computed(() => (root.value ? Math.min(props.width ?? anchorEl.value?.getBoundingClientRect().width ?? root.value.clientWidth, root.value.clientWidth) : undefined));
// under the anchor, kept inside the block root (a menu is centred and flips above when it would leave the root)
useFloating({
  open: () => !phone.value && !!root.value && !!anchorEl.value,
  anchor: () => anchorEl.value,
  floating: () => pop.value,
  options: () => ({ offset: 6, align: props.menu ? 'center' : 'start', flip: Boolean(props.menu), padding: 0 }),
  measure: () => (root.value ? { boundary: root.value } : {}),
});
function onSheetDown(e: PointerEvent) {
  if (!(e.target as HTMLElement).hasAttribute('data-scrim')) return;
  e.preventDefault();
  emit('scrimDown');
}
const style = computed(() => (phone.value || w.value === undefined ? undefined : { width: `${w.value}px`, '--au-ox': `${rtl.value ? w.value - 24 : 24}px` }));
</script>

<template>
  <!-- The phone sheet is the real Drawer, shown inside the block root: its Scrim and the sheet fill that box. -->
  <Teleport v-if="isClient && phone && root" :to="root">
    <Drawer
      contained
      side="bottom"
      appearance="floating"
      handle
      :show-close-button="false"
      :dismiss-on-backdrop="false"
      :open="!props.out"
      :aria-label="props.title"
      :class="styles.sheetDrawer"
      @open-change="(o: boolean) => { if (!o) emit('scrimDown'); }"
      @pointerdown="onSheetDown"
    >
      <div ref="pop" :class="styles.sheet" :role="props.menu ? 'menu' : undefined" :aria-label="props.menu ? props.title : undefined">
        <span :class="styles.shT">{{ props.title }}</span>
        <slot />
      </div>
    </Drawer>
  </Teleport>
  <Teleport v-else-if="isClient && !phone && root" :to="root">
    <component :is="props.menu ? Menu : 'div'" :ref="setPop" :class="clsx(floatingClass, styles.pop, !props.menu && styles.popCard)" :data-closing="props.out ? '' : undefined" :style="style" :role="props.menu ? 'menu' : undefined" :aria-label="props.menu ? props.title : undefined">
      <span :class="styles.grab" aria-hidden="true" />
      <span :class="styles.shT">{{ props.title }}</span>
      <slot />
    </component>
  </Teleport>
</template>
