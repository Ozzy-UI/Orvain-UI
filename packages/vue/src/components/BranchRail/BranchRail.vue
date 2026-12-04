<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, onUpdated, ref, watch } from 'vue';
import { clsx } from 'clsx';
import {
  RAIL_COMET,
  measureRailPaths,
  observeRail,
  placeRailAnchors,
  type BranchRailLayout,
  type BranchRailLink,
  type BranchRailPath,
} from '@orvain/utils';
import styles from '@orvain/styles/components/BranchRail/BranchRail.module.css';

export type { BranchRailLayout, BranchRailLink, BranchRailLinkState, BranchRailPath } from '@orvain/utils';

/**
 * BranchRail — draws the lines between an agent's steps, branches and
 * sub-agents. Lay the nodes out as usual (default slot) and mark each with
 * `data-rail-node="id"`; the rail measures them (and follows them while they
 * move) and draws 1.5px lines with rounded elbows behind them.
 *
 * On a canvas it also joins ports (`anchor: 'center'`), carries a Tag on a
 * line (`label`), shows where work has passed (`reached`, `skipped`) and lets a
 * comet ride a link (`comet`, 0 to 1). Children marked
 * `data-rail-anchor="from>to"` are placed on that link: at its turn, or with
 * `data-rail-where="comet"` riding just above the comet.
 */
export interface BranchRailProps {
  /** `rail` (default): one line through the nodes in order, branches hang off
   *  on an elbow. `tree`: each node hangs off its parent. `graph`: links bend
   *  down, across and down. `origin`: links leave one column and enter another.
   *  `course`: the rail on its side, branches peeling off below. */
  layout?: BranchRailLayout;
  /** The links to draw. Without them a `rail` joins its nodes in order, and a
   *  node with `data-rail-node` hangs off that node. */
  links?: BranchRailLink[];
  /** Elbow radius in px. Default 10. */
  radius?: number;
  /** Space between a line's end and its node, in px. Default 4. */
  gap?: number;
  /** `rail` without `links`: the `data-rail-node` id the agent has reached.
   *  The line is solid up to it and dotted beyond, where it has yet to go. */
  reached?: string | null;
  /** `canvas`: wires take the canvas colours (Canvas, Workflow canvas, Flow connector). */
  surface?: 'default' | 'canvas';
  /** Makes each link hoverable and clickable (a 14px invisible hit line). */
  interactive?: boolean;
}

const props = withDefaults(defineProps<BranchRailProps>(), {
  layout: 'rail',
  radius: 10,
  gap: 4,
  surface: 'default',
  interactive: false,
});
const emit = defineEmits<{
  /** The pointer enters (key) or leaves (null) a link. Needs `interactive`. */
  linkHover: [key: string | null];
  /** A link is clicked. Needs `interactive`. */
  linkClick: [key: string];
  /** The measured links, whenever they change (to place your own controls on them). */
  pathsChange: [paths: BranchRailPath[]];
}>();
defineSlots<{ default?(): unknown }>();

const root = ref<HTMLDivElement | null>(null);
const svg = ref<SVGSVGElement | null>(null);
const paths = ref<BranchRailPath[]>([]);
const update = () => {
  if (!root.value) return;
  const next = measureRailPaths(root.value, props.layout, props.links, { radius: props.radius, gap: props.gap, reached: props.reached });
  const prev = paths.value;
  const same =
    prev.length === next.length &&
    prev.every(
      (p, i) => p.d === next[i]!.d && p.state === next[i]!.state && p.pulse === next[i]!.pulse && p.comet === next[i]!.comet && p.label === next[i]!.label,
    );
  if (!same) paths.value = next;
};
// Comets, the ink behind them and anything anchored to a link follow the drawn paths.
const place = () => {
  if (root.value && svg.value) placeRailAnchors(root.value, svg.value, paths.value);
};
// The hit lines report hover and clicks (listened on the svg, one handler for all).
const hitOf = (t: EventTarget | null) => (t instanceof Element ? t.getAttribute('data-rail-hit') : null);
const onOver = (e: Event) => {
  const k = hitOf(e.target);
  if (k) emit('linkHover', k);
};
const onOut = (e: Event) => {
  const k = hitOf(e.target);
  if (k && hitOf((e as PointerEvent).relatedTarget) !== k) emit('linkHover', null);
};
const onHitClick = (e: Event) => {
  const k = hitOf(e.target);
  if (k) emit('linkClick', k);
};
let stop: (() => void) | undefined;
onMounted(() => {
  update();
  place();
  if (root.value) stop = observeRail(root.value, update);
  svg.value?.addEventListener('pointerover', onOver);
  svg.value?.addEventListener('pointerout', onOut);
  svg.value?.addEventListener('click', onHitClick);
});
onUpdated(() => {
  update();
  place();
});
watch(() => [props.layout, props.links, props.radius, props.gap, props.reached], update, { deep: true, flush: 'post' });
watch(paths, (p) => emit('pathsChange', p), { flush: 'post' });
onBeforeUnmount(() => {
  stop?.();
  svg.value?.removeEventListener('pointerover', onOver);
  svg.value?.removeEventListener('pointerout', onOut);
  svg.value?.removeEventListener('click', onHitClick);
});

const emphasis = (key: string) => props.links?.find((l) => `${l.from}>${l.to}` === key)?.emphasis;
const labelled = computed(() => paths.value.filter((p) => p.label));
</script>

<template>
  <div
    ref="root"
    :class="clsx(styles.root)"
    data-rail-root=""
    :data-layout="layout"
    :data-surface="surface === 'canvas' ? 'canvas' : undefined"
  >
    <svg ref="svg" :class="styles.svg" aria-hidden="true" focusable="false">
      <g v-for="p in paths" :key="p.key">
        <path :class="styles.path" :d="p.d" :data-state="p.state" :data-emphasis="emphasis(p.key)" :data-rail-path="p.key" />
        <template v-if="p.comet != null">
          <path :class="styles.ink" :d="p.d" :data-rail-ink="p.key" />
          <circle
            v-for="(c, i) in RAIL_COMET"
            :key="i"
            :class="styles.comet"
            :r="c.r"
            :opacity="c.opacity"
            :data-rail-comet="p.key"
            :data-tone="p.state === 'error' ? 'error' : undefined"
          />
        </template>
        <circle v-if="p.pulse" :class="styles.pulse" r="2.5" :data-state="p.state">
          <animateMotion dur="1.1s" repeatCount="indefinite" :path="p.d" />
        </circle>
        <path v-if="interactive" :class="styles.hit" :d="p.d" :data-rail-hit="p.key" />
      </g>
    </svg>
    <span
      v-for="p in labelled"
      :key="p.key"
      :class="styles.label"
      :data-state="p.state"
      :style="{ left: `${p.mid.x}px`, top: `${p.mid.y}px` }"
    >{{ p.label }}</span>
    <slot />
  </div>
</template>
