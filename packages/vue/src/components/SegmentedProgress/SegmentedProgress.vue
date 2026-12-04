<script setup lang="ts">
import { computed, getCurrentInstance, ref, watch } from 'vue';
import { clsx } from 'clsx';
import { allotTicks, enGeneralAgent, pagerKeyTarget } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { statusWordKey } from '../StatusIcon/statusWords';
import styles from '@orvain/styles/components/SegmentedProgress/SegmentedProgress.module.css';

/** A segment's state. */
export type SegmentedProgressStatus = 'pending' | 'running' | 'waiting' | 'done' | 'failed' | 'paused' | 'skipped';
/** `plain`: equal segments. `sized`: each segment as wide as its `weight` (with `groups`, each group as wide as its weights).
 *  `ticks`: a ruler of fine ticks, one per `max / ticks` of weight, filled in each group's tone, the rest as dots.
 *  `pills`: short pills as wide as they need, the `done` ones in ink, the `running` one longer and filling (the step pips of a tour).
 *  `dots`: round dots, the `running` one stretched into an ink pill, the rest in the track (the step dots of a carousel or a card).
 *  `pages`: one short bar per page of a pager, each a button in a taller hit area: the `running` one is the current page (taller, in ink,
 *  `aria-current="page"`), the `done` ones are the pages behind you. The bar is one Tab stop; the arrows, Home and End move between the bars.
 *  `labelled`: each segment as wide as its `weight`, with its `caption` under its bar (a board's columns: status icon, name,
 *  count / limit). Listening to `segmentClick` makes each segment and its caption one button, `aria-pressed` on `highlight`. */
export type SegmentedProgressAppearance = 'plain' | 'sized' | 'ticks' | 'pills' | 'dots' | 'labelled' | 'pages';
/** `ticks`: a group's tone. `muted` grey, `strong` ink, `sky` blue. */
export type SegmentedProgressGroupTone = 'muted' | 'strong' | 'sky';
/** `default` on a card, `ink` on the ink header. */
export type SegmentedProgressTone = 'default' | 'ink';
/** The colour of the lit segments by meaning: `ink` (default), `brand` blue, or a status colour. */
export type SegmentedProgressIntent = 'ink' | 'brand' | 'success' | 'warning' | 'error' | 'neutral';
/** Segment thickness: `xs` 4px (default), `sm` 6px, `md` 10px. */
export type SegmentedProgressSize = 'xs' | 'sm' | 'md';
/** A pin's colour: a finding's severity, or `fixed`. */
export type SegmentedProgressMarkTone = 'critical' | 'warning' | 'note' | 'fixed';

export interface SegmentedProgressMark {
  key: string;
  /** Where on its segment, 0 to 1. */
  at: number;
  tone?: SegmentedProgressMarkTone;
}

export interface SegmentedProgressSegment {
  key: string;
  status: SegmentedProgressStatus;
  /** `sized`: how wide, relative to the others (seconds taken, money spent). Default 1. */
  weight?: number;
  /** Names the segment for assistive tech and in its tooltip ("Compare commits"). */
  label?: string;
  /** Pins where something happened on this segment. */
  marks?: SegmentedProgressMark[];
  /** How far this segment's own work has run, 0 to 1: the segment keeps the track behind it and fills from its start (a file being imported). Not for `ticks`, `pills` or `dots`. */
  fill?: number;
  /** `labelled`: shown under the segment's bar (it also names the segment's button). The `caption` slot overrides it. */
  caption?: string;
  /** The segment's own colour, any CSS background (a token, or a stripe for a column over its limit). On the plain and sized bars it
   *  paints the segment once it is lit (any state but `pending`) and its `fill`; on `labelled` it always paints the bar. */
  color?: string;
  /** The segment's own colour by meaning (`color` wins). */
  intent?: SegmentedProgressIntent;
  /** Draws the segment as a tinted box with an outline in its colour, its `fill` paler (a part of an upload that was missed). Plain and sized bars. */
  outlined?: boolean;
  /** Drives this segment's fill from a CSS custom property: the name of a property (`--p`) holding its share, 0 to 1, set on the bar or
   *  any parent. The fill follows it at once, so a block can move it every frame with no re-render; `fill` is the share until it is set. */
  fillVar?: string;
  /** `labelled`: more about the segment for assistive tech (`aria-description`, "8 tasks, limit 6"). */
  description?: string;
  /** `labelled`: `data-*` attributes for the segment (keys without the `data-` prefix), so a block can find it. */
  dataset?: Record<string, string>;
}

export interface SegmentedProgressGroup {
  key: string;
  /** Shown under the group (a lead agent's name). */
  label?: string;
  /** A figure after the label (its cost). */
  value?: string;
  segments: SegmentedProgressSegment[];
  /** `ticks`: the group's tone. Default `strong`. */
  tone?: SegmentedProgressGroupTone;
}

/**
 * SegmentedProgress — a bar with one segment per step, task or agent, each in
 * its state. `sized` makes every segment as wide as its weight; `marks` pin
 * where something happened; `groups` label sets of segments. Used in the ink
 * header of the agent blocks. Listening to `segmentClick` makes the segments
 * buttons; listening to `groupClick` makes the group labels buttons.
 */
export interface SegmentedProgressProps {
  /** The segments, left to right. Or pass `groups`. */
  segments?: SegmentedProgressSegment[];
  /** Segments in labelled groups (one per lead agent). */
  groups?: SegmentedProgressGroup[];
  /** Default `plain`. */
  appearance?: SegmentedProgressAppearance;
  /** Default `default`. */
  tone?: SegmentedProgressTone;
  /** The colour of the lit segments by meaning (default `ink`). Not for `ticks`. */
  intent?: SegmentedProgressIntent;
  /** Segment thickness (default `xs`, 4px). For the plain, sized and labelled bars. */
  size?: SegmentedProgressSize;
  /** A segment to pick out; the others dim. */
  highlight?: string | null;
  /** The group whose label is lit. */
  activeGroup?: string | null;
  /** Accessible name of the whole bar. */
  label?: string;
  /** `ticks`: the whole ruler in weight units (a 200k window). Default: the weights' sum. */
  max?: number;
  /** `ticks`: how many ticks. Default 100. */
  ticks?: number;
  /** `ticks`: a mark at this share of the ruler, 0 to 1 (where it summarises on its own). */
  threshold?: number;
  /** `ticks`: the mark's tooltip. */
  thresholdLabel?: string;
  /** `ticks`: the mark turns warm (nearly there). */
  thresholdWarm?: boolean;
  /** `ticks`: under the free ticks, at the end ("57.6k free"). */
  freeLabel?: string;
}

const props = withDefaults(defineProps<SegmentedProgressProps>(), {
  appearance: 'plain',
  tone: 'default',
  intent: 'ink',
  size: 'xs',
  ticks: 100,
});
const emit = defineEmits<{
  segmentClick: [key: string, segment: SegmentedProgressSegment];
  /** Pointer enters (key) or leaves (null) a segment. */
  segmentHover: [key: string | null];
  groupClick: [key: string];
}>();
defineSlots<{
  /** `labelled`: a segment's caption under its bar (overrides `segment.caption`). */
  caption?(props: { segment: SegmentedProgressSegment }): unknown;
}>();
const instance = getCurrentInstance();
const interactive = computed(() => !!instance?.vnode.props?.onSegmentClick);
const groupsInteractive = computed(() => !!instance?.vnode.props?.onGroupClick);
const hoverable = computed(() => !!instance?.vnode.props?.onSegmentHover);

/** A segment's paint for an intent (the same tokens as ProgressBar's intents). */
const INTENT_PAINT: Record<SegmentedProgressIntent, string> = {
  ink: 'var(--orvain-color-content-primary)',
  brand: 'var(--orvain-color-brand-surface-base)',
  success: 'var(--orvain-color-success-surface-meter)',
  warning: 'var(--orvain-color-warning-surface-meter)',
  error: 'var(--orvain-color-error-surface-meter)',
  neutral: 'var(--orvain-color-content-secondary)',
};
const INTENT_CLASS: Record<SegmentedProgressIntent, string | undefined> = {
  ink: undefined,
  brand: styles.intentBrand,
  success: styles.intentSuccess,
  warning: styles.intentWarning,
  error: styles.intentError,
  neutral: styles.intentNeutral,
};
const SIZE_CLASS: Record<SegmentedProgressSize, string | undefined> = { xs: undefined, sm: styles.sizeSm, md: styles.sizeMd };
const ownPaint = (s: SegmentedProgressSegment): string | undefined => s.color ?? (s.intent ? INTENT_PAINT[s.intent] : undefined);

const t = useMessages(enGeneralAgent);
const sets = computed<SegmentedProgressGroup[]>(() => props.groups ?? [{ key: '_', segments: props.segments ?? [] }]);
const summary = computed(() => {
  const all = sets.value.flatMap((g) => g.segments);
  const done = all.filter((s) => s.status === 'done' || s.status === 'skipped').length;
  return t('general.agent.progress', { done, total: all.length });
});
/* pages: one Tab stop that roves; it rests on the current page until the arrows move it */
const pages = computed(() => props.appearance === 'pages');
const all = computed(() => sets.value.flatMap((g) => g.segments));
const runningKey = computed(() => all.value.find((s) => s.status === 'running')?.key);
const rove = ref<string | null>(null);
watch(runningKey, () => (rove.value = null));
const roveKey = computed(() => (rove.value !== null && all.value.some((s) => s.key === rove.value) ? rove.value : (runningKey.value ?? all.value[0]?.key)));
function onPagesKey(e: KeyboardEvent) {
  if (!pages.value || e.defaultPrevented) return;
  const at = all.value.findIndex((s) => s.key === roveKey.value);
  const to = pagerKeyTarget(e.key, at + 1, all.value.length);
  const next = to === undefined ? undefined : all.value[to - 1];
  if (!next) return;
  e.preventDefault();
  rove.value = next.key;
  Array.from((e.currentTarget as HTMLElement).querySelectorAll<HTMLElement>('button[data-key]'))
    .find((b) => b.dataset.key === next.key)
    ?.focus();
}
const rootAttrs = computed(() =>
  interactive.value || pages.value
    ? { role: 'group', 'aria-label': props.label ?? summary.value }
    : groupsInteractive.value
      ? { role: 'group', 'aria-label': props.label ? `${props.label}, ${summary.value}` : summary.value }
    : { role: 'img', 'aria-label': props.label ? `${props.label}, ${summary.value}` : summary.value },
);
const segName = (s: SegmentedProgressSegment) => {
  const word = t(statusWordKey(s.status));
  return s.label ? `${s.label}: ${word}` : word;
};
const segStyle = (s: SegmentedProgressSegment) => {
  const own = ownPaint(s);
  return props.appearance === 'sized' || own
    ? { ...(props.appearance === 'sized' ? { flexGrow: Math.max(0, s.weight ?? 1) } : null), ...(own ? { '--sp-color': own } : null) }
    : undefined;
};
const filling = (s: SegmentedProgressSegment) => s.fill != null || !!s.fillVar;
const fillStyle = (s: SegmentedProgressSegment, index: number) => {
  const share = Math.max(0, Math.min(1, s.fill ?? 0));
  return { transform: s.fillVar ? `scaleX(var(${s.fillVar}, ${share}))` : `scaleX(${share})`, '--sp-i': index };
};
const markStyle = (at: number) => ({ insetInlineStart: `${Math.max(0, Math.min(1, at)) * 100}%` });
/* ticks: one cell per filled tick, by largest remainder */
const cells = computed(() => {
  if (props.appearance !== 'ticks') return [];
  const flat = sets.value.flatMap((g) => g.segments.map((s) => ({ s, g })));
  const weights = flat.map((x) => x.s.weight ?? 1);
  const counts = allotTicks(weights, props.max ?? weights.reduce((a, w) => a + w, 0), props.ticks);
  return flat.flatMap((x, i) => Array.from({ length: counts[i] ?? 0 }, () => x));
});
const tickList = computed(() =>
  Array.from({ length: props.ticks }, (_, i) => {
    const c = cells.value[i];
    const prev = cells.value[i - 1];
    return {
      c,
      gs: (i > 0 && (c ? !!prev && prev.g !== c.g : i === cells.value.length)) || undefined,
      cs: (c && prev && prev.g === c.g && prev.s !== c.s) || undefined,
      on: (c && (c.s.key === props.highlight || c.g.key === props.activeGroup)) || undefined,
    };
  }),
);
const caps = computed(() => {
  const starts = new Map<string, number>();
  cells.value.forEach((c, i) => {
    if (!starts.has(c.g.key)) starts.set(c.g.key, i);
  });
  const keys = sets.value.filter((g) => g.label != null && starts.has(g.key)).map((g) => g.key);
  /* each caption's room: from its group's start to the next caption's (the
     last runs to the end), so on a narrow ruler it can stop short of the next */
  const room = (key: string) => {
    const i = keys.indexOf(key);
    const next = i >= 0 && i < keys.length - 1 ? (starts.get(keys[i + 1]!) ?? props.ticks) : props.ticks;
    return ((next - (starts.get(key) ?? 0)) / Math.max(1, props.ticks)) * 100;
  };
  return sets.value
    .filter((g) => g.label != null && starts.has(g.key))
    .map((g) => ({
      g,
      at: `${((starts.get(g.key) ?? 0) / props.ticks) * 100}%`,
      room: `${room(g.key)}%`,
      tight: room(g.key) < 14 || undefined,
      on: props.activeGroup === g.key || (props.highlight != null && g.segments.some((s) => s.key === props.highlight)) || undefined,
    }));
});
const tickPct = computed(() => `${Math.round((cells.value.length / Math.max(1, props.ticks)) * 100)}%`);
const allSegments = computed(() => sets.value.flatMap((g) => g.segments));
const dataAttributes = (dataset: Record<string, string> | undefined): Record<string, string> | undefined =>
  dataset ? Object.fromEntries(Object.entries(dataset).map(([key, v]) => [`data-${key}`, v])) : undefined;
const colStyle = (s: SegmentedProgressSegment) => ({ flexGrow: Math.max(0, s.weight ?? 1), '--sp-color': ownPaint(s) });
const enter = (key: string) => hoverable.value && emit('segmentHover', key);
const leave = () => hoverable.value && emit('segmentHover', null);
</script>

<template>
  <div
    v-if="appearance === 'labelled'"
    :class="clsx(styles.root, styles.labelled, tone === 'ink' && styles.ink, INTENT_CLASS[intent], SIZE_CLASS[size])"
    data-appearance="labelled"
    :data-tone="tone"
    role="group"
    :aria-label="label ?? summary"
  >
    <component
      :is="interactive ? 'button' : 'span'"
      v-for="s in allSegments"
      :key="s.key"
      :type="interactive ? 'button' : undefined"
      :class="styles.col"
      :data-status="s.status"
      :data-on="highlight === s.key ? '' : undefined"
      :style="colStyle(s)"
      v-bind="dataAttributes(s.dataset)"
      :title="interactive ? undefined : s.label"
      :aria-label="interactive && s.caption == null && !$slots.caption ? (s.label ?? t(statusWordKey(s.status))) : undefined"
      :aria-description="interactive ? s.description : undefined"
      :aria-pressed="interactive ? highlight === s.key : undefined"
      @pointerenter="enter(s.key)"
      @pointerleave="leave"
      @click="interactive && emit('segmentClick', s.key, s)"
    >
      <span :class="styles.colBar" aria-hidden="true" />
      <span v-if="$slots.caption || s.caption != null" :class="styles.colCap">
        <slot name="caption" :segment="s">{{ s.caption }}</slot>
      </span>
    </component>
  </div>
  <div
    v-else-if="appearance === 'ticks'"
    :class="clsx(styles.root, styles.ticks)"
    data-appearance="ticks"
    :data-tone="tone"
    role="img"
    :aria-label="label ?? tickPct"
  >
    <div :class="styles.ruler" :data-focus="highlight != null || activeGroup != null || undefined">
      <i
        v-for="(k, i) in tickList"
        :key="i"
        :class="styles.tick"
        :data-filled="k.c ? '' : undefined"
        :data-status="k.c?.s.status"
        :data-group-tone="k.c ? (k.c.g.tone ?? 'strong') : undefined"
        :data-gs="k.gs"
        :data-cs="k.cs"
        :data-on="k.on"
        :title="k.c?.s.label"
        @pointerenter="k.c && enter(k.c.s.key)"
        @pointerleave="k.c && leave()"
      />
      <span
        v-if="threshold != null"
        :class="styles.threshold"
        :data-warm="thresholdWarm || undefined"
        :style="{ insetInlineStart: `${Math.max(0, Math.min(1, threshold)) * 100}%` }"
        :title="thresholdLabel"
      />
    </div>
    <div v-if="caps.length || freeLabel != null" :class="styles.caps" aria-hidden="true">
      <span v-for="cp in caps" :key="cp.g.key" :class="styles.cap" :data-on="cp.on" :data-tight="cp.tight" :style="{ insetInlineStart: cp.at, '--sp-cap-room': cp.room }">
        {{ cp.g.label }}<span v-if="cp.g.value != null" :class="styles.labelValue">{{ cp.g.value }}</span>
      </span>
      <span v-if="freeLabel != null" :class="clsx(styles.cap, styles.capFree)">{{ freeLabel }}</span>
    </div>
  </div>
  <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- pages: the arrows, Home and End of the page buttons bubble to the group -->
  <div
    v-else
    :class="clsx(styles.root, appearance === 'sized' && styles.sized, appearance === 'pills' && styles.pills, appearance === 'dots' && styles.dots, pages && styles.pages, tone === 'ink' && styles.ink, INTENT_CLASS[intent], SIZE_CLASS[size])"
    :data-appearance="appearance"
    :data-tone="tone"
    v-bind="rootAttrs"
    @keydown="onPagesKey"
  >
    <div
      v-for="g in sets"
      :key="g.key"
      :class="styles.group"
      :data-active="activeGroup === g.key ? '' : undefined"
      :style="appearance === 'sized' && groups ? { flexGrow: g.segments.reduce((n, s) => n + Math.max(0, s.weight ?? 1), 0) } : undefined"
    >
      <div :class="styles.row" :data-highlight="highlight != null && g.segments.some((s) => s.key === highlight) ? '' : undefined">
        <component
          :is="interactive || pages ? 'button' : 'span'"
          v-for="(s, index) in g.segments"
          :key="s.key"
          :type="interactive || pages ? 'button' : undefined"
          :class="styles.seg"
          :data-status="s.status"
          :data-fill="!pages && filling(s) ? '' : undefined"
          :data-own="!pages && ownPaint(s) ? '' : undefined"
          :data-outlined="!pages && s.outlined ? '' : undefined"
          :data-on="!pages && highlight === s.key ? '' : undefined"
          :data-key="pages ? s.key : undefined"
          :style="segStyle(s)"
          :title="pages ? undefined : s.label"
          :aria-label="pages ? (s.label ?? t(statusWordKey(s.status))) : interactive ? segName(s) : undefined"
          :aria-pressed="interactive && !pages ? highlight === s.key : undefined"
          :aria-current="pages && s.status === 'running' ? 'page' : undefined"
          :tabindex="pages ? (s.key === roveKey ? 0 : -1) : undefined"
          @focus="pages && (rove = s.key)"
          @pointerenter="enter(s.key)"
          @pointerleave="leave"
          @click="(interactive || pages) && emit('segmentClick', s.key, s)"
        >
          <template v-if="!pages">
            <i v-if="filling(s)" :class="styles.fill" :data-driven="s.fillVar ? '' : undefined" :style="fillStyle(s, index)" />
            <i v-for="m in s.marks ?? []" :key="m.key" :class="styles.mark" :data-tone="m.tone ?? 'note'" :style="markStyle(m.at)" />
          </template>
        </component>
      </div>
      <template v-if="g.label != null">
        <button
          v-if="groupsInteractive"
          type="button"
          :class="styles.label"
          :aria-pressed="activeGroup === g.key"
          @click="emit('groupClick', g.key)"
        >
          {{ g.label }}<span v-if="g.value != null" :class="styles.labelValue">{{ g.value }}</span>
        </button>
        <span v-else :class="styles.label">
          {{ g.label }}<span v-if="g.value != null" :class="styles.labelValue">{{ g.value }}</span>
        </span>
      </template>
    </div>
  </div>
</template>
