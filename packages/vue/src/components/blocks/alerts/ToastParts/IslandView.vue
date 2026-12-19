<script setup lang="ts">
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IslandPill from './IslandPill.vue';
import CloseButton from '../../../../internal/CloseButton.vue';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import {
  alertReducedMotion,
  alertSwipe,
  morphPill,
  type IslandMachine,
  type ToastBlockLabels,
  type ToastItem,
} from '@orvain/utils';
import Gl from '../AlertParts/Gl.vue';
import { RollText } from '../../../RollText';
import { useStore } from '../AlertParts/useStore';
import styles from '@orvain/styles/components/blocks/alerts/ToastBlocks/ToastBlocks.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** Internal. The island: one ink pill that morphs between messages; the waiting ones sit behind a "n more" chip. */
const props = defineProps<{ machine: IslandMachine; labels: ToastBlockLabels; fallback: () => HTMLElement | null }>();
const snap = useStore(props.machine);
const host = ref<HTMLElement | null>(null);
const front = ref<HTMLElement | null>(null);
const more = ref<{ $el: HTMLElement } | null>(null);
const minis = new Map<string, HTMLElement>();
const lid = useId();
let was: { w: number; h: number } | null = null;
let hadFront = false;
let stopMorph: (() => void) | undefined;
let stopSwipe: (() => void) | undefined;
let stopFrame: (() => void) | undefined;

const top = computed(() => snap.value.items[0]);
const n = computed(() => snap.value.items.length - 1);
const older = computed(() => snap.value.items.slice(1).reverse());
const moreLabel = computed(() => (n.value === 1 ? props.labels.moreOne : props.labels.moreMany).replace('{n}', String(n.value)));

onMounted(() => {
  props.machine.setHooks({
    itemHasFocus: (it) => {
      const a = document.activeElement;
      return !!a && (it === props.machine.snapshotTop() ? !!front.value?.contains(a) : !!minis.get(it.id)?.contains(a));
    },
    willMorph: () => {
      const p = front.value;
      was = p ? { w: p.offsetWidth, h: p.offsetHeight } : null;
    },
  });
  stopFrame = props.machine.onFrame((_it, p) => front.value?.style.setProperty('--p', p.toFixed(4)));
});
onBeforeUnmount(() => {
  stopMorph?.();
  stopSwipe?.();
  stopFrame?.();
});

// The front pill changed: grow or shrink it from its old size; a pill that has just appeared slides up.
watch(
  () => `${top.value?.id}:${top.value?.rev}`,
  () => {
    const p = front.value;
    stopMorph?.();
    if (!p) {
      hadFront = false;
      return;
    }
    const w = was;
    was = null;
    if (w && hadFront) stopMorph = morphPill(p, w.w, w.h, p.querySelector<HTMLElement>(`.${styles.tx}`));
    else if (!hadFront && !alertReducedMotion()) {
      p.classList.add(...styles.rise!.split(" "));
      p.addEventListener('animationend', () => p.classList.remove(...styles.rise!.split(" ")), { once: true });
    }
    hadFront = true;
  },
  { flush: 'post' },
);
watch(
  () => !!top.value,
  (has) => {
    stopSwipe?.();
    stopSwipe = undefined;
    const p = front.value;
    if (!has || !p) return;
    stopSwipe = alertSwipe(p, props.machine.clock, styles.drag as string, (dir) => {
      p.style.translate = `${dir * 120}% 0`;
      const it = props.machine.snapshotTop();
      if (it) props.machine.dismiss(it, true);
    });
  },
  { flush: 'post', immediate: true },
);
watch(
  () => snap.value.focusReq.n,
  () => {
    const r = snap.value.focusReq;
    if (!r.n) return;
    void nextTick(() => {
      if (r.target === 'item') front.value?.focus();
      else if (r.target === 'more') more.value?.$el.focus();
      else if (r.target === 'return') {
        const to = props.machine.takeReturnTo();
        (to && to.isConnected && to !== document.body ? to : props.fallback())?.focus();
      }
    });
  },
  { flush: 'post' },
);

const setMini = (id: string, el: unknown) => {
  if (el) minis.set(id, el as HTMLElement);
  else minis.delete(id);
};
const onBlur = () => setTimeout(() => props.machine.setFocusWithin(!!host.value?.contains(document.activeElement)), 0);
const onKey = (e: KeyboardEvent) => {
  if (e.key !== 'Escape') return;
  const mini = (e.target as Element).closest(`.${styles.pill}.${styles.mini}`) as HTMLElement | null;
  if (mini) {
    e.preventDefault();
    const it = snap.value.items.find((i: ToastItem) => minis.get(i.id) === mini);
    if (it) props.machine.dismiss(it);
    return;
  }
  if ((e.target as Element).closest('[data-front]')) {
    e.preventDefault();
    if (top.value) props.machine.dismiss(top.value);
    return;
  }
  if (snap.value.open) {
    e.preventDefault();
    props.machine.setOpen(false, true);
  }
};
</script>

<template>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- the island handles Esc for the pill the focus is on -->
  <div
    ref="host"
    :class="styles['isl-host']"
    @pointerenter="machine.setHover(true)"
    @pointerleave="machine.setHover(false)"
    @focusin="machine.setFocusWithin(true)"
    @focusout="onBlur"
    @keydown="onKey"
  >
    <div :id="lid" :class="styles['isl-list']" role="list" :aria-label="labels.earlier">
      <template v-if="snap.open">
        <div
          v-for="(it, k) in older"
          :key="it.id"
          :ref="(el) => setMini(it.id, el)"
          :class="clsx(styles.pill, styles.mini)"
          role="listitem"
          tabindex="0"
          :style="{ '--n': older.length - k }"
          :aria-label="it.text"
        >
          <span :class="styles.tx">{{ it.text }}</span>
          <CloseButton unstyled :class="styles.px" :icon-class-name="styles.ico" data-a="x" :label="labels.dismiss" @click="machine.dismiss(it)" />
        </div>
      </template>
    </div>
    <div :class="styles['isl-row']">
      <FlatButton ref="more" variant="primary" intent="ink" size="xs" pill :left-icon="false"
        :right-icon="false"
       
        :class="styles.more"
        :aria-expanded="snap.open"
        :aria-controls="lid"
        :hidden="n < 1"
        @click="machine.toggleOpen()"
      >
        <span :class="styles.mi">
          <!-- The name is the full phrase; the rolling figure and "more" are what it looks like. -->
          <VisuallyHidden>{{ moreLabel }}</VisuallyHidden>
          <RollText look="digits" roll-on-mount :class="styles.roll" :value="String(Math.max(n, 1))" decorative />
          <span aria-hidden="true">{{ labels.more }}</span>
          <Gl n="arrow-up" :size="24" :class="styles.ico" />
        </span>
      </FlatButton>
      <div
        v-if="top"
        ref="front"
        :class="clsx(styles.pill, !top.act && styles['no-act'])"
        data-front=""
        tabindex="0"
        :data-k="top.k"
        :role="top.k === 'error' ? 'alert' : 'status'"
        :aria-labelledby="`${top.id}l`"
        :style="{ '--p': top.dur ? Math.max(0, top.left / top.dur) : 1 }"
      >
        <template v-for="r in [`${top.id}${top.rev}`]" :key="r">
          <IslandPill :item="top" :machine="machine" :labels="labels" />
        </template>
      </div>
      <div
        v-if="snap.leaving"
        :key="snap.leaving.item.id"
        :class="clsx(styles.pill, !snap.leaving.item.act && styles['no-act'])"
        :data-k="snap.leaving.item.k"
        :style="{ opacity: 0, translate: snap.leaving.swiped ? '120% 0' : '0 calc(var(--orvain-global-spacing-3) * 1px)', pointerEvents: 'none' }"
        aria-hidden="true"
      >
        <IslandPill leaving :item="snap.leaving.item" :machine="machine" :labels="labels" />
      </div>
    </div>
  </div>
</template>
