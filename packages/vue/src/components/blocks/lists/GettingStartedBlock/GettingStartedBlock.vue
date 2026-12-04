<script lang="ts">
import type { GettingStartedProgress, GettingStartedStepData, GettingStartedTaskData } from '../ListParts/types';

export interface GettingStartedBlockProps {
  /** Heading ("Get started with Orvain"). */
  title: string;
  /** The steps of the `steps` look (the default). */
  steps?: GettingStartedStepData[];
  /** `steps`: a ring and an accordion, one step open at a time (default). `plain`: a flat list of `tasks` you tick, with a progress bar or count. */
  look?: 'steps' | 'plain';
  /** The tasks of the `plain` look: a title, a sentence and a meta line each; the `meta-<id>` and `trailing-<id>` slots add a custom meta and a status. */
  tasks?: GettingStartedTaskData[];
  /** Plain look: a `bar` (default), a `count` ("3/6") in the header, or `none`. */
  progress?: GettingStartedProgress;
  /** Plain look: a sentence under the title. */
  description?: string;
  /** Plain look: drop the card frame, e.g. to sit inside another card. Default false. */
  bare?: boolean;
  /** Step or task ids that are done at first. */
  defaultDone?: string[];
  /** The step that is open first. Default: the first one that is not done. */
  defaultOpen?: string | null;
  /** The line when everything is done. Default "You’re all set. Nice work." */
  doneLine?: string;
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId, useSlots, type VNode } from 'vue';
import { clsx } from 'clsx';
import { iconCheck } from '@orvain/icons';
import { checklistMinutesLeft, checklistPercent, enDataLists, nextUndoneIndex } from '@orvain/utils';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import ProgressRing from '../../../ProgressRing/ProgressRing.vue';
import { useMessages } from '../../../../internal/useMessages';
import { RollText } from '../../../RollText';
import Text from '../../../Text/Text.vue';
import parts from '@orvain/styles/components/blocks/lists/ListParts/ListParts.module.css';
import styles from '@orvain/styles/components/blocks/lists/GettingStartedBlock/GettingStartedBlock.module.css';
import { LiveRegion } from '../../../LiveRegion';
import AccordionSection from '../../../Accordion/AccordionSection.vue';
import GettingStartedPlain from './GettingStartedPlain.vue';

/**
 * Getting-started checklist, next step: a ring that fills, and only the next
 * step open. The steps are an APG accordion: any step opens, a done step
 * reopens to be undone. Marking the open step done closes it with a check
 * while the next undone one opens (and takes focus); the ring's percentage
 * rolls and at 100 turns into a check. Each step says how long it takes and
 * the header says how long is left. Up, Down, Home and End move between the
 * step headers.
 */
const props = withDefaults(defineProps<GettingStartedBlockProps>(), { steps: () => [], look: 'steps', tasks: () => [], progress: 'bar', description: undefined, bare: false, defaultDone: () => [], defaultOpen: undefined, doneLine: undefined });
defineSlots<{
  /** `plain` look: a task's meta line (overrides `meta`), named `meta-<task id>`. */
  [metaSlot: `meta-${string}`]: ((props: Record<never, never>) => unknown) | undefined;
  /** `plain` look: the end of a task's row, e.g. a status `Badge`, named `trailing-<task id>`. */
  [trailingSlot: `trailing-${string}`]: ((props: Record<never, never>) => unknown) | undefined;
}>();
const slotFns = useSlots() as Record<string, ((props: object) => VNode[]) | undefined>;
const emit = defineEmits<{
  /** A step's own button was pressed. */
  stepAction: [id: string];
  /** A step was marked done or not done. */
  doneChange: [id: string, done: boolean];
}>();

const t = useMessages(enDataLists);
const uid = useId();
const done = ref<ReadonlySet<string>>(new Set(props.defaultDone));
const open = ref<string | null>(props.defaultOpen !== undefined ? props.defaultOpen : (props.steps.find((s) => !props.defaultDone.includes(s.id))?.id ?? null));
const announcement = ref('');
const heads = new Map<string, HTMLElement | null>();
const setHead = (id: string) => (el: unknown) => void heads.set(id, el instanceof HTMLElement ? el : null);
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

const n = computed(() => done.value.size);
const total = computed(() => props.steps.length);
const percent = computed(() => checklistPercent(n.value, total.value));
const mins = computed(() => checklistMinutesLeft(props.steps, done.value));
const all = computed(() => n.value === total.value && total.value > 0);
const left = computed(() => t('data.lists.timeLeft', { time: '\u0001' }).split('\u0001'));

const finish = (id: string, i: number) => {
  const next = new Set(done.value).add(id);
  done.value = next;
  emit('doneChange', id, true);
  announcement.value = t('data.lists.stepIsDone', { title: props.steps[i]!.title });
  open.value = null;
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  timer = setTimeout(
    () => {
      const j = nextUndoneIndex(props.steps, next, i);
      const target = j >= 0 ? props.steps[j]!.id : id;
      open.value = j >= 0 ? target : null;
      heads.get(target)?.focus({ preventScroll: true });
    },
    reduced ? 0 : 340,
  );
};
const toggleDone = (id: string, i: number) => {
  if (done.value.has(id)) {
    const next = new Set(done.value);
    next.delete(id);
    done.value = next;
    emit('doneChange', id, false);
    announcement.value = t('data.lists.stepNotDone', { title: props.steps[i]!.title });
  } else finish(id, i);
};
const move = (e: KeyboardEvent, i: number) => {
  const to = e.key === 'ArrowDown' ? Math.min(i + 1, total.value - 1) : e.key === 'ArrowUp' ? Math.max(i - 1, 0) : e.key === 'Home' ? 0 : e.key === 'End' ? total.value - 1 : -1;
  if (to < 0) return;
  e.preventDefault();
  heads.get(props.steps[to]!.id)?.focus();
};
</script>

<template>
  <GettingStartedPlain v-if="look === 'plain'" :title="title" :description="description" :tasks="tasks" :default-done="defaultDone" :progress="progress" :bare="bare" @done-change="(id: string, d: boolean) => emit('doneChange', id, d)">
    <template v-for="(fn, name) in slotFns" :key="name" #[name]="slotProps">
      <component :is="() => fn?.(slotProps ?? {})" />
    </template>
  </GettingStartedPlain>
  <section v-else :class="clsx(parts.root, styles.root)">
    <div :class="clsx(parts.card, all && styles.all)">
      <div :class="styles.head">
        <span :class="styles.ring" role="img" :aria-label="t('data.lists.percentDone', { percent })">
          <ProgressRing :value="n" :max="total" :size="52" :radius="22" :stroke-width="4" />
          <span :class="styles.percent"><RollText look="digits" :class="parts.roll" :value="`${percent}%`" /></span>
          <span :class="styles.ringDone" aria-hidden="true"><IconBase :icon="iconCheck" :size="22" :stroke-width="2.4" /></span>
        </span>
        <div :class="styles.text">
          <h3 :class="styles.title">{{ props.title }}</h3>
          <Text :size="14" weight="inherit" tone="muted" leading="inherit" :class="styles.left">
            <template v-if="all">{{ props.doneLine ?? t('data.lists.allSet') }}</template>
            <template v-else>
              {{ t('data.lists.doneOf', { done: n, total }) }} · {{ left[0] }}<b><RollText look="digits" :class="parts.roll" :value="t('data.lists.minutes', { count: mins })" /></b>{{ left[1] }}
            </template>
          </Text>
        </div>
      </div>
      <ol :class="styles.steps">
        <AccordionSection
          v-for="(s, i) in props.steps"
          :key="s.id"
          as="li"
          :class="clsx(styles.step, done.has(s.id) && styles.done, open === s.id && styles.open)"
          :heading-level="4"
          :header-id="`${uid}-h${i}`"
          :panel-id="`${uid}-b${i}`"
          :open="open === s.id"
          :divider="false"
          fade
          :mark-size="16"
          :mark-stroke="1.5"
          :header-props="{
            ref: setHead(s.id),
            'aria-description': done.has(s.id) ? t('data.lists.stepDone', { title: s.title }) : t('data.lists.stepMinutes', { title: s.title, minutes: s.minutes }),
            onKeydown: (e: KeyboardEvent) => move(e, i),
          }"
          :content-class-name="styles.bodyIn"
          @toggle="open = open === s.id ? null : s.id"
        >
          <template #lead>
            <span :class="styles.num" aria-hidden="true">
              <IconBase v-if="done.has(s.id)" :icon="iconCheck" :size="13" :stroke-width="2.4" />
              <template v-else>{{ i + 1 }}</template>
            </span>
          </template>
          <template #title><span :class="styles.strike">{{ s.title }}</span></template>
          <template #trailing>{{ ' ' }}<span :class="styles.minutes">{{ t('data.lists.minutes', { count: s.minutes }) }}</span></template>
          <p>{{ s.description }}</p>
          <div :class="styles.actions">
            <FlatButton
              variant="primary"
              intent="neutral"
              size="xs"
              pill
              :left-icon="false"
              :right-icon="false"
              @click="
                announcement = t('data.lists.opened', { name: s.actionLabel });
                emit('stepAction', s.id);
              "
            >{{ s.actionLabel }}</FlatButton>
            <FlatButton variant="secondary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" @click="toggleDone(s.id, i)">
              {{ done.has(s.id) ? t('data.lists.markNotDone') : t('data.lists.markDone') }}
            </FlatButton>
          </div>
        </AccordionSection>
      </ol>
      <LiveRegion role="status" :message="announcement" />
    </div>
  </section>
</template>
