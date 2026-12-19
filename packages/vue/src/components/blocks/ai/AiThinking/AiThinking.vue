<script setup lang="ts">
import Text from '../../../Text/Text.vue';
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue';
import { iconPause, iconStop, iconTimelineCancel, iconTimelineHourglass, iconTimelineTick, type IconDefinition, type IconSource } from '@orvain/icons';
import { enCommon, enGeneralAiThinking, type OrvainMessageKey } from '@orvain/utils';
import type { LogoName } from '@orvain/assets';
import SourceTile from '../../../../internal/SourceTile.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import AiShimmerText from '../../../AiShimmerText/AiShimmerText.vue';
import Avatar from '../../../Avatar/Avatar.vue';
import StatusIcon from '../../../StatusIcon/StatusIcon.vue';
import TimelineStatusIcon from '../../data/TimelineStatusIcon/TimelineStatusIcon.vue';
import AnimatedNumber from '../../../AnimatedNumber/AnimatedNumber.vue';
import SpinnerInline from '../../../Spinner/SpinnerInline.vue';
import Tag from '../../../Tag/Tag.vue';
import type { PersonaId } from '../../../Avatar/personas';
import Timeline from '../../data/Timeline/Timeline.vue';
import type { TimelineItem } from '../../data/Timeline/Timeline.vue';
import type { TimelineProgressState } from '../../data/TimelineConnectorLine/TimelineConnectorLine.vue';
import { useControllableState } from '../../../../internal/useControllableState';
import { useMessages } from '../../../../internal/useMessages';
import styles from '@orvain/styles/components/blocks/ai/AiThinking/AiThinking.module.css';
import Fold from '../../../Fold/Fold.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';
import Stack from '../../../Stack/Stack.vue';

/** `working` while the assistant reasons, then `done` (or `error`). */
export type AiThinkingStatus = 'working' | 'done' | 'error';
/** State of one reasoning step. `paused` and `stopped`: a run held or
 *  stopped at this step (two bars, a small square). */
export type AiThinkingStepState = 'done' | 'active' | 'pending' | 'error' | 'paused' | 'stopped';

/** `inline`: the person on a steer step (the DS Avatar at 24). */
interface AiThinkingPerson {
  name?: string;
  /** Photo URL. */
  src?: string;
  /** A built-in persona photo. */
  persona?: PersonaId;
}
/** `default`: a toggle over a compact Timeline. `timeline`: the same compact
 *  Timeline rows always shown, no toggle, box or shadow. */
export type AiThinkingAppearance = 'default' | 'timeline' | 'inline';

/** `inline`: a source a step reads, as a chip with its app tile. */
export interface AiThinkingSource {
  key: string;
  name: string;
  /** The app, as a Logo tile. */
  app?: LogoName;
  /** After the name ("1,284 events"). */
  meta?: string;
  /** A letter tile for a source without a logo (a site on the open web). */
  monogram?: string;
  /** Or a quiet icon (name or definition) in place of a tile, e.g. `search` for a query. */
  icon?: IconSource;
  /** Not reached yet inside the active step: it stays grey until it is (a site still to read). */
  pending?: boolean;
}

/** One reasoning step. */
export interface AiThinkingStep {
  key: string;
  text: string;
  /** Default `done`. */
  state?: AiThinkingStepState;
  /** Detail under the step, e.g. what was read or found. */
  detail?: string;
  /** Small chip after the step text, e.g. where it searched ("Drive"). */
  tag?: string;
  /** `inline` only: the sources it reads, as chips that light up, one after
   *  another, once the step is reached. */
  sources?: AiThinkingSource[];
  /** `inline` only: a steer step. The person's avatar sits on the rail in
   *  place of the dot, `text` is their words (quoted) and `detail` says where
   *  it landed ("You, at refund 5 · applied to the rest"). */
  person?: AiThinkingPerson;
}

/**
 * AiThinking — the assistant's reasoning steps behind a collapsible toggle.
 * It shows a shimmering live line while it works, "Thought for N seconds" when
 * done, and the steps (a compact Timeline state list) when expanded. Only one polite status speaks:
 * the live line at most every 2 seconds (skipping repeats), then "Done
 * thinking" once.
 */
export interface AiThinkingProps {
  status: AiThinkingStatus;
  /** Default `default`. `inline`: one short line for an answer header (the
   *  phase replacing the last in place, the seconds after it), then "Thought
   *  for N seconds" with a chevron over the steps. */
  appearance?: AiThinkingAppearance;
  /** The live line while working ("Checking approval thresholds…"). Default
   *  `general.aiThinking.thinking` ("Thinking…"). The `label` slot overrides it. */
  label?: string;
  /** Heading once done. Default `general.aiThinking.thoughtForOther` ("Thought for
   *  N seconds", with `seconds`) or `general.aiThinking.thought` ("Thought"). The
   *  `summary` slot overrides it. */
  summary?: string;
  /** How long it took, for the default summary. `inline`: also the seconds
   *  shown after the phase while working. */
  seconds?: number;
  /** The reasoning steps, shown when expanded. */
  steps?: AiThinkingStep[];
  /** Controlled expanded state (`v-model:open`). */
  open?: boolean;
  /** Uncontrolled initial expanded state. Default false. */
  defaultOpen?: boolean;
  /** Announced once when `status` becomes `done`. Default `general.aiThinking.doneThinking` ("Done thinking"). */
  doneText?: string;
}

const props = withDefaults(defineProps<AiThinkingProps>(), {
  appearance: 'default',
  steps: () => [],
  open: undefined,
  defaultOpen: false,
  doneText: undefined,
});

const emit = defineEmits<{
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean): void;
}>();

defineSlots<{
  /** `inline` only: after the seconds on the line, e.g. the stack of site
   *  tiles a web search fills in (decorative). */
  after?(): unknown;
  /** Overrides `label` (the live line while working; announced as "Thinking…"). */
  label?(): unknown;
  /** Overrides `summary` (the heading once done). */
  summary?(): unknown;
}>();

const [isOpen, setOpen] = useControllableState({
  value: () => props.open,
  defaultValue: props.defaultOpen,
  onChange: (value) => {
    emit('update:open', value);
    emit('openChange', value);
  },
  name: 'AiThinking open',
});
const t = useMessages(enCommon, enGeneralAiThinking);
const listId = `${useId()}-steps`;
const working = computed(() => props.status === 'working');

/* Steps draw on Timeline's compact state list: done / working / upcoming /
   error map to its progress states (a tick, an hourglass, an empty node, a
   cross), with the status text read first (the glyph alone is not announced). */
const STEP_STATE: Record<AiThinkingStepState, TimelineProgressState> = {
  done: 'success',
  active: 'in-progress',
  pending: 'default',
  error: 'error',
  paused: 'default',
  stopped: 'default',
};
/* The inline list marks each step with the same check-circle family as the rows above. */
/** The glyph of a step's node: the same set the Timeline rows draw (inline steps look like the other appearances). */
/* An upcoming step is an empty node (no dotted ring); a paused one shows the pause mark. */
const GLYPH: Record<AiThinkingStepState, IconDefinition | undefined> = {
  done: iconTimelineTick,
  active: iconTimelineHourglass,
  pending: undefined,
  error: iconTimelineCancel,
  paused: iconPause,
  stopped: iconStop,
};
const STEP_STATUS = {
  done: 'common.done',
  active: 'general.aiThinking.stepActive',
  pending: 'general.aiThinking.stepPending',
  error: 'general.aiThinking.stepError',
  paused: 'general.aiThinking.stepPaused',
  stopped: 'general.aiThinking.stepStopped',
} as const satisfies Record<AiThinkingStepState, OrvainMessageKey>;
const items = computed<TimelineItem[]>(() =>
  props.steps.map((step) => {
    const state = step.state ?? 'done';
    return {
      key: step.key,
      state: STEP_STATE[state],
      statusLabel: t(STEP_STATUS[state]),
      title: step.text,
      ...(step.tag != null ? { tag: step.tag } : {}),
    };
  }),
);

const detailOf = (key: string) => props.steps.find((step) => step.key === key)?.detail;

// appearance="timeline": the same rows, always shown. Without steps the live line (or the summary) is the one step.
const timelineItems = computed<TimelineItem[]>(() =>
  props.steps.length
    ? items.value
    : [
        {
          key: 'status',
          state: STEP_STATE[statusStepState.value],
          statusLabel: t(STEP_STATUS[statusStepState.value]),
          title: working.value ? (props.label ?? t('general.aiThinking.thinking')) : summaryText.value,
        },
      ],
);

const summaryText = computed(
  () =>
    props.summary ??
    (props.seconds != null
      ? t(props.seconds === 1 ? 'general.aiThinking.thoughtForOne' : 'general.aiThinking.thoughtForOther', { count: props.seconds })
      : t('general.aiThinking.thought')),
);
const statusStepState = computed<AiThinkingStepState>(() =>
  working.value ? 'active' : props.status === 'error' ? 'error' : 'done',
);

const statusMark = computed(() => (working.value ? 'running' : props.status === 'error' ? 'failed' : 'done'));

// ── One polite status: throttled live line, then "Done thinking" ──
/** The live line is announced at most this often. */
const ANNOUNCE_GAP_MS = 2000;
const announcement = ref('');
let lastAt = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
// The live line (throttled, no repeats), then "Done thinking" once when work
// ends. Slot content is not read here: a rich label reads "Thinking…".
const liveText = computed(() => (working.value ? (props.label ?? t('general.aiThinking.thinking')) : ''));
watch(
  liveText,
  (text) => {
    clearTimeout(timer);
    if (!text || text === announcement.value) return;
    const wait = Math.max(0, lastAt + ANNOUNCE_GAP_MS - Date.now());
    timer = setTimeout(() => {
      lastAt = Date.now();
      announcement.value = text;
    }, wait);
  },
  { immediate: true },
);
watch(
  () => props.status,
  (status, was) => {
    if (status === 'done' && was === 'working') announcement.value = props.doneText ?? t('general.aiThinking.doneThinking');
  },
);
onBeforeUnmount(() => clearTimeout(timer));

// appearance="inline": the phase is the label, else the active step's text.
const inlinePhase = computed(() =>
  working.value ? (props.label ?? props.steps.find((step) => step.state === 'active')?.text ?? t('general.aiThinking.thinking')) : summaryText.value,
);
</script>

<template>
  <div v-if="appearance === 'timeline'" :class="styles.root" :data-status="status" data-appearance="timeline">
    <Timeline :class="styles.steps" variant="dot" size="sm" tone="quiet" :items="timelineItems">
      <template #content="{ item }">
        <template v-if="detailOf(item.key) != null">{{ detailOf(item.key) }}</template>
      </template>
    </Timeline>
    <VisuallyHidden live>{{ announcement }}</VisuallyHidden>
  </div>
  <div v-else-if="appearance === 'inline'" :class="styles.root" :data-status="status" data-appearance="inline" :data-open="(isOpen && steps.length > 0) || undefined">
    <FlatButton
      :class="styles.inline"
      variant="quiet"
      intent="neutral"
      size="2xs"
      pill
      inherit
      :left-icon="false"
      :right-icon="false"
      :chevron="steps.length > 0 && (!working || isOpen)"
      :expanded="steps.length > 0 ? isOpen : undefined"
      :aria-controls="steps.length > 0 ? listId : undefined"
      @click="steps.length > 0 && setOpen(!isOpen)"
    >
      <span :class="styles.inlineBody">
        <span :key="inlinePhase" :class="styles.phase">
          <AiShimmerText v-if="working"><slot name="label">{{ inlinePhase }}</slot></AiShimmerText>
          <slot v-else name="summary">{{ inlinePhase }}</slot>
        </span>
        <Text v-if="working && seconds != null" as="span" variant="caption" tone="muted" numeric :class="styles.seconds"><AnimatedNumber :value="seconds" :format="(v: number) => `${Math.round(v)}s`" /></Text>
        <span v-if="$slots.after" :class="styles.after" aria-hidden="true"><slot name="after" /></span>
      </span>
    </FlatButton>
    <VisuallyHidden live>{{ announcement }}</VisuallyHidden>
    <Fold v-if="steps.length > 0" :id="listId" :open="isOpen" fade :class="styles.fold">
      <ol :class="styles.list">
        <template v-for="step in steps" :key="step.key">
        <li v-if="step.person" :class="styles.item" data-kind="steer">
          <span :class="styles.who" aria-hidden="true">
            <Avatar
              :size="24"
              :variant="step.person.src || step.person.persona ? 'imageWithBg' : 'text'"
              :persona="step.person.persona"
              :name="step.person.name"
              :src="step.person.src"
            />
          </span>
          <Stack :gap="6">
            <span :class="styles.quote"><VisuallyHidden>{{ `${t('general.aiThinking.steer')}: ` }}</VisuallyHidden>{{ step.text }}</span>
            <Text v-if="step.detail != null" as="span" variant="caption" tone="muted" :class="styles.quoteMeta">{{ step.detail }}</Text>
          </Stack>
        </li>
        <li v-else :class="styles.item" :data-state="step.state ?? 'done'">
          <span :class="styles.marker" aria-hidden="true">
            <TimelineStatusIcon v-if="step.state === 'active'" size="sm" state="default"><SpinnerInline type="arc" :size="12" tone="brand" aria-hidden="true" /></TimelineStatusIcon>
            <TimelineStatusIcon v-else size="sm" state="default" :icon="GLYPH[step.state ?? 'done']" />
          </span>
          <Stack :gap="6">
            <span>
              <VisuallyHidden>{{ t(STEP_STATUS[step.state ?? 'done']) }}: </VisuallyHidden>
              <AiShimmerText v-if="step.state === 'active'">{{ step.text }}</AiShimmerText>
              <template v-else>{{ step.text }}</template>
            </span>
            <span v-if="step.sources?.length" :class="styles.sources">
              <Tag v-for="(src, i) in step.sources" :key="src.key" size="sm" :style="{ '--ai-thinking-i': i }" :title="src.meta != null ? `${src.name} ${src.meta}` : src.name" :count="src.meta">
                <template v-if="src.app || src.monogram" #avatar><SourceTile :app="src.app" :monogram="src.monogram" size="xs" /></template>
                <template v-else-if="src.icon" #leading><IconBase :icon="src.icon" size="sm" aria-hidden="true" /></template>
                {{ src.name }}
              </Tag>
            </span>
            <span v-if="step.detail != null">{{ step.detail }}</span>
          </Stack>
        </li>
        </template>
      </ol>
    </Fold>
  </div>
  <div v-else :class="styles.root" :data-status="status" :data-open="isOpen || undefined">
    <FlatButton
      :class="styles.toggle"
      variant="tertiary"
      intent="neutral"
      size="xs"
      pill
      chevron
      :expanded="isOpen"
      :aria-controls="listId"
      @click="setOpen(!isOpen)"
    >
      <template #swapLeftIcon>
        <span :class="styles.statusIcon"><StatusIcon :status="statusMark" aria-hidden="true" /></span>
      </template>
      <AiShimmerText v-if="working"><slot name="label">{{ label ?? t('general.aiThinking.thinking') }}</slot></AiShimmerText>
      <slot v-else name="summary">{{ summaryText }}</slot>
    </FlatButton>
    <VisuallyHidden live>{{ announcement }}</VisuallyHidden>
    <Timeline :id="listId" :class="styles.steps" variant="dot" size="sm" tone="quiet" :items="items" :hidden="!isOpen">
      <template #content="{ item }">
        <template v-if="detailOf(item.key) != null">{{ detailOf(item.key) }}</template>
      </template>
    </Timeline>
  </div>
</template>
