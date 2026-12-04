<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { clsx } from 'clsx';
import { useIsClient } from '../../../../internal/useIsClient';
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
const pos = ref<{ left: number; top: number; width: number; ox: number; flip: boolean } | null>(null);
/** A menu popup is the Menu card; the element is the card's (Menu exposes `el`). */
const setPop = (c: unknown) => {
  pop.value = c instanceof HTMLElement ? c : ((c as { el?: HTMLElement | null } | null)?.el ?? null);
};
// On a phone the dismiss boundary is the Drawer: a press anywhere on the sheet (grabber, padding) is inside it.
defineExpose({ pop: computed(() => (phone.value ? (pop.value?.closest('dialog') ?? pop.value) : pop.value)) });
async function place() {
  await nextTick();
  const a = props.anchor ?? props.trigger;
  const r0 = root.value;
  if (phone.value || !a || !r0) return;
  const r = a.getBoundingClientRect();
  const c = r0.getBoundingClientRect();
  const w = Math.min(props.width ?? r.width, r0.clientWidth);
  const rtl = getComputedStyle(r0).direction === 'rtl';
  let left = props.menu ? r.left - c.left + r.width / 2 - w / 2 : rtl ? r.right - c.left - w : r.left - c.left;
  left = Math.max(0, Math.min(left, r0.clientWidth - w));
  const h = pop.value?.offsetHeight ?? 0;
  const below = r.bottom - c.top + 6;
  const flip = Boolean(props.menu) && below + h > r0.clientHeight + 24 && r.top - c.top - h - 6 >= 0;
  pos.value = { left, top: flip ? r.top - c.top - h - 6 : below, width: w, ox: rtl ? w - 24 : 24, flip };
}
function onSheetDown(e: PointerEvent) {
  if (!(e.target as HTMLElement).hasAttribute('data-scrim')) return;
  e.preventDefault();
  emit('scrimDown');
}
onMounted(place);
watch([phone, () => props.trigger, () => props.anchor], place);
const style = computed(() => (phone.value ? undefined : pos.value ? { left: `${pos.value.left}px`, top: `${pos.value.top}px`, width: `${pos.value.width}px`, '--au-ox': `${pos.value.ox}px`, ...(pos.value.flip ? { transformOrigin: '50% 100%' } : {}) } : { visibility: 'hidden' as const }));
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
    <component :is="props.menu ? Menu : 'div'" :ref="setPop" :class="clsx(styles.pop, !props.menu && styles.popCard, props.out && styles.popOut)" :style="style" :role="props.menu ? 'menu' : undefined" :aria-label="props.menu ? props.title : undefined">
      <span :class="styles.grab" aria-hidden="true" />
      <span :class="styles.shT">{{ props.title }}</span>
      <slot />
    </component>
  </Teleport>
</template>
