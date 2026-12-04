<script setup lang="ts">
import { computed, getCurrentInstance, onBeforeUnmount, onMounted, provide, ref, shallowRef, watch, watchEffect } from 'vue';
import { clsx } from 'clsx';
import {
  circlePath,
  createGeoMapCamera,
  flatOutlinePath,
  geoMapAreaDrawing,
  graticule,
  orthographicLinesPath,
  orthographicPolygonsPath,
  paintMapDots,
  polygonsPath,
  projectedPath,
  worldLand,
  worldLandWithoutAntarctica,
  type GeoMapAppearance,
  type GeoMapAreaPark,
  type GeoMapAreaSpec,
  type GeoMapCamera,
  type GeoMapFitOptions,
  type GeoMapInset,
  type GeoMapView,
  type GeoPolygon,
  type MapHeatPoint,
  type MapPoint,
} from '@orvain/utils';
import { geoMapKey, type GeoMapContextValue, type GeoMapHandle } from './context';
import styles from '@orvain/styles/components/GeoMap/GeoMap.module.css';

export type { GeoMapHandle } from './context';

export interface GeoMapProps {
  /** `globe` (orthographic, on ink), `flat` (Equal Earth), `dots` (a dot grid with heat),
   *  `area` (a city drawn from `area`) or `plan` (your own units, `plan`). Default `flat`. */
  appearance?: GeoMapAppearance | undefined;
  /** What the map shows, for assistive tech ("Map of sales by city"). */
  label: string;
  /** `globe`, `flat`, `dots`: the land. Default the world (`flat` and `dots` leave Antarctica out). */
  land?: GeoPolygon[] | undefined;
  /** `area`: the city to draw. */
  area?: GeoMapAreaSpec | undefined;
  /** `plan`: its size in plan units. Default 1000 × 600. */
  plan?: { width: number; height: number } | undefined;
  /** `dots`: places that glow, by value. */
  heat?: MapHeatPoint[] | undefined;
  /** `area`: a route kept in focus; the rest of the city sits a step back. */
  focus?: MapPoint[] | undefined;
  /** The view to start from (see `GeoMapView`). */
  initialView?: Partial<GeoMapView> | undefined;
  /** `globe`: where its centre sits, as shares of the width and height. Default `[0.5, 0.5]`. */
  origin?: [number, number] | undefined;
  /** Room taken by chrome over the map (a floating card): fits and follows centre on the rest. */
  inset?: GeoMapInset | undefined;
  /** Drag to turn (globe) or pan. Default on, except `dots`. */
  draggable?: boolean | undefined;
  /** Keeps these points in frame and eases after them as they move. Dragging or zooming lets go. */
  follow?: [number, number][] | null | undefined;
  followOptions?: GeoMapFitOptions | undefined;
}

/**
 * GeoMap — the surface every map sits on: the globe, the flat world, a dot
 * world, a city drawn like a printed map, or a plan in your own units. It owns
 * the camera (fly to a frame, zoom in steps, drag, follow a moving point) and
 * lays its children out from map coordinates, at their screen size.
 * Slots: `default` (markers, routes, labels, zones, a callout, MapControls),
 * `decor` (SVG in plan units under the children) and `overlay` (over them).
 */
const props = withDefaults(defineProps<GeoMapProps>(), {
  appearance: 'flat',
  draggable: undefined,
  follow: undefined,
});
const emit = defineEmits<{
  /** The camera stopped following because the map was moved by hand. */
  followEnd: [];
  /** A click on the map itself, not on a marker, zone or control. */
  backgroundClick: [];
}>();
defineSlots<{
  /** The parts on the map; `map` is the live context (camera, size), for layout that follows the camera. */
  default?(props: { map: GeoMapContextValue }): unknown;
  decor?(): unknown;
  overlay?(): unknown;
}>();

const uid = `gm${getCurrentInstance()?.uid ?? Math.floor(Math.random() * 1e6)}`;
const rootRef = ref<HTMLDivElement | null>(null);
const planSize = computed<[number, number]>(() =>
  props.appearance === 'area' && props.area ? [props.area.width, props.area.height] : [props.plan?.width ?? 1000, props.plan?.height ?? 600],
);
const flatLand = computed(() => props.land ?? (props.appearance === 'globe' ? worldLand() : worldLandWithoutAntarctica()));
const camera = shallowRef<GeoMapCamera>(
  createGeoMapCamera({ appearance: props.appearance, land: flatLand.value, size: planSize.value, view: props.initialView, origin: props.origin }),
);
const version = ref(0);
let unsub = camera.value.subscribe(() => (version.value = camera.value.version));
// a new camera only when the kind of map changes
watch([() => props.appearance, flatLand, () => planSize.value[0], () => planSize.value[1]], () => {
  unsub();
  camera.value.destroy();
  const c = createGeoMapCamera({ appearance: props.appearance, land: flatLand.value, size: planSize.value, view: props.initialView, origin: props.origin });
  camera.value = c;
  unsub = c.subscribe(() => (version.value = c.version));
  measure();
});
onBeforeUnmount(() => {
  unsub();
  camera.value.destroy();
});
watch(
  () => props.origin?.join(','),
  () => {
    if (props.origin) camera.value.setOrigin(props.origin);
  },
);
watch(
  () => JSON.stringify(props.inset ?? {}),
  () => camera.value.setInset(props.inset ?? {}),
  { immediate: true },
);

/* size */
const root = shallowRef<HTMLDivElement | null>(null);
function measure() {
  const el = rootRef.value;
  if (el) camera.value.resize(el.clientWidth, el.clientHeight);
}
let ro: ResizeObserver | null = null;
onMounted(() => {
  root.value = rootRef.value;
  measure();
  if (typeof ResizeObserver === 'function' && rootRef.value) {
    ro = new ResizeObserver(measure);
    ro.observe(rootRef.value);
  }
});
onBeforeUnmount(() => ro?.disconnect());

/* follow */
const followKey = computed(() => (props.follow ? props.follow.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') : ''));
watch(
  [followKey, () => JSON.stringify(props.followOptions ?? {}), camera],
  () => camera.value.follow(props.follow ?? null, props.followOptions),
  { immediate: true },
);
// dragging, zooming or a fit lets go of the points: tell the block once
let following = false;
watch(version, () => {
  if (following && !camera.value.following && props.follow) emit('followEnd');
  following = camera.value.following;
});

const handle: GeoMapHandle = {
  get camera() {
    return camera.value;
  },
  fit: (points, options) => camera.value.fit(points, options),
  flyTo: (view, ms) => camera.value.fly(view, ms),
  zoomIn: () => camera.value.zoomIn(),
  zoomOut: () => camera.value.zoomOut(),
  home: (ms) => camera.value.home(ms),
};
defineExpose(handle);

/* drag, click, wheel, keys */
const isUi = (t: EventTarget | null) => t instanceof Element && !!t.closest('button, a, input, [data-map-ui]');
const canDrag = computed(() => props.draggable ?? props.appearance !== 'dots');
const dragging = ref(false);
let drag: { x: number; y: number; id: number; moved: boolean; ui: boolean } | null = null;
function onPointerDown(e: PointerEvent) {
  if (e.button !== 0) return;
  drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false, ui: isUi(e.target) };
}
function onPointerMove(e: PointerEvent) {
  const d = drag;
  if (!d || d.ui || !canDrag.value) return;
  const dx = e.clientX - d.x;
  const dy = e.clientY - d.y;
  const cam = camera.value;
  if (!d.moved) {
    if (Math.hypot(dx, dy) < 4) return;
    if (props.appearance === 'plan' && cam.atHome) return;
    d.moved = true;
    cam.dragStart();
    try {
      rootRef.value?.setPointerCapture(d.id);
    } catch {
      /* the pointer already went */
    }
    dragging.value = true;
  }
  cam.dragTo(dx, dy);
}
function endDrag(e: PointerEvent, click: boolean) {
  const d = drag;
  drag = null;
  dragging.value = false;
  if (click && d && !d.moved && !d.ui && !isUi(e.target)) emit('backgroundClick');
}
function onWheel(e: WheelEvent) {
  if (!(e.ctrlKey || e.metaKey) || props.appearance === 'dots' || !rootRef.value) return;
  e.preventDefault();
  const r = rootRef.value.getBoundingClientRect();
  camera.value.zoomBy(Math.exp(-e.deltaY * 0.01), [e.clientX - r.left, e.clientY - r.top], 0);
}
onMounted(() => rootRef.value?.addEventListener('wheel', onWheel, { passive: false }));
onBeforeUnmount(() => rootRef.value?.removeEventListener('wheel', onWheel));
function onKey(e: KeyboardEvent) {
  if (e.defaultPrevented || e.target !== e.currentTarget) return;
  const step: Record<string, [number, number]> = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] };
  const s = step[e.key];
  if (s && canDrag.value) {
    e.preventDefault();
    camera.value.panBy(s[0], s[1]);
  } else if (e.key === '+' || e.key === '=') {
    e.preventDefault();
    camera.value.zoomIn();
  } else if (e.key === '-') {
    e.preventDefault();
    camera.value.zoomOut();
  }
}
// the map is a focusable group that pans with the arrow keys and by dragging
const surface = computed(() => ({
  tabindex: canDrag.value ? 0 : undefined,
  onPointerdown: onPointerDown,
  onPointermove: onPointerMove,
  onPointerup: (e: PointerEvent) => endDrag(e, true),
  onPointercancel: (e: PointerEvent) => endDrag(e, false),
  onKeydown: onKey,
}));

const ctx = computed<GeoMapContextValue>(() => {
  void version.value;
  const cam = camera.value;
  return { camera: cam, appearance: props.appearance, surface: props.appearance === 'globe' ? 'ink' : 'light', version: version.value, width: cam.width, height: cam.height, root: root.value };
});
provide(geoMapKey, ctx);
const ready = computed(() => ctx.value.width > 0);
const viewBox = computed(() => (void version.value, camera.value.viewBox().join(' ')));

/* ── globe ── */
const GRATICULE_15 = graticule(15, [-80, 80]);
const globe = computed(() => {
  void version.value;
  if (props.appearance !== 'globe') return null;
  const g = camera.value.globe();
  if (!g) return null;
  const [cx, cy] = g.translate;
  const land = flatLand.value;
  const front = orthographicPolygonsPath(land, g, 'front');
  return {
    atmosphere: circlePath(cx, cy, g.scale + 9),
    sphere: circlePath(cx, cy, g.scale),
    backLines: orthographicLinesPath(GRATICULE_15, g, 'back'),
    back: orthographicPolygonsPath(land, g, 'back'),
    lines: orthographicLinesPath(GRATICULE_15, g, 'front'),
    front,
  };
});

/* ── flat: drawn once at zoom 1, moved by one transform ── */
const GRATICULE_20 = graticule(20, [-60, 84]);
const flatKey = computed(() => {
  void version.value;
  const b = props.appearance === 'flat' ? camera.value.flatBase() : null;
  return b ? `${b.scale.toFixed(3)},${b.translate.join(',')}` : '';
});
const flat = computed(() => {
  if (!flatKey.value) return null;
  const b = camera.value.flatBase();
  if (!b) return null;
  return { lines: projectedPath(GRATICULE_20, b.project, false), land: polygonsPath(flatLand.value, b.project), outline: flatOutlinePath(b.project) };
});
const flatTransform = computed(() => {
  void version.value;
  const v = camera.value.view;
  return `translate(${v.x.toFixed(2)},${v.y.toFixed(2)}) scale(${v.k.toFixed(4)})`;
});

/* ── dots: a sharp 6px grid at every zoom; a move crossfades the old field into a new one ── */
const canvasA = ref<HTMLCanvasElement | null>(null);
const canvasB = ref<HTMLCanvasElement | null>(null);
let front: 'a' | 'b' = 'a';
let drawn: { view: GeoMapView; heat: string; w: number; h: number; theme: number } | null = null;
const theme = ref(0);
let dotsTimer: ReturnType<typeof setTimeout> | undefined;
let mo: MutationObserver | null = null;
let mq: MediaQueryList | null = null;
const bump = () => (theme.value += 1);
onMounted(() => {
  if (typeof MutationObserver === 'function') {
    mo = new MutationObserver(bump);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme', 'style'] });
  }
  mq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
  mq?.addEventListener?.('change', bump);
});
onBeforeUnmount(() => {
  mo?.disconnect();
  mq?.removeEventListener?.('change', bump);
  clearTimeout(dotsTimer);
});
const cssVar = (el: Element, name: string, fallback: string) => getComputedStyle(el).getPropertyValue(name).trim() || fallback;
watchEffect(
  () => {
    void version.value;
    const ca = canvasA.value;
    const cb = canvasB.value;
    const el = root.value;
    if (props.appearance !== 'dots' || !ca || !cb || !el) return;
    const cam = camera.value;
    const heatKey = JSON.stringify(props.heat ?? []);
    const t = cam.target;
    const W = cam.width;
    const H = cam.height;
    const th = theme.value;
    const last = drawn;
    const same = last && last.heat === heatKey && last.w === W && last.h === H && last.theme === th && Math.abs(last.view.k - t.k) < 1e-4 && Math.abs(last.view.x - t.x) < 0.5 && Math.abs(last.view.y - t.y) < 0.5;
    if (same) return;
    const proj = cam.flat(t);
    if (!proj) return;
    const land = flatLand.value;
    const heat = props.heat ?? [];
    const paint = (cv: HTMLCanvasElement) => paintMapDots(cv, proj, W, H, { land, heat, dot: cssVar(cv, 'color', 'rgba(7,7,7,.16)'), accent: cssVar(el, '--map-accent', '#e4572e') });
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate = !!last && last.w === W && last.h === H && last.theme === th && !reduced;
    const [cur, next] = front === 'a' ? [ca, cb] : [cb, ca];
    if (!animate || !last) {
      paint(cur);
      cur.dataset.state = '';
      cur.style.transform = '';
      next.dataset.state = 'pre';
    } else {
      const nk = t.k / last.view.k;
      cur.dataset.state = 'out';
      cur.style.transform = `translate(${t.x - last.view.x * nk}px, ${t.y - last.view.y * nk}px) scale(${nk})`;
      paint(next);
      next.dataset.state = 'pre';
      next.style.transform = '';
      requestAnimationFrame(() => {
        next.dataset.state = '';
      });
      front = front === 'a' ? 'b' : 'a';
      clearTimeout(dotsTimer);
      dotsTimer = setTimeout(() => {
        cur.dataset.state = 'pre';
        cur.style.transform = '';
      }, 900);
    }
    drawn = { view: { ...t }, heat: heatKey, w: W, h: H, theme: th };
  },
  { flush: 'post' },
);

/* ── area ── */
const drawing = computed(() => (props.appearance === 'area' && props.area ? geoMapAreaDrawing(props.area) : null));
const focusD = computed(() => (props.focus && props.focus.length > 1 ? `M${props.focus.map((p) => `${p[0]} ${p[1]}`).join(' L')}` : ''));
const areaTransform = computed(() => {
  void version.value;
  const vb = camera.value.viewBox();
  const k = camera.value.view.k;
  return `translate(${(-vb[0] * k).toFixed(2)} ${(-vb[1] * k).toFixed(2)}) scale(${k.toFixed(4)})`;
});
const parkRotate = (p: GeoMapAreaPark) => `rotate(${((p.rotate ?? 0) * 180) / Math.PI} ${p.at[0]} ${p.at[1]})`;
const AW = computed(() => props.area?.width ?? 0);
const AH = computed(() => props.area?.height ?? 0);
</script>

<template>
  <div
    ref="rootRef"
    role="group"
    aria-roledescription="map"
    :aria-label="label"
    :class="clsx(styles.root)"
    :data-appearance="appearance"
    :data-surface="appearance === 'globe' ? 'ink' : 'light'"
    :data-drag="canDrag && !(appearance === 'plan' && camera.atHome) ? '' : undefined"
    :data-dragging="dragging ? '' : undefined"
    v-bind="surface"
  >
    <template v-if="ready">
      <svg v-if="globe" :class="clsx(styles.layer, styles.base)" aria-hidden="true">
        <defs>
          <pattern :id="`${uid}-st`" width="3.2" height="3.2" patternUnits="userSpaceOnUse">
            <circle cx="1.6" cy="1.6" r="0.62" :class="styles.stipple" />
          </pattern>
        </defs>
        <path :class="styles.atmosphere" :d="globe.atmosphere" />
        <path :class="styles.sphere" :d="globe.sphere" />
        <path :class="styles.backLine" :d="globe.backLines" />
        <path :class="styles.back" :d="globe.back" />
        <path :class="styles.graticule" :d="globe.lines" />
        <path :class="styles.land" :d="globe.front" />
        <path :d="globe.front" :fill="`url(#${uid}-st)`" />
      </svg>
      <svg v-if="appearance === 'flat' && flat" :class="clsx(styles.layer, styles.base)" aria-hidden="true">
        <g :transform="flatTransform">
          <path :class="styles.flatGraticule" :d="flat.lines" />
          <clipPath :id="`${uid}-world`">
            <path :d="flat.outline" />
          </clipPath>
          <path :class="styles.flatLand" :d="flat.land" :clip-path="`url(#${uid}-world)`" />
        </g>
      </svg>
      <template v-if="appearance === 'dots'">
        <canvas ref="canvasA" :class="clsx(styles.layer, styles.base, styles.dots)" aria-hidden="true" />
        <canvas ref="canvasB" :class="clsx(styles.layer, styles.base, styles.dots)" data-state="pre" aria-hidden="true" />
      </template>
      <svg v-if="drawing" :class="clsx(styles.layer, styles.base)" aria-hidden="true">
        <defs>
          <mask :id="`${uid}-land`" maskUnits="userSpaceOnUse" :x="-200" :y="-200" :width="AW + 400" :height="AH + 400">
            <rect :x="-200" :y="-200" :width="AW + 400" :height="AH + 400" fill="#fff" />
            <path v-if="drawing.water" :d="drawing.water" fill="#000" transform="translate(0 -8)" />
            <g fill="#000">
              <ellipse v-for="(p, i) in drawing.parks" :key="i" :cx="p.at[0]" :cy="p.at[1]" :rx="p.rx + 4" :ry="p.ry + 4" :transform="parkRotate(p)" />
            </g>
          </mask>
          <clipPath v-for="(dist, i) in drawing.districts" :id="`${uid}-c${i}`" :key="i">
            <path :d="dist.cell" />
          </clipPath>
          <mask :id="`${uid}-veil`" maskUnits="userSpaceOnUse" :x="-400" :y="-400" :width="AW + 800" :height="AH + 800">
            <rect :x="-400" :y="-400" :width="AW + 800" :height="AH + 800" fill="#fff" />
            <g v-if="focusD" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">
              <path v-for="w in [300, 220, 160, 110]" :key="w" :d="focusD" :stroke-width="w" :stroke-opacity="0.3" />
              <path :d="focusD" :stroke-width="70" />
            </g>
          </mask>
        </defs>
        <g :transform="areaTransform">
          <rect :class="styles.areaLand" :x="-400" :y="-400" :width="AW + 800" :height="AH + 800" />
          <g :class="styles.areaPark">
            <ellipse v-for="(p, i) in drawing.parks" :key="i" :cx="p.at[0]" :cy="p.at[1]" :rx="p.rx" :ry="p.ry" :transform="parkRotate(p)" />
          </g>
          <g :mask="`url(#${uid}-land)`">
            <g v-for="(dist, i) in drawing.districts" :key="i" :clip-path="`url(#${uid}-c${i})`">
              <path :class="styles.areaBlock" :d="dist.blocks" />
            </g>
          </g>
          <path :class="styles.areaRoadCase" :d="drawing.roads" />
          <path :class="styles.areaRoad" :d="drawing.roads" />
          <path v-if="drawing.water" :class="styles.areaWater" :d="drawing.water" />
          <template v-if="drawing.shore">
            <path :class="styles.areaShore" :d="drawing.shore[0]" />
            <path :class="styles.areaDepth" :d="drawing.shore[1]" />
            <path :class="styles.areaDepth" :d="drawing.shore[2]" />
          </template>
          <template v-if="drawing.bridges">
            <path :class="styles.areaBridgeCase" :d="drawing.bridges" />
            <path :class="styles.areaBridge" :d="drawing.bridges" />
            <path :class="styles.areaBridgeTie" :d="drawing.bridges" />
          </template>
          <slot name="decor" />
          <rect v-if="focusD" :class="styles.areaVeil" :x="-400" :y="-400" :width="AW + 800" :height="AH + 800" :mask="`url(#${uid}-veil)`" />
        </g>
      </svg>
      <svg v-if="appearance === 'plan'" :class="clsx(styles.layer, styles.base, styles.plan)" :viewBox="viewBox" aria-hidden="true">
        <defs>
          <pattern :id="`${uid}-st`" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="0.9" :class="styles.planStipple" />
          </pattern>
        </defs>
        <rect :class="styles.planLand" :x="-2000" :y="-2000" :width="5000" :height="5000" />
        <rect :x="-2000" :y="-2000" :width="5000" :height="5000" :fill="`url(#${uid}-st)`" />
        <g :class="styles.planDecor"><slot name="decor" /></g>
      </svg>
      <slot :map="ctx" />
      <svg v-if="$slots.overlay && (appearance === 'plan' || appearance === 'area')" :class="clsx(styles.layer, styles.planOver, styles.plan)" :viewBox="viewBox" aria-hidden="true">
        <slot name="overlay" />
      </svg>
    </template>
  </div>
</template>
