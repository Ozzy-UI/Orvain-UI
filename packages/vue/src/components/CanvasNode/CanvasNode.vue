<script setup lang="ts">
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue';
import { clsx } from 'clsx';
import { snapToGrid } from '@orvain/utils';
import { useCanvas } from '../Canvas/canvasContext';
import Alert from '../Alert/Alert.vue';
import StatusIcon from '../StatusIcon/StatusIcon.vue';
import type { StatusIconStatus } from '../StatusIcon/StatusIcon.vue';
import styles from '@orvain/styles/components/CanvasNode/CanvasNode.module.css';

export type { CanvasPortType } from '@orvain/utils';
/** Where a step is in a run. It shows only by the StatusIcon (and the Banner tab): the card keeps its hairline. */
export type CanvasNodeState = 'idle' | 'running' | 'waiting' | 'failed' | 'done' | 'skipped';
export type CanvasNodeShape = 'card' | 'pill';
export type CanvasNodeAnchor = 'start' | 'center';

export interface CanvasNodeTab {
  /** `warning` or `error`: the Banner's intent (its icon carries the tone). */
  tone: 'warning' | 'error';
  title: string;
  text?: string;
}

/**
 * CanvasNode — one step on a Canvas: a radius-16 card with the lightest
 * hairline in every state, a 56px header (tile, title, one muted line,
 * StatusIcon) and a body. `state` shows only by the StatusIcon and, for a
 * failed or waiting step, the Banner tab rising out of the top. Put
 * CanvasNodePort on any edge to wire it.
 */
export interface CanvasNodeProps {
  /** The node's key: `data-canvas-node`, read by the Canvas fit and minimap. */
  nodeKey: string;
  /** Where it sits, in world units. */
  x: number;
  y: number;
  /** `start` (default): `x` is the left edge. `center`: `x` is the middle. */
  anchor?: CanvasNodeAnchor;
  /** Width in px. Default: the card's CSS width (a spacing-token calc); a pill fits its content. */
  width?: number;
  /** Default `card`. `pill` for triggers, conditions and entry points. */
  shape?: CanvasNodeShape;
  title?: string;
  /** One muted line under the title (always muted: the state shows in the StatusIcon). */
  subtitle?: string;
  /** Small text right of the title (a time, the kind of trigger). */
  aside?: string;
  /** The one state prop: where the step is in a run. The StatusIcon on the right shows it (`idle` shows none). Default `idle`. */
  state?: CanvasNodeState;
  /** A 1px ink ring. */
  selected?: boolean;
  dimmed?: boolean;
  /** A Banner tab rising out of the top of the card. */
  tab?: CanvasNodeTab | null;
  /** Drag the header to move the node; the position snaps to `snap` px. */
  draggable?: boolean;
  /** Snap step for dragging, in px. Default 10. */
  snap?: number;
  /** Eases to a new position instead of jumping (a step making room). */
  animateMove?: boolean;
}

const props = withDefaults(defineProps<CanvasNodeProps>(), {
  anchor: 'start',
  shape: 'card',
  state: 'idle',
  selected: false,
  dimmed: false,
  draggable: false,
  snap: 10,
  animateMove: false,
});
const emit = defineEmits<{
  /** Dragged to a new position (snapped). */
  move: [x: number, y: number];
  /** Dragging starts or ends. */
  draggingChange: [dragging: boolean];
  /** A click (no drag) or Enter on the header. */
  open: [];
}>();
defineSlots<{
  /** The body under the header. */
  default?(): unknown;
  /** The app tile, AiMark star or glyph tile on the left of the header. */
  mark?(): unknown;
  /** Text in place of `title`. */
  title?(): unknown;
  /** Text in place of `subtitle`. */
  subtitle?(): unknown;
  /** Text in place of `aside`. */
  aside?(): unknown;
  /** After the title, inside the header (an output port). */
  headerEnd?(): unknown;
  /** Under the body, full width. */
  footer?(): unknown;
  /** Ports on the card's own edges (a step's in and out); ports on a row go in the body. */
  ports?(): unknown;
}>();

const instance = getCurrentInstance();
const listens = (name: string) => !!instance?.vnode.props?.[name];
const canvas = useCanvas();
const card = ref<HTMLDivElement | null>(null);
const dragging = ref(false);
const cardW = ref(0);
let drag: { id: number; sx: number; sy: number; nx: number; ny: number; moved: boolean } | null = null;

// A pill centred on `x` needs its own width.
let ro: ResizeObserver | undefined;
onMounted(() => {
  const c = card.value;
  if (!c) return;
  cardW.value = c.offsetWidth;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => (cardW.value = c.offsetWidth));
    ro.observe(c);
  }
});
onBeforeUnmount(() => ro?.disconnect());

const shown = computed<CanvasNodeState>(() => props.state);
const iconStatus = computed<StatusIconStatus | undefined>(() => (props.state !== 'idle' ? props.state : undefined));

const onPointerDown = (e: PointerEvent) => {
  if (e.button !== 0) return;
  if ((e.target as HTMLElement).closest('button, a, input, textarea, [data-canvas-port]')) return;
  drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, nx: props.x, ny: props.y, moved: false };
  (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
};
const onPointerMove = (e: PointerEvent) => {
  const d = drag;
  if (!d || d.id !== e.pointerId) return;
  const dx = e.clientX - d.sx;
  const dy = e.clientY - d.sy;
  if (!d.moved && Math.hypot(dx, dy) < 4) return;
  if (!props.draggable || !listens('onMove')) return;
  if (!d.moved) {
    d.moved = true;
    dragging.value = true;
    emit('draggingChange', true);
  }
  const s = canvas?.getScale() ?? 1;
  emit('move', snapToGrid(d.nx + dx / s, props.snap), snapToGrid(d.ny + dy / s, props.snap));
};
const onPointerUp = (e: PointerEvent) => {
  const d = drag;
  if (!d || d.id !== e.pointerId) return;
  drag = null;
  if (d.moved) {
    dragging.value = false;
    emit('draggingChange', false);
  } else emit('open');
};
const onKeyDown = (e: KeyboardEvent) => {
  if (listens('onOpen') && (e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
    e.preventDefault();
    emit('open');
  }
};
const interactiveHead = computed(() => listens('onOpen') || props.draggable);
const headAttrs = computed(() =>
  interactiveHead.value
    ? {
        role: 'button',
        tabindex: 0,
        'aria-pressed': listens('onOpen') ? props.selected : undefined,
        onPointerdown: onPointerDown,
        onPointermove: onPointerMove,
        onPointerup: onPointerUp,
        onPointercancel: onPointerUp,
        onKeydown: onKeyDown,
      }
    : {},
);
const rootStyle = computed(() => {
  const left = props.anchor === 'center' ? props.x - (props.shape !== 'pill' && props.width != null ? props.width : cardW.value) / 2 : props.x;
  return {
    left: `${left}px`,
    top: `${props.y}px`,
    width: props.shape === 'pill' || props.width == null ? undefined : `${props.width}px`,
  };
});
</script>

<template>
  <div
    :class="clsx(styles.root)"
    :data-canvas-node="nodeKey"
    :data-state="shown"
    :data-shape="shape"
    :data-selected="selected ? '' : undefined"
    :data-dimmed="dimmed ? '' : undefined"
    :data-dragging="dragging ? '' : undefined"
    :data-moving="animateMove && !dragging ? '' : undefined"
    :data-tab="tab ? tab.tone : undefined"
    :style="rootStyle"
  >
    <div v-if="tab" :class="styles.tab" :data-tone="tab.tone" :title="typeof tab.title === 'string' ? (typeof tab.text === 'string' ? `${tab.title} · ${tab.text}` : tab.title) : undefined">
      <Alert
        :class="styles.banner"
        look="bar"
        :intent="tab.tone"
        :title="tab.title"
        :description="tab.text != null"
        :description-text="tab.text"
        :link-button="false"
        :dismiss-icon="false"
      />
    </div>
    <div ref="card" :class="styles.card" data-canvas-card="">
      <!-- A div acting as a button, on purpose: the header is the node's drag surface (pointer capture, snap) and
           may hold other controls (headerEnd, ports), which a real button cannot. Its focus ring is the DS one. -->
      <div
        :class="styles.header"
        :data-grab="draggable ? '' : undefined"
        :data-open="listens('onOpen') && !draggable ? '' : undefined"
        v-bind="headAttrs"
      >
        <span v-if="$slots.mark" :class="styles.mark"><slot name="mark" /></span>
        <span :class="styles.titles">
          <span :class="styles.title"><slot name="title">{{ title }}</slot></span>
          <span v-if="($slots.subtitle || subtitle != null) && shape !== 'pill'" :class="styles.subtitle"><slot name="subtitle">{{ subtitle }}</slot></span>
        </span>
        <span v-if="$slots.aside || aside != null" :class="styles.aside"><slot name="aside">{{ aside }}</slot></span>
        <span v-if="iconStatus" :class="styles.status">
          <StatusIcon :status="iconStatus" />
        </span>
        <slot name="headerEnd" />
      </div>
      <div v-if="$slots.default" :class="styles.body"><slot /></div>
      <slot name="footer" />
      <slot name="ports" />
    </div>
  </div>
</template>
