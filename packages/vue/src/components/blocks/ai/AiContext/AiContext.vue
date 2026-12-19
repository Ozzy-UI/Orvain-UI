<script setup lang="ts">
import Text from '../../../Text/Text.vue';
/**
 * AiContext — what the assistant holds for a chat, and how much room is left.
 * One light card: the Rising star and the count; a ruler of fine ticks
 * (SegmentedProgress `ticks`, one per 2k), set-up then files then the
 * conversation, the free room as dots; then the parts as rows led by where
 * they came from. Point at a row and its ticks light. Remove a file and its
 * ticks drop to dots, then the ruler closes up and a receipt offers Undo.
 * Near the limit one note offers to summarise; the older turns fold into one
 * Summary row.
 */
import { computed, getCurrentInstance, onBeforeUnmount, ref, watch } from 'vue';
import type { LogoName } from '@orvain/assets';
import { iconCloseSmall } from '@orvain/icons';
import { enGeneralAiContext, formatCompactCount, motionMs } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import SourceTile from '../../../../internal/SourceTile.vue';
import AiSourceStack from '../AiSourceStack/AiSourceStack.vue';
import AiMark from '../../../AiMark/AiMark.vue';
import type { AiMarkState } from '../../../AiMark/AiMark.vue';
import AiShimmerText from '../../../AiShimmerText/AiShimmerText.vue';
import AnimatedNumber from '../../../AnimatedNumber/AnimatedNumber.vue';
import Avatar from '../../../Avatar/Avatar.vue';
import type { PersonaId } from '../../../Avatar/personas';
import Badge from '../../../Badge/Badge.vue';
import Alert from '../../../Alert/Alert.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Heading from '../../../Heading/Heading.vue';
import ListRow from '../../../ListRow/ListRow.vue';
import Link from '../../../Link/Link.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import SegmentedProgress from '../../../SegmentedProgress/SegmentedProgress.vue';
import type { SegmentedProgressGroup, SegmentedProgressStatus } from '../../../SegmentedProgress/SegmentedProgress.vue';
import StepRow from '../../../StepRow/StepRow.vue';
import Switch from '../../../Switch/Switch.vue';
import ProgressRing from '../../../ProgressRing/ProgressRing.vue';
import styles from '@orvain/styles/components/blocks/ai/AiContext/AiContext.module.css';

/** `compact`: in the AiContextRing popover, with no footer. */
export type AiContextAppearance = 'default' | 'compact';
/** The rows that open: the files, and the conversation. */
export type AiContextRow = 'files' | 'conversation';

export interface AiContextPerson {
  name: string;
  initials?: string;
  src?: string;
  persona?: PersonaId;
}

/** A part of the set-up (instructions, tools, memory), led by where it came from. */
export interface AiContextPart {
  key: string;
  name: string;
  /** One quiet line ("9 tools from Stripe, Zendesk, Notion and Linear"). */
  description?: string;
  tokens: number;
  /** Led by these app tiles (the tools). */
  apps?: LogoName[];
  /** Led by this face (memory about you). Without apps or a person, the Rising star leads. */
  person?: AiContextPerson;
}

/** A file you gave it. */
export interface AiContextFile {
  key: string;
  app: LogoName;
  name: string;
  /** Where it came from ("Notion page · added 9:14"). */
  meta?: string;
  tokens: number;
}

/** A group of turns on one topic. */
export interface AiContextTurns {
  key: string;
  /** When it started ("9:12"). */
  at: string;
  title: string;
  turns: number;
  tokens: number;
  /** The group being written now: shown as Now, never summarised. */
  live?: boolean;
}

export interface AiContextSummaryLine {
  key: string;
  app?: LogoName;
  person?: AiContextPerson;
  text: string;
}

/** Older turns folded into one summary. */
export interface AiContextSummary {
  /** The span it covers ("9:12 – 12:05"). */
  at: string;
  turns: number;
  tokens: number;
  /** What it gave back. */
  freed: number;
  /** What was kept, led by where it came from. */
  lines?: AiContextSummaryLine[];
}

export interface AiContextProps {
  /** The model's window, in tokens. */
  window: number;
  /** The set-up, in order. */
  parts: AiContextPart[];
  files?: AiContextFile[];
  /** The conversation, oldest first. After a summary, only the turns since. */
  turns?: AiContextTurns[];
  /** Older turns, folded. */
  summary?: AiContextSummary;
  /** You, leading the conversation row beside the star. */
  you?: AiContextPerson;
  /** When the chat started ("9:12"). */
  since?: string;
  /** Files taken out (controlled, `v-model:removedFiles`): each shows as a receipt with Undo. */
  removedFiles?: string[];
  defaultRemovedFiles?: string[];
  /** Summarising the older turns: the star thinks, they shimmer and their ticks dim. */
  summarizing?: boolean;
  /** Replying: the star writes. */
  replying?: boolean;
  /** Summarises older turns on its own at this share. Default 0.95. */
  autoSummarizeAt?: number;
  /** `v-model:autoSummarize`. */
  autoSummarize?: boolean;
  defaultAutoSummarize?: boolean;
  /** Past this share it says Nearly full. Default 0.85. */
  nearAt?: number;
  /** For "about N turns left". Default 1400. */
  tokensPerTurn?: number;
  /** The open row (controlled, `v-model:open`). */
  open?: AiContextRow | null;
  defaultOpen?: AiContextRow | null;
  /** Summarising failed: this message shows in an error Alert, with Summarise now to try again. */
  error?: string;
  /** Default `default`. */
  appearance?: AiContextAppearance;
  /** Token counts ("142.4k"). */
  format?: (tokens: number) => string;
}

const k1 = (n: number) => {
  const s = formatCompactCount(n);
  return /k$/.test(s) && !s.includes('.') ? s.replace('k', '.0k') : s;
};

const props = withDefaults(defineProps<AiContextProps>(), {
  files: () => [],
  turns: () => [],
  removedFiles: undefined,
  defaultRemovedFiles: () => [],
  summarizing: false,
  replying: false,
  autoSummarizeAt: 0.95,
  autoSummarize: undefined,
  defaultAutoSummarize: true,
  nearAt: 0.85,
  tokensPerTurn: 1400,
  open: undefined,
  defaultOpen: null,
  appearance: 'default',
  error: undefined,
  format: undefined,
});
const emit = defineEmits<{
  (e: 'update:removedFiles', keys: string[]): void;
  (e: 'removedFilesChange', keys: string[]): void;
  (e: 'removeFile', key: string): void;
  (e: 'undoRemove', key: string): void;
  (e: 'summarize'): void;
  (e: 'undoSummary'): void;
  (e: 'update:autoSummarize', on: boolean): void;
  (e: 'autoSummarizeChange', on: boolean): void;
  (e: 'update:open', row: AiContextRow | null): void;
  (e: 'openChange', row: AiContextRow | null): void;
  (e: 'newChat'): void;
}>();

const t = useMessages(enGeneralAiContext);
const instance = getCurrentInstance();
const listens = (name: string) => !!instance?.vnode.props?.[name];
const fmt = (n: number) => (props.format ?? k1)(n);

const [removed, setRemoved] = useControllableState<string[]>({
  value: () => props.removedFiles,
  defaultValue: props.defaultRemovedFiles,
  onChange: (v) => {
    emit('update:removedFiles', v);
    emit('removedFilesChange', v);
  },
  name: 'AiContext removedFiles',
});
const [auto, setAuto] = useControllableState<boolean>({
  value: () => props.autoSummarize,
  defaultValue: props.defaultAutoSummarize,
  onChange: (v) => {
    emit('update:autoSummarize', v);
    emit('autoSummarizeChange', v);
  },
  name: 'AiContext autoSummarize',
});
const [open, setOpen] = useControllableState<AiContextRow | null>({
  value: () => props.open,
  defaultValue: props.defaultOpen,
  onChange: (v) => {
    emit('update:open', v);
    emit('openChange', v);
  },
  name: 'AiContext open',
});
const going = ref<string | null>(null);
const focus = ref<string | null>(null);
const read = ref(false);
let goTimer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(goTimer));
watch(
  () => props.summary,
  (s) => {
    if (!s) read.value = false;
  },
);

const compact = computed(() => props.appearance === 'compact');
const kept = computed(() => props.files.filter((f) => !removed.value.includes(f.key)));
const older = computed(() => props.turns.filter((c) => !c.live));
const setupK = computed(() => props.parts.reduce((a, p) => a + p.tokens, 0));
const filesK = computed(() => kept.value.reduce((a, f) => a + f.tokens, 0));
const chatK = computed(() => (props.summary?.tokens ?? 0) + props.turns.reduce((a, c) => a + c.tokens, 0));
const used = computed(() => setupK.value + filesK.value + chatK.value);
const share = computed(() => (props.window > 0 ? used.value / props.window : 0));
const toAuto = computed(() => props.autoSummarizeAt * props.window - used.value);
const left = computed(() => Math.max(0, Math.round(toAuto.value / props.tokensPerTurn)));
const near = computed(() => share.value > props.nearAt && !props.summarizing);
const turnCount = computed(() => props.turns.reduce((a, c) => a + c.turns, 0));
const star = computed<AiMarkState>(() => (props.summarizing ? 'thinking' : props.replying ? 'responding' : 'idle'));
const sub = computed(() =>
  props.summarizing
    ? t('general.aiContext.sub.summarizing', { count: older.value.reduce((a, c) => a + c.turns, 0) })
    : props.replying
      ? t('general.aiContext.sub.replying')
      : near.value && !props.summary
        ? t('general.aiContext.sub.near')
        : t('general.aiContext.sub.idle'),
);
const leftText = computed(() =>
  toAuto.value <= 0
    ? t('general.aiContext.summarizingShort')
    : t('general.aiContext.turnsLeft', { count: share.value > props.nearAt ? left.value : Math.max(1, Math.round(left.value / 5) * 5) }),
);
const summaryTitle = computed(() => (props.summary ? t('general.aiContext.summaryTitle', { count: props.summary.turns }) : ''));

/* the ruler */
const focused = computed(() => {
  const key = focus.value;
  if (!key) return null;
  const [g, id] = key.split(':') as [string, string | undefined];
  if (g === 'p') {
    const p = props.parts.find((x) => x.key === id);
    return p ? { g: 'setup', name: p.name, k: p.tokens } : null;
  }
  if (g === 'f') {
    const f = kept.value.find((x) => x.key === id);
    return f ? { g: 'files', name: f.name, k: f.tokens } : null;
  }
  if (g === 't') {
    const c = props.turns.find((x) => x.key === id);
    return c ? { g: 'conversation', name: c.title, k: c.tokens } : null;
  }
  if (g === 's' && props.summary) return { g: 'conversation', name: summaryTitle.value, k: props.summary.tokens };
  return null;
});
const isGroup = computed(() => focus.value === 'setup' || focus.value === 'files' || focus.value === 'conversation');
const cap = (g: string, name: string, k: number) =>
  focused.value?.g === g ? { label: focused.value.name, value: fmt(focused.value.k) } : focus.value === g ? { label: name, value: fmt(k) } : { label: name };
const turnStatus = (c: AiContextTurns): SegmentedProgressStatus => (props.summarizing && !c.live ? 'paused' : c.live && props.replying ? 'running' : 'done');
const groups = computed<SegmentedProgressGroup[]>(() => [
  { key: 'setup', tone: 'muted', ...cap('setup', t('general.aiContext.group.setup'), setupK.value), segments: props.parts.map((p) => ({ key: `p:${p.key}`, status: 'done' as const, weight: p.tokens, label: p.name })) },
  {
    key: 'files',
    tone: 'strong',
    ...cap('files', t('general.aiContext.group.files'), filesK.value),
    segments: kept.value.map((f) => ({ key: `f:${f.key}`, status: going.value === f.key ? ('skipped' as const) : ('done' as const), weight: f.tokens, label: f.name })),
  },
  {
    key: 'conversation',
    tone: 'sky',
    ...cap('conversation', t('general.aiContext.group.conversation'), chatK.value),
    segments: [
      ...(props.summary ? [{ key: 's:summary', status: 'done' as const, weight: props.summary.tokens, label: summaryTitle.value }] : []),
      ...props.turns.map((c) => ({ key: `t:${c.key}`, status: turnStatus(c), weight: c.tokens, label: c.title })),
    ],
  },
]);
const filesSub = computed(() => (kept.value.length === 1 ? t('general.aiContext.filesSubOne') : t('general.aiContext.filesSub', { count: kept.value.length })));
const chatSub = computed(() =>
  props.summary
    ? t('general.aiContext.afterSummary', { count: turnCount.value })
    : props.since
      ? t('general.aiContext.conversationSub', { count: turnCount.value, at: props.since })
      : t('general.aiContext.turns', { count: turnCount.value }),
);

const remove = (key: string) => {
  emit('removeFile', key);
  focus.value = null;
  going.value = key;
  clearTimeout(goTimer);
  goTimer = setTimeout(() => {
    going.value = null;
    setRemoved([...removed.value.filter((x) => x !== key), key]);
  }, motionMs(document.documentElement, 'slowest'));
};
const undoRemove = (key: string) => {
  setRemoved(removed.value.filter((x) => x !== key));
  emit('undoRemove', key);
};
const toggle = (row: AiContextRow) => setOpen(open.value === row ? null : row);
const avatarProps = (p: AiContextPerson, size: 16 | 24 = 24) => ({
  size,
  variant: p.src || p.persona ? ('imageWithBg' as const) : ('text' as const),
  name: p.name,
  alt: '',
  ...(p.src ? { src: p.src } : {}),
  ...(p.persona ? { persona: p.persona } : {}),
  ...(p.initials ? { initials: p.initials.slice(0, 2) } : {}),
});
</script>

<template>
  <div :class="styles.root" :data-appearance="appearance" :data-near="near || undefined" @pointerleave="focus = null">
    <header :class="styles.head">
      <AiMark appearance="star" shape="round" :size="compact ? 'xsm' : 'sm'" :state="star" />
      <div :class="styles.titles">
        <Text as="h3" :size="14" weight="semiBold" :leading="20" :class="styles.title">{{ t('general.aiContext.title') }}</Text>
        <Text :key="sub" :size="12" tone="muted" :leading="18" :class="styles.subtitle">
          <AiShimmerText :active="summarizing || replying">{{ sub }}</AiShimmerText>
        </Text>
      </div>
    </header>

    <div :class="styles.num">
      <span :class="styles.big">
        <Heading as="span" :size="compact ? 20 : 24" weight="semiBold" tracking="none" leading="none" :class="styles.figure">
          <AnimatedNumber :value="used" :format="fmt" />
        </Heading>
        <Text as="span" :size="12" tone="muted">{{ t('general.aiContext.of', { window: formatCompactCount(window) }) }}</Text>
      </span>
      <Text as="span" :size="12" tone="muted" :class="styles.left">
        <Text as="span" :size="12" weight="semiBold" tone="primary" numeric>
          <AnimatedNumber :value="Math.round(share * 100)" :format="(v: number) => `${Math.round(v)}%`" />
        </Text>
        <span>{{ leftText }}</span>
      </Text>
    </div>

    <SegmentedProgress
      :class="styles.ruler"
      appearance="ticks"
      :groups="groups"
      :max="window"
      :ticks="100"
      :threshold="autoSummarizeAt"
      :threshold-label="t('general.aiContext.threshold', { pct: Math.round(autoSummarizeAt * 100) })"
      :threshold-warm="near"
      :highlight="isGroup ? null : focus"
      :active-group="isGroup ? focus : null"
      :free-label="t('general.aiContext.free', { size: fmt(Math.max(0, window - used)) })"
      :label="t('general.aiContext.ruler', { used: fmt(used), window: formatCompactCount(window) })"
      @segment-hover="(key: string | null) => key && (focus = key)"
    />

    <div v-if="error != null" :class="styles.near">
      <Alert look="bar" data-stack="narrow" intent="error" :title="error" :link-button="false" :dismiss-icon="false">
        <template v-if="listens('onSummarize')" #action>
          <FlatButton :class="styles.sumNow" variant="secondary" intent="neutral" surface="raised" size="2xs" pill :left-icon="false" :right-icon="false" @click="emit('summarize')">
            {{ t('general.aiContext.summarizeNow') }}
          </FlatButton>
        </template>
      </Alert>
    </div>

    <ul :class="styles.rows">
      <StepRow
        v-if="near && !summary && error == null && listens('onSummarize')"
        quiet
        :rail-node="null"
        :title="t('general.aiContext.sub.near')"
        :meta="t('general.aiContext.nearText', { count: left })"
      >
        <template #tile>
          <span :class="styles.nearRing"><ProgressRing :value="Math.round(share * 100)" :size="24" :stroke-width="3" /></span>
        </template>
        <template #aside>
          <FlatButton :class="styles.sumNow" variant="secondary" intent="neutral" surface="raised" size="2xs" pill :left-icon="false" :right-icon="false" @click="emit('summarize')">
            {{ t('general.aiContext.summarizeNow') }}
          </FlatButton>
        </template>
      </StepRow>
      <StepRow
        v-for="p in parts"
        :key="p.key"
        quiet
        :rail-node="null"
        :title="p.name"
        :meta="p.description"
        :lit="focus === `p:${p.key}`"
        @pointerenter="focus = `p:${p.key}`"
      >
        <template #tile>
          <AiSourceStack v-if="p.apps?.length" :sources="p.apps.map((a) => ({ key: a, app: a }))" />
          <Avatar v-else-if="p.person" v-bind="avatarProps(p.person)" />
          <AiMark v-else appearance="star" shape="round" size="xs" state="idle" />
        </template>
        <template #aside>
          <Text as="span" :size="14" weight="medium" numeric><AnimatedNumber :value="p.tokens" :format="fmt" /></Text>
        </template>
      </StepRow>

      <StepRow
        v-if="files.length > 0"
        quiet
        :rail-node="null"
        :title="t('general.aiContext.files')"
        :meta="filesSub"
        :open="open === 'files'"
        :lit="focus === 'files' || focused?.g === 'files'"
        @toggle="toggle('files')"
        @pointerenter="focus = 'files'"
      >
        <template #tile>
          <AiSourceStack :sources="kept.map((f) => ({ key: f.key, app: f.app }))" />
        </template>
        <template #aside>
          <Text as="span" :size="14" weight="medium" numeric><AnimatedNumber :value="filesK" :format="fmt" /></Text>
        </template>
        <ul :class="styles.subs">
          <template v-for="f in files" :key="f.key">
            <li v-if="removed.includes(f.key)" :class="styles.sub" data-receipt="">
              <ListRow as="div" size="sm" :description="t('general.aiContext.removed')">
                <template #leading><SourceTile :app="f.app" size="sm" muted /></template>
                <template #title><s>{{ f.name }}</s></template>
                <template #trailing>
                  <span :class="styles.end">
                    <Badge size="2xs" intent="success" appearance="soft" pill>{{ t('general.aiContext.freed', { size: fmt(f.tokens) }) }}</Badge>
                    <FlatButton variant="tertiary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" @click="undoRemove(f.key)">{{ t('general.aiContext.undo') }}</FlatButton>
                  </span>
                </template>
              </ListRow>
            </li>
            <li
              v-else
              :class="styles.sub"
              :data-going="going === f.key || undefined"
              :data-lit="focus === `f:${f.key}` || undefined"
              @pointerenter.stop="focus = `f:${f.key}`"
            >
              <ListRow as="div" size="sm" truncate :title="f.name" :description="f.meta" :meta="fmt(f.tokens)">
                <template #leading><SourceTile :app="f.app" size="sm" /></template>
                <template #trailing>
                  <IconButton :icon="iconCloseSmall" :size="24" shape="round" :class="styles.x" :aria-label="t('general.aiContext.removeFile', { name: f.name })" @click="remove(f.key)" />
                </template>
              </ListRow>
            </li>
          </template>
        </ul>
      </StepRow>

      <StepRow
        v-if="turns.length > 0 || summary"
        quiet
        :rail-node="null"
        :title="t('general.aiContext.conversation')"
        :meta="chatSub"
        :open="open === 'conversation'"
        :lit="focus === 'conversation' || focused?.g === 'conversation'"
        @toggle="toggle('conversation')"
        @pointerenter="focus = 'conversation'"
      >
        <template #tile>
          <span :class="styles.pair" aria-hidden="true">
            <Avatar v-if="you" v-bind="avatarProps(you)" />
            <AiMark appearance="star" shape="round" size="xs" :state="replying ? 'responding' : 'idle'" />
          </span>
        </template>
        <template #aside>
          <FlatButton
            v-if="!compact && !summary && !summarizing && listens('onSummarize')"
            :class="styles.sumBtn"
            variant="secondary"
            intent="neutral"
            surface="raised"
            size="2xs"
            pill
            :left-icon="false"
            :right-icon="false"
            @click="emit('summarize')"
          >
            {{ t('general.aiContext.summarize') }}
          </FlatButton>
          <Text as="span" :size="14" weight="medium" numeric><AnimatedNumber :value="chatK" :format="fmt" /></Text>
        </template>
        <ul :class="styles.subs">
          <li v-if="summary" :class="styles.sub" :data-lit="focus === 's:summary' || undefined" @pointerenter.stop="focus = 's:summary'">
            <ListRow as="div" size="sm" truncate :title="summaryTitle" :description="summary.at">
              <template #leading><Text as="span" :size="12" tone="muted" numeric :class="styles.at">{{ summary.at.split(' ')[0] }}</Text></template>
              <template #trailing>
                <span :class="styles.end">
                  <Badge size="2xs" intent="success" appearance="soft" pill>{{ t('general.aiContext.freed', { size: fmt(summary.freed) }) }}</Badge>
                  <FlatButton v-if="summary.lines?.length" variant="tertiary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" :aria-expanded="read" @click="read = !read">
                    {{ read ? t('general.aiContext.hide') : t('general.aiContext.read') }}
                  </FlatButton>
                  <FlatButton v-if="listens('onUndoSummary')" variant="tertiary" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" @click="emit('undoSummary')">
                    {{ t('general.aiContext.undo') }}
                  </FlatButton>
                </span>
              </template>
            </ListRow>
            <ul v-if="read && summary.lines?.length" :class="styles.kept">
              <li v-for="l in summary.lines" :key="l.key">
                <ListRow as="div" size="sm" :title="l.text">
                  <template #leading>
                    <SourceTile v-if="l.app" :app="l.app" size="xs" />
                    <Avatar v-else-if="l.person" v-bind="avatarProps(l.person, 16)" />
                    <AiMark v-else appearance="star" shape="round" size="2xs" state="idle" />
                  </template>
                </ListRow>
              </li>
            </ul>
          </li>
          <li
            v-for="c in turns"
            :key="c.key"
            :class="styles.sub"
            :data-lit="focus === `t:${c.key}` || undefined"
            @pointerenter.stop="focus = `t:${c.key}`"
          >
            <ListRow as="div" size="sm" truncate :description="`${t('general.aiContext.turns', { count: c.turns })}${c.live && replying ? ` · ${t('general.aiContext.writing')}` : ''}`" :meta="fmt(c.tokens)">
              <template #leading>
                <span v-if="c.live" :class="styles.at"><Badge size="2xs" intent="neutral" appearance="soft" pill>{{ t('general.aiContext.now') }}</Badge></span>
                <Text v-else as="span" :size="12" tone="muted" numeric :class="styles.at">{{ c.at }}</Text>
              </template>
              <template #title><AiShimmerText v-if="summarizing && !c.live">{{ c.title }}</AiShimmerText><template v-else>{{ c.title }}</template></template>
            </ListRow>
          </li>
        </ul>
      </StepRow>
    </ul>

    <footer v-if="!compact" :class="styles.foot">
      <Switch label-layout="beside" size="sm" :label="t('general.aiContext.autoSummarize', { pct: Math.round(autoSummarizeAt * 100) })" :checked="auto" @update:checked="(v: boolean) => setAuto(v)" />
      <Link v-if="listens('onNewChat')" :class="styles.newChat" tone="ink" :size="12" @click="emit('newChat')">{{ t('general.aiContext.newChat') }}</Link>
    </footer>
  </div>
</template>
