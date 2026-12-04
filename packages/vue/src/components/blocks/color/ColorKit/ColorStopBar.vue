<script setup lang="ts">
import { ref } from 'vue';
import { type GradientStop, clamp01, enDataColor, gradientCss, sortedStops, stopCss } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { usePointerDrag } from './usePointerDrag';
import styles from '@orvain/styles/components/blocks/color/ColorKit/ColorKit.module.css';
import ColorStopHandle from '../../../ColorStopHandle/ColorStopHandle.vue';

/** Stops on a bar: handles are APG sliders for position; click the bar to add; Delete removes. */
const props = defineProps<{
  stops: GradientStop[];
  cur: number;
  freshId?: number | undefined;
  /** Click on the bar: add a stop at this percent; returns its id. */
  addAt: (at: number) => number;
  /** Delete on a stop; returns false when it must stay (two stops). */
  removeById: (id: number) => boolean;
}>();
const emit = defineEmits<{
  select: [id: number];
  /** A stop moved (kind 'move' while dragging, 'end' on release). */
  move: [id: number, at: number, kind: 'move' | 'end'];
}>();
const t = useMessages(enDataColor);
const root = ref<HTMLDivElement | null>(null);
const held = ref<number | null>(null);
const drag = ref(false);
const pos = (e: PointerEvent, r: DOMRect) => clamp01((e.clientX - r.left - 12) / (r.width - 24)) * 100;
const focusStop = (id: number) => requestAnimationFrame(() => root.value?.querySelector<HTMLElement>(`[data-id="${id}"]`)?.focus({ preventScroll: true }));
const onPointerdown = usePointerDrag({
  start: (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-id]');
    if (b) {
      held.value = Number(b.dataset.id);
      emit('select', held.value);
      b.focus({ preventScroll: true });
      return true;
    }
    const at = Math.round(pos(e, root.value!.getBoundingClientRect()));
    const id = props.addAt(at);
    held.value = id;
    focusStop(id);
    return true;
  },
  move: (e, r) => {
    if (held.value != null) emit('move', held.value, Math.round(pos(e, r)), 'move');
  },
  end: () => {
    if (held.value != null) emit('move', held.value, props.stops.find((s) => s.id === held.value)?.at ?? 0, 'end');
    held.value = null;
  },
  dragging: (on) => (drag.value = on),
});
const onKeydown = (e: KeyboardEvent) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-id]');
  if (!b) return;
  const id = Number(b.dataset.id);
  const s = props.stops.find((x) => x.id === id);
  if (!s) return;
  let d: number;
  if (e.key === 'ArrowRight' || e.key === 'ArrowUp') d = e.shiftKey ? 10 : 1;
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') d = -(e.shiftKey ? 10 : 1);
  else if (e.key === 'Home') d = -s.at;
  else if (e.key === 'End') d = 100 - s.at;
  else if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    props.removeById(id);
    return;
  } else return;
  e.preventDefault();
  emit('move', id, clamp01(s.at + d, 0, 100), 'move');
};
</script>

<template>
<!-- eslint-disable vuejs-accessibility/no-static-element-interactions -- the keys and clicks are delegated from focusable children inside this element -->
  <div ref="root" :class="[styles.sbar, drag && styles.sbarDrag]" role="group" :aria-label="t('data.color.stopsGroup')" @pointerdown="onPointerdown" @keydown="onKeydown">
    <div :class="[styles.sbarBg, styles.chk]"><i :style="{ background: gradientCss({ type: 'linear', angle: 90, space: 'srgb', stops }) }" /></div>
    <ColorStopHandle
      v-for="(s, i) in sortedStops(stops)"
      :key="s.id"
      size="md"
      :color="stopCss(s)"
      :selected="s.id === cur"
      role="slider"
      :data-id="s.id"
      :class="[styles.stp, freshId === s.id && styles.stpNew]"
      :style="{ left: `calc(12px + ${s.at / 100} * (100% - 24px))` }"
      :aria-valuemin="0"
      :aria-valuemax="100"
      :aria-valuenow="Math.round(s.at)"
      :aria-valuetext="`${Math.round(s.at)}%, ${s.hex}`"
      :aria-label="t('data.color.stopLabel', { n: i + 1, total: stops.length, hex: s.hex })"
      @focus="s.id !== cur && emit('select', s.id)"
    />
  </div>
</template>
