<script setup lang="ts">
import { computed } from 'vue';
import { clsx } from 'clsx';
import type { AlertBlockCopy, AlertBlockLabels, AlertKind, AlertLook, AlertMachine } from '@orvain/utils';
import Alert from '../../../Alert/Alert.vue';
import Gl from './Gl.vue';
import { useStore } from './useStore';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import ProgressBar from '../../../ProgressBar/ProgressBar.vue';
import ProgressRing from '../../../ProgressRing/ProgressRing.vue';
import SpinnerInline from '../../../Spinner/SpinnerInline.vue';
import KeyValueList from '../../../KeyValueList/KeyValueList.vue';
import KeyValueItem from '../../../KeyValueList/KeyValueItem.vue';
import styles from '@orvain/styles/components/blocks/alerts/AlertBlocks/AlertBlocks.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';
import Badge from '../../../Badge/Badge.vue';

/**
 * Internal. The alert of the nine alert blocks, drawn with the shared Alert (`card` look for refined and ring,
 * `wash` for wash). What stays here is the blocks' own content: the countdown line, the timer bar, ring and wipe,
 * the job progress, the facts and the timeline.
 */
const props = defineProps<{
  machine: AlertMachine;
  look: AlertLook;
  kind: AlertKind;
  long: boolean;
  copy: AlertBlockCopy;
  labels: AlertBlockLabels;
}>();

const DIR = { refined: 'r', ring: 'g', wash: 'w' } as const;

const snap = useStore(props.machine);
const dir = computed(() => DIR[props.look]);
const timed = computed(() => !!snap.value.total);
const busy = computed(() => snap.value.phase === 'busy');
const role = computed(() => (snap.value.cur === 'error' && !busy.value ? 'alert' : 'status'));
const secVariant = computed(() => (dir.value === 'w' ? 'tertiary' : 'soft'));
const simple = computed(() => props.copy.simple[snap.value.cur]);
const act = computed(() => props.copy.actions[snap.value.base]);
const exp = computed(() => props.copy.expandable[snap.value.cur]);
const phaseDone = computed(() => snap.value.phase === 'done');
const rootClass = computed(() =>
  clsx(
    styles.al,
    dir.value === 'w' && styles.w,
    snap.value.morph && styles.morph,
    snap.value.paused && styles.paused,
    snap.value.open && styles.open,
    snap.value.out && styles.out,
  ),
);
const L = computed(() => props.labels);
const eta = computed(() =>
  snap.value.eta === 1 ? L.value.secondLeft : L.value.secondsLeft.replace('{n}', String(snap.value.eta)),
);
const timerNote = computed(() => L.value.timerNote.replace('{n}', String(Math.round(snap.value.total / 1000))));
const title = computed(() => {
  if (props.kind === 'simple') return props.long ? simple.value.L : simple.value.t;
  if (props.kind === 'actions')
    return phaseDone.value ? act.value.dt : busy.value ? `${act.value.bt}…` : props.long ? act.value.Lt : act.value.t;
  return props.long ? exp.value.Lt : exp.value.t;
});
const body = computed(() =>
  props.kind === 'actions'
    ? phaseDone.value
      ? act.value.db
      : props.long
        ? act.value.Lb
        : act.value.b
    : props.long
      ? exp.value.Lb
      : exp.value.b,
);

const onPrimary = (e: MouseEvent) => props.machine.press(document.activeElement === e.currentTarget);
const onBlur = (e: FocusEvent) => {
  const to = e.relatedTarget as Node | null;
  props.machine.setFocus(!!to && (e.currentTarget as Element).contains(to) && to !== e.currentTarget);
};
/* Ring: the × carries the countdown (left for the Progress family) */
const ring = computed(() => dir.value === 'g' && timed.value);
const placement = computed(() =>
  props.kind === 'actions' ? (dir.value === 'r' ? 'footer' : dir.value === 'g' ? 'inline' : 'below') : 'below',
);
const expandable = computed(() => (props.kind === 'expandable' ? (dir.value === 'r' ? 'toggle' : 'header') : undefined));
const hasActions = computed(() => props.kind !== 'actions' || busy.value || !phaseDone.value);
</script>

<template>
  <Alert
    :look="dir === 'w' ? 'wash' : 'card'"
    :intent="snap.cur"
    :title="title"
    :actions-placement="placement"
    :busy="busy"
    :expandable="expandable"
    :open="snap.open"
    :clamp-body="kind === 'expandable'"
    :show-details-label="L.showDetails"
    :hide-details-label="L.hideDetails"
    :dismiss-aria-label="L.dismiss"
    :dismiss-class-name="ring ? styles.rx : undefined"
    :content-key="snap.inner"
    :class="rootClass"
    :role="role"
    @toggle="machine.toggle()"
    @dismiss="machine.dismiss()"
    @mouseenter="machine.setHover(true)"
    @mouseleave="machine.setHover(false)"
    @focusin="machine.setFocus($event.target !== $event.currentTarget)"
    @focusout="onBlur"
  >
    <template v-if="dir === 'w'" #before><span :class="styles.wf" aria-hidden="true" /></template>
    <template v-if="kind !== 'simple' && !(kind === 'actions' && busy)" #default>{{ body }}</template>
    <template v-if="dir === 'r'" #meta>
      <span v-if="!timed" :class="styles.meta">{{ L.staysOpen }}</span>
      <span v-else :class="styles.meta" aria-hidden="true">
        <span :class="styles.run">{{ L.closesIn }} <b :key="snap.secKey" :class="snap.secKey > 0 ? styles.tick : undefined">{{ snap.secs }}</b> {{ L.seconds }}</span>
        <span :class="styles.pzd">{{ kind === 'expandable' ? L.pausedOpen : L.paused }}</span>
      </span>
    </template>
    <template #extra>
      <div v-if="kind === 'actions' && busy" :class="styles.prog">
        <ProgressBar :class="styles.pt" size="sm" :value="snap.pct" :aria-label="act.job" />
        <div :class="styles.pl">
          <span>{{ act.job }} · <span>{{ eta }}</span></span>
          <b>{{ snap.pct }}%</b>
        </div>
      </div>
      <VisuallyHidden v-if="timed">{{ timerNote }}</VisuallyHidden>
    </template>
    <template v-if="kind === 'expandable' && dir === 'g'" #titleAddon>
      <Badge :class="styles.pintag" intent="neutral" appearance="soft" pill size="2xs" type="leftIcon" aria-hidden="true"><template #leadingIcon><Gl n="pin" :size="12" /></template>{{ L.pinned }}</Badge>
    </template>
    <template v-if="kind === 'expandable' && dir !== 'r'" #details>
      <KeyValueList v-if="dir === 'g'" :class="styles.facts" label-style="eyebrow" size="sm" :columns="3">
        <KeyValueItem v-for="[k, v] in exp.f" :key="k" :label="k">{{ v }}</KeyValueItem>
      </KeyValueList>
      <ol v-else :class="styles.tl">
        <li v-for="[tm, e, k] in exp.tl" :key="tm + e" :class="k ? styles.key : undefined">
          <time>{{ tm }}</time><i aria-hidden="true" /><span>{{ e }}</span>
        </li>
      </ol>
    </template>
    <template v-if="kind !== 'simple' && hasActions" #actions>
      <template v-if="kind === 'expandable'">
        <FlatButton variant="primary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" :class="styles.btn" @click="machine.secondary('primary')">{{ exp.p }}</FlatButton>
        <FlatButton :variant="secVariant" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" :class="styles.btn" @click="machine.secondary('secondary')">{{ exp.s }}</FlatButton>
      </template>
      <FlatButton v-else-if="busy" :variant="secVariant" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" :class="styles.btn" @click="machine.cancel()">{{ L.cancel }}</FlatButton>
      <template v-else>
        <FlatButton variant="primary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false"
          :class="clsx(styles.btn, dir !== 'w' && snap.busy && styles['is-busy'])"
          :aria-disabled="dir !== 'w' && snap.busy ? true : undefined"
          @click="onPrimary"
        >
          <span :class="styles.lbl">
            <span :class="styles.idle">{{ long ? act.Lp : act.p }}</span>
            <span :class="styles.busy">
              <SpinnerInline type="arc" :size="14" aria-hidden="true" />
              {{ L.working }}
            </span>
          </span>
        </FlatButton>
        <FlatButton :variant="secVariant" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" :class="styles.btn" @click="machine.secondary('secondary')">{{ long ? act.Ls : act.s }}</FlatButton>
      </template>
    </template>
    <template v-if="ring" #dismissAdornment>
      <ProgressRing :class="styles.ring" :value="1" :max="1" :size="32" :radius="15" />
    </template>
    <template v-if="dir === 'r' && timed" #after><span :class="styles.tbar" aria-hidden="true"><ProgressBar as="span" size="3" :value="100" value-var="--f" aria-hidden="true" /></span></template>
  </Alert>
</template>
