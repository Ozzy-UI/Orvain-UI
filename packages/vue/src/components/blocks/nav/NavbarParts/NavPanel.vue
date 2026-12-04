<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { panelGeometry } from '@orvain/utils';
import CustomersPanel from './CustomersPanel.vue';
import IntegrationsPanel from './IntegrationsPanel.vue';
import MegaMenuPanel from '../../../MegaMenuPanel/MegaMenuPanel.vue';
import PanelFooter from './PanelFooter.vue';
import PricingPanel from './PricingPanel.vue';
import ProductsPanel from './ProductsPanel.vue';
import ResourcesPanel from './ResourcesPanel.vue';
import { useNavbarEnv } from './context';
import type { OpenMenu } from './hooks';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';

const PHASE_CLASS = { 'from-r': styles.fromR, 'from-l': styles.fromL, 'to-l': styles.toL, 'to-r': styles.toR } as const;

/** How wide each panel wants to be, and the width under which it stacks. */
const PANELS: Record<string, { w: number; min: number }> = {
  products: { w: 780, min: 660 },
  resources: { w: 700, min: 600 },
  pricing: { w: 620, min: 560 },
  customers: { w: 660, min: 580 },
  integrations: { w: 580, min: 480 },
};

interface Pane {
  id: number;
  key: string;
  width: number;
  narrow: boolean;
  narrow2: boolean;
  phase: '' | 'from-r' | 'from-l' | 'to-l' | 'to-r';
  leaving: boolean;
}

/** The panel: one card that opens under its trigger and morphs between menus. */
const props = defineProps<{
  open: OpenMenu | null;
  /** The bar the panel hangs from. */
  bar: HTMLElement | null;
}>();
const emit = defineEmits<{ go: [label: string] }>();

const env = useNavbarEnv();
const id = useId();
const panel = ref<HTMLElement | null>(null);
const panes = ref<Pane[]>([]);
const on = ref(false);
const snap = ref(false);
const geo = ref({ top: 0, left: 0, width: 300, height: 200, caret: 40 });
let seq = 0;
let live: number | null = null;
let wasOn = false;
const paneEls = new Map<number, HTMLElement>();
let timers: ReturnType<typeof setTimeout>[] = [];
const leaveTimers: ReturnType<typeof setTimeout>[] = [];
let ro: ResizeObserver | null = null;
onBeforeUnmount(() => {
  timers.forEach(clearTimeout);
  leaveTimers.forEach(clearTimeout);
  ro?.disconnect();
});

const trackHeight = () => {
  ro?.disconnect();
  ro = null;
  const el = live == null ? undefined : paneEls.get(live);
  if (!el) return;
  const set = () => {
    if (geo.value.height !== el.offsetHeight) geo.value = { ...geo.value, height: el.offsetHeight };
  };
  set();
  ro = new ResizeObserver(set);
  ro.observe(el);
};

watch(
  () => props.open,
  async (open, prevOpen) => {
    if (open === prevOpen) return;
    // The trigger points at the panel.
    prevOpen?.trigger.removeAttribute('aria-controls');
    open?.trigger.setAttribute('aria-controls', id);
    timers.forEach(clearTimeout);
    timers = [];
    if (!open) {
      wasOn = false;
      on.value = false;
      timers.push(
        setTimeout(() => {
          panes.value = [];
          live = null;
          trackHeight();
        }, 200),
      );
      return;
    }
    const meta = PANELS[open.key];
    const r = env.root;
    const b = props.bar;
    if (!meta || !r || !b) return;
    const g = panelGeometry(r, b, open.trigger, meta.w);
    const first = !wasOn;
    wasOn = true;
    const n = ++seq;
    const pane: Pane = { id: n, key: open.key, width: g.width, narrow: g.width < meta.min, narrow2: g.width < 460, phase: first ? '' : open.dir >= 0 ? 'from-r' : 'from-l', leaving: false };
    const prev = live;
    live = n;
    snap.value = first;
    geo.value = { ...geo.value, top: g.top, left: g.left, width: g.width, caret: g.caret };
    const kept = first ? [] : panes.value.map((x) => (x.id === prev ? { ...x, leaving: true, phase: (open.dir >= 0 ? 'to-l' : 'to-r') as Pane['phase'] } : x));
    panes.value = [...kept, pane];
    await nextTick();
    trackHeight();
    if (first) {
      timers.push(setTimeout(() => (on.value = true), 0));
      requestAnimationFrame(() => requestAnimationFrame(() => (snap.value = false)));
    } else {
      on.value = true;
      if (prev != null) leaveTimers.push(setTimeout(() => (panes.value = panes.value.filter((x) => x.id !== prev)), 320));
      requestAnimationFrame(() => requestAnimationFrame(() => (panes.value = panes.value.map((x) => (x.id === n ? { ...x, phase: '' } : x)))));
    }
  },
);

const setPaneEl = (paneId: number, el: unknown) => {
  if (el) paneEls.set(paneId, el as HTMLElement);
  else paneEls.delete(paneId);
};
const onClick = (e: MouseEvent) => {
  const go = (e.target as Element).closest<HTMLElement>('[data-go]');
  if (go) emit('go', go.dataset.go!);
};
defineExpose({ panel });
</script>

<template>
  <!-- Clicks on any row bubble here so the block can close the panel and announce where it goes. -->
  <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/no-static-element-interactions -->
  <div
    :id="id"
    ref="panel"
    role="region"
    :aria-label="env.t('data.navbar.menu')"
    :class="clsx(styles.mp2, on && styles.on, snap && styles.snap)"
    :style="{ top: `${geo.top}px`, left: `${geo.left}px`, width: `${geo.width}px`, height: `${geo.height}px`, '--ox': `${geo.caret + 5}px` }"
    @click="onClick"
  >
    <span :class="styles.caret" aria-hidden="true" :style="{ left: `${geo.caret}px` }" />
    <div :class="styles.clip">
      <div
        v-for="p in panes"
        :key="p.id"
        :ref="(el) => setPaneEl(p.id, el)"
        :class="clsx(styles.pane2, p.narrow && styles.narrow, p.narrow2 && styles.narrow2, p.phase && PHASE_CLASS[p.phase])"
        data-pane
        :data-leaving="p.leaving ? '' : undefined"
        :style="{ width: `${p.width}px` }"
        :inert="p.leaving"
      >
        <MegaMenuPanel bare>
          <ProductsPanel v-if="p.key === 'products'" />
          <ResourcesPanel v-else-if="p.key === 'resources'" />
          <PricingPanel v-else-if="p.key === 'pricing'" />
          <CustomersPanel v-else-if="p.key === 'customers'" />
          <IntegrationsPanel v-else-if="p.key === 'integrations'" />
          <PanelFooter />
        </MegaMenuPanel>
      </div>
    </div>
  </div>
</template>
