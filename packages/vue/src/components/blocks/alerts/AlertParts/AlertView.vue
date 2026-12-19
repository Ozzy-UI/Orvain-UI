<script lang="ts">
import type { AlertKind, AlertLook } from '@orvain/utils';
import type { AlertBlockProps } from './types';

/** Internal. One alert block: the status switch, the app screen and the alert in its slot. */
export interface AlertViewProps extends AlertBlockProps {
  kind: AlertKind;
  look: AlertLook;
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { clsx } from 'clsx';
import {
  ALERT_STATUSES,
  AlertMachine,
  DEFAULT_ALERT_COPY,
  DEFAULT_ALERT_LABELS,
  alertBlockLabels,
  alertHeightFrom,
  alertWatchVisible,
  enDataAlertBlocks,
  type AlertBlockCopy,
  type AlertBlockLabels,
  type AlertStatus,
} from '@orvain/utils';
import Link from '../../../Link/Link.vue';
import SegmentedControl, { type SegmentedControlDot } from '../../../SegmentedControl/SegmentedControl.vue';
import { useMessages } from '../../../../internal/useMessages';
import AlertCard from './AlertCard.vue';
import Gl from './Gl.vue';
import { useStore } from './useStore';
import shell from '@orvain/styles/components/blocks/alerts/AlertShell/AlertShell.module.css';
import styles from '@orvain/styles/components/blocks/alerts/AlertBlocks/AlertBlocks.module.css';
import Avatar from '../../../Avatar/Avatar.vue';
import Text from '../../../Text/Text.vue';

const props = withDefaults(defineProps<AlertViewProps>(), {
  status: 'success',
  long: false,
  showStatusSwitch: true,
  copy: undefined,
  labels: undefined,
  className: undefined,
});
const emit = defineEmits<{
  statusSelect: [status: AlertStatus];
  dismiss: [status: AlertStatus];
  showAgain: [status: AlertStatus];
  action: [action: string, status: AlertStatus];
  toggle: [open: boolean, status: AlertStatus];
}>();

const t = useMessages(enDataAlertBlocks);
const L = computed<AlertBlockLabels>(() => ({ ...DEFAULT_ALERT_LABELS, ...alertBlockLabels(t), ...props.labels }));
const C = computed(() => ({ ...DEFAULT_ALERT_COPY, ...props.copy }) as AlertBlockCopy);

const machine = new AlertMachine({
  kind: props.kind,
  look: props.look,
  status: props.status,
  onEvent: (e) => {
    if (e.type === 'status') emit('statusSelect', e.status);
    else if (e.type === 'dismiss') emit('dismiss', e.status);
    else if (e.type === 'show-again') emit('showAgain', e.status);
    else if (e.type === 'action') emit('action', e.action ?? '', e.status);
    else if (e.type === 'toggle') emit('toggle', !!e.open, e.status);
  },
});
const snap = useStore(machine);
const root = ref<HTMLElement | null>(null);
const slot = ref<HTMLElement | null>(null);
const card = ref<{ $el: HTMLElement } | null>(null);
const again = ref<InstanceType<typeof Link> | null>(null);
let oldH: number | null = null;
let stopWatch: (() => void) | undefined;
let stopFrame: (() => void) | undefined;
const applied = { status: props.status, long: props.long };

const al = () => card.value?.$el ?? null;

onMounted(() => {
  machine.setHooks({
    hasFocus: () => !!al()?.contains(document.activeElement),
    willSwap: (animate) => {
      oldH = animate ? (slot.value?.offsetHeight ?? 0) : null;
    },
  });
  machine.start();
  stopWatch = alertWatchVisible(machine.clock, root.value as Element);
  stopFrame = machine.onFrame(({ f, prog }) => {
    const el = al();
    if (!el) return;
    el.style.setProperty('--f', f.toFixed(4));
    el.style.setProperty('--pr', prog.toFixed(4));
  });
  machine.pushFrame();
});
onBeforeUnmount(() => {
  stopWatch?.();
  stopFrame?.();
  machine.destroy();
});

watch(
  () => props.status,
  (status) => {
    if (applied.status === status) return;
    applied.status = status;
    machine.setStatus(status);
  },
);
watch(
  () => props.long,
  (long) => {
    if (applied.long === long) return;
    applied.long = long;
    machine.setLong();
  },
);

// After a redraw: tween the slot's height, find out whether focus is inside, paint the countdown.
watch(
  () => [snap.value.gen, snap.value.inner, snap.value.closed],
  () => {
    if (oldH !== null && slot.value) alertHeightFrom(slot.value, oldH);
    oldH = null;
    const el = al();
    machine.setFocus(!!el && el.contains(document.activeElement) && document.activeElement !== el);
    machine.pushFrame();
  },
  { flush: 'post' },
);
watch(
  () => snap.value.focusReq.n,
  () => {
    const r = snap.value.focusReq;
    void nextTick(() => {
      if (r.to === 'alert') al()?.focus({ preventScroll: true });
      else if (r.to === 'again') (again.value?.$el as HTMLElement | undefined)?.focus({ preventScroll: true });
    });
  },
  { flush: 'post' },
);

const block = computed(() => props.kind);
const sc = computed(() => C.value.screens[block.value]);
const hint = computed(() => C.value.hints[block.value]);
const STATUS_DOT: Record<AlertStatus, SegmentedControlDot> = { success: 'success', info: 'brand', warning: 'warning', error: 'error' };
const startIdx = computed(() => ALERT_STATUSES.indexOf(snap.value.base));
const hostClass = computed(() => clsx(shell.host, props.className));
</script>

<template>
  <div ref="root" :class="hostClass">
    <div :class="clsx(shell.mock, styles.mock)">
      <div v-if="showStatusSwitch" :class="clsx(shell.bar, styles.bar)">
        <SegmentedControl
          size="36"
          :full-width="false"
          pill
          :aria-label="L.statusGroup"
          :items="ALERT_STATUSES.map((st) => ({ value: st, label: L[st], dot: STATUS_DOT[st] }))"
          :model-value="ALERT_STATUSES[startIdx]"
          @value-change="(v: string) => machine.select(v as AlertStatus)"
        />
        <span :class="styles.hint">{{ hint }}</span>
      </div>
      <div :class="clsx(shell.screen, styles.screen)">
        <div :class="shell.appbar">
          <span :class="shell.brandsq"><Gl n="component" :size="14" /></span>
          <div :class="clsx(shell.crumbs, styles.crumbs)">
            <span>{{ L.workspace }}</span>
            <span :class="clsx(shell.sep, styles.sep)">/</span>
            <span :class="styles.cur">{{ sc.crumb }}</span>
          </div>
          <Avatar variant="text" :size="28" tone="brand" initials="CD" :class="shell.av" aria-hidden="true" />
        </div>
        <div :class="styles.sbody">
          <div ref="slot" :class="styles.slot">
            <div v-if="snap.closed" :class="styles.gone">
              <span>{{ L.closed }}</span>
              <Link ref="again" @click="machine.showAgain()">{{ L.showAgain }}</Link>
            </div>
            <AlertCard
              v-else
              :key="snap.gen"
              ref="card"
              :machine="machine"
              :look="look"
              :kind="kind"
              :long="long"
              :copy="C"
              :labels="L"
            />
          </div>
          <div :class="styles.sc">
            <div :class="styles.row"><Text as="span" variant="caption" weight="semiBold" tone="mutedOnFill" leading="auto">{{ sc.title }}</Text></div>
            <div v-for="[n, mt] in sc.rows" :key="n" :class="styles.row">
              <span :class="styles.dt" />
              <span :class="styles.nm">{{ n }}</span>
              <span :class="styles.mt">{{ mt }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
