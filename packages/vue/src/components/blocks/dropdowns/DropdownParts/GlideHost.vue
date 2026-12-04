<script setup lang="ts">
import { onBeforeUnmount, onMounted, onUpdated, ref, watch } from 'vue';
import {
  attachDropdownGlider,
  closestScroller,
  cssEscape,
  keepInView,
  type GliderApi,
} from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';

/**
 * A highlight host: one highlight that slides to the row under the pointer or focus
 * (`follow`), or to the row with `activeKey` / at `activeIndex` (a combobox's active
 * descendant). Attributes (role, aria-*, handlers) land on the host element.
 */
const props = withDefaults(
  defineProps<{
    itemSelector: string;
    follow?: boolean;
    /** The `data-key` of the row the highlight sits on; null hides it. */
    activeKey?: string | null;
    /** The index (among `itemSelector` rows) the highlight sits on; -1 hides it. */
    activeIndex?: number;
    /** Keep the active row in view (keyboard). */
    scroll?: boolean;
  }>(),
  { follow: false, activeKey: undefined, activeIndex: undefined, scroll: false },
);

const host = ref<HTMLElement | null>(null);
const gl = ref<HTMLElement | null>(null);
let api: GliderApi | null = null;
let first = true;

function place() {
  if (!api || !host.value || props.follow) return;
  let el: HTMLElement | null = null;
  if (props.activeKey !== undefined)
    el = props.activeKey
      ? host.value.querySelector<HTMLElement>(`[data-key="${cssEscape(props.activeKey)}"]`)
      : null;
  else if (props.activeIndex !== undefined)
    el = host.value.querySelectorAll<HTMLElement>(props.itemSelector)[props.activeIndex] ?? null;
  if (el) {
    api.to(el, first);
    first = false;
    const sc = props.scroll ? closestScroller(host.value) : null;
    if (sc) keepInView(sc, el);
  } else api.off();
}

onMounted(() => {
  if (!host.value || !gl.value) return;
  api = attachDropdownGlider(host.value, gl.value, {
    itemSelector: props.itemSelector,
    onClass: styles.glOn!,
    follow: props.follow,
  });
  place();
});
onUpdated(place);
watch(() => [props.activeKey, props.activeIndex, props.scroll], place, { flush: 'post' });
onBeforeUnmount(() => api?.destroy());
defineExpose({ host });
defineSlots<{ default(): unknown }>();
</script>

<template>
  <div ref="host" :class="styles.gh">
    <span ref="gl" :class="styles.gl" aria-hidden="true" />
    <slot />
  </div>
</template>
