<script setup lang="ts">
import { computed, reactive, useId } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import Badge from '../../../Badge/Badge.vue';
import DisclosureRow from '../../../DisclosureRow/DisclosureRow.vue';
import Fold from '../../../Fold/Fold.vue';
import FileTypeIcon, { type FileTypeIconType } from '../../../FileTypeIcon/FileTypeIcon.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { iconTimelineArrowUpRight, iconTimelineCalendar, iconTimelineCancel, iconAlertTriangle, iconClock, iconMinus, iconTimelineProgressDashed, iconTimelineTick, type IconDefinition } from '@orvain/icons';
import type { TimelineQuotePart } from '../GroupedTimelineBlock/GroupedTimelineBlock.vue';
import TimelineIconWithLine from '../TimelineIconWithLine/TimelineIconWithLine.vue';
import TimelineMessageLabel, { type TimelineMessageLabelProps } from '../TimelineMessageLabel/TimelineMessageLabel.vue';
import TimelineConnectorLine, { type TimelineProgressState } from '../TimelineConnectorLine/TimelineConnectorLine.vue';
import TimelineStatusIcon, { type TimelineStatusIconState } from '../TimelineStatusIcon/TimelineStatusIcon.vue';
import AttachmentList from '../TimelineParts/AttachmentList.vue';
import AttachmentRow from '../TimelineParts/AttachmentRow.vue';
import LinkChip from '../TimelineParts/LinkChip.vue';
import LoadMoreRow from '../TimelineParts/LoadMoreRow.vue';
import MentionChip from '../TimelineParts/MentionChip.vue';
import QuoteBlock from '../TimelineParts/QuoteBlock.vue';
import TaskRow from '../TimelineParts/TaskRow.vue';
import TimeStamp from '../TimelineParts/TimeStamp.vue';
import TimelineRow from '../TimelineParts/TimelineRow.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import { enCommon, enDataTimeline } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { slotHasContent } from '../../../../internal/slotContent';
import styles from '@orvain/styles/components/blocks/data/Timeline/Timeline.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';
import TimelineState from '../TimelineParts/TimelineState.vue';

export type TimelineDot = 'default' | 'brand' | 'success' | 'warning' | 'error';

/** Layout of the timeline.
 *  - `dot` (default): the generic dot list (`items`).
 *  - `v1`: Figma "Timeline [v1]" (7235:11700), time badges + content blocks (`sections`).
 *  - `v2`: Figma "Content Items for Timeline v2 [1.0]" (7249:1233) rows (`entries`).
 *  - `v3`: Figma "Content Items for Timeline v3 [1.0]" (7252:4360) rows (`entries`). */
export type TimelineVariant = 'dot' | 'v1' | 'v2' | 'v3';

/** Figma "Overall Content Type [1.0]" types used by Timeline [v1].
 *  - `content`: title + secondary description (Type=Content).
 *  - `list`: rows separated by hairlines (Type=List).
 *  - `text`: long primary-colour text, no title (Type4).
 *  - `collapsed`: a "3 Tasks / Click to see details" disclosure that reveals
 *    the tasks as a list (Type=Collapsed List). */
export type TimelineBlockType = 'content' | 'list' | 'text' | 'collapsed';

/** `dot` variant density: `md` (default) or `sm` (compact, for cards). */
export type TimelineSize = 'sm' | 'md';

/** `dot`: colouring — `default` (coloured dots, nodes and progress lines) or
 *  `quiet` (neutral glyphs, no node or line fills, a hairline connector; for
 *  a reasoning log). */
export type TimelineTone = 'default' | 'quiet';

/** v1 density: `compact` (default) or `comfortable` (roomier rows). */
export type TimelineDensity = 'compact' | 'comfortable';

/** v3 node: the 32px `circle` or a 24px rounded `square`. */
export type TimelineNodeShape = 'circle' | 'square';

export interface TimelineItem {
  key: string;
  dot?: TimelineDot;
  /** Screen-reader status text for the dot (colour alone is not announced).
   *  Defaults to `data.timeline.success` / `warning` / `error` ("Success" / "Warning" / "Error") for those dots; none otherwise.
   *  With `state` it defaults from the state (`data.timeline.completed`, `current`…). */
  statusLabel?: string;
  title: string;
  description?: string;
  time?: string;
  /** Step state: the node and the line below it are drawn by
   *  `TimelineIconWithLine` (as in v2) instead of the dot — for steps, stops
   *  and reasoning. Give every item a state so the nodes line up. */
  state?: TimelineProgressState;
  /** With `state`: the glyph inside the node. Defaults per state (a tick for
   *  `success`, an hourglass for `in-progress`, a cross for `error` / `disabled`). */
  stateIcon?: IconSource;
  /** A small tag after the title, e.g. the time or "In 2 weeks" (drawn as a `Badge`). */
  tag?: string;
}

/** One "Content Items [1.0]" row inside a v1 section. */
export interface TimelineTask {
  /** Unique across the whole timeline (used by `taskCheckedChange`). */
  key: string;
  title?: string;
  /** Secondary body text (`content`/`list`) or the long text (`text`).
   *  A string array renders one paragraph per entry. */
  description?: string | string[];
  /** Soft pill tag, e.g. "2 days". */
  tag?: string;
  /** Progress badge, e.g. 1 / 4 (Figma 2nd Tag). */
  progress?: { value: number; total: number };
  /** Show the task checkbox. Default true (Figma "Check Box" = on). */
  checkbox?: boolean;
  /** Controlled checked state. */
  checked?: boolean;
  /** Uncontrolled initial checked state. */
  defaultChecked?: boolean;
  /** Accessible name for the checkbox when the row has no title. */
  checkboxLabel?: string;
  /** Makes the row actionable: shows the Hover state and the ↗ action link. */
  href?: string;
  /** Click handler for the ↗ action (renders a button when there is no `href`).
   *  The `taskAction` event fires as well. */
  onAction?: () => void;
  /** Accessible name prefix of the ↗ action. Default `data.timeline.open` ("Open"). */
  actionLabel?: string;
}

/** A v1 section: a dashed time badge followed by one content block. */
export interface TimelineSection {
  key: string;
  /** Time badge text, e.g. "10:30 AM". */
  time: string;
  /** Machine-readable time for the `<time>` element. */
  dateTime?: string;
  type?: TimelineBlockType;
  tasks: TimelineTask[];
  /** `collapsed`: the disclosure row, e.g. { title: '3 Tasks', description: 'Click to see details' }. */
  summary?: { title: string; description?: string };
  /** `collapsed`: controlled expanded state. */
  expanded?: boolean;
  /** `collapsed`: uncontrolled initial expanded state. Default false. */
  defaultExpanded?: boolean;
}

/** v2 content (Figma "content" axis without the date row). */
export type TimelineEntryContent = 'tooltip' | 'attachment' | 'info' | 'attachment-list';
/** v3 icon tile colour (the Figma per-type overrides of the Tint icon). */
export type TimelineEntryTone = 'neutral' | 'brand' | 'purple' | 'yellow' | 'success';

/** One attachment row of a v2 entry. */
export interface TimelineAttachment {
  key: string;
  name: string;
  /** Default `PDF`. */
  fileType?: FileTypeIconType;
  /** Green check before the file. Default true. With `toggleAttachments` it is
   *  the initial state of the row's toggle. */
  done?: boolean;
}

/** One Message Label Item of a v3 sentence. */
export interface TimelineLabel extends TimelineMessageLabelProps {
  key?: string;
  /** `action`: click handler. */
  onClick?: (event: MouseEvent) => void;
  /** A "·" style separator: dropped when the timeline is narrower than 420px,
   *  where the sentence wraps anyway. */
  separator?: boolean;
}

/** One row of the v2 / v3 timeline. */
export interface TimelineEntry {
  key: string;
  /** `date` renders the date row (Figma content=Timeline); default `event`. */
  kind?: 'event' | 'date';
  /** v2: the time column; date rows: the date badge text. */
  time?: string;
  /** Machine-readable value for the `<time>` element. */
  dateTime?: string;
  /** v2: Combined Timeline Icon + connector state. Default `default`. */
  state?: TimelineProgressState;
  /** Spoken status, read before the entry. v2 defaults from `state`; `''` reads none. */
  statusLabel?: string;
  /** Icon glyph (v2 swap icon / v3 tile icon). */
  icon?: IconSource;
  /** v2 content. Default `tooltip`. */
  content?: TimelineEntryContent;
  /** v2 title (Label). */
  title?: string;
  /** v2 `info`: the Sub-Label line under the title. */
  subLabel?: string;
  /** v2 attachments (`attachment` / `info` / `attachment-list`). */
  attachments?: TimelineAttachment[];
  /** Colour of the node glyph (the rail and the tile stay grey): `brand` reads as current, `success` as done,
   *  `yellow` as in progress. Without a `state` it picks the node's state. Default `neutral`. */
  tone?: TimelineEntryTone;
  /** v3 sentence of Message Label Items; an inner array never breaks across lines. */
  labels?: (TimelineLabel | TimelineLabel[])[];
  /** v3 quote (Multi Content "Tagged Label"). */
  quote?: TimelineQuotePart[];
  /** Date group of the entry, e.g. "Today" or "12 Oct 2026". With `groupByDate`,
   *  a date row is inserted before the first entry of each group. */
  group?: string;
  /** Machine-readable date of `group`, for the inserted `<time>` row. */
  groupDateTime?: string;
}

export interface TimelineProps {
  /** Items of the `dot` variant. */
  items?: TimelineItem[];
  /** Default `dot`. */
  variant?: TimelineVariant;
  /** Sections of the `v1` variant. */
  sections?: TimelineSection[];
  /** Entries of the `v2` / `v3` variants. */
  entries?: TimelineEntry[];
  /** v2 / v3: insert a date row (Figma content=Timeline) whenever `entry.group`
   *  changes. Entries keep their order. Default false. */
  groupByDate?: boolean;
  /** v2 / v3: show a "Load more" button after the last entry. */
  hasMore?: boolean;
  /** Label of the "Load more" button. Default `data.timeline.loadMore` ("Load more"). */
  loadMoreLabel?: string;
  /** v2: attachment rows become toggle buttons (`aria-pressed`) that add and
   *  remove the green check. Default false (static rows). */
  toggleAttachments?: boolean;
  /** `dot`: density — `md` (default) or `sm` (compact, for cards). */
  size?: TimelineSize;
  /** `dot`: `default` (coloured) or `quiet` (neutral glyphs, no fills, a
   *  hairline connector; the state is still read from the status text). */
  tone?: TimelineTone;
  /** v1: `compact` (default) or `comfortable`. */
  density?: TimelineDensity;
  /** v3: `circle` (default) or `square`. */
  node?: TimelineNodeShape;
  /** v2: width of the time column, e.g. `72` (px) or `'6rem'`. Default 80px. */
  timeColumn?: number | string;
  /** Shows the shared loading, empty or could-not-load box in place of the list. */
  state?: 'loading' | 'empty' | 'error';
  /** The grey Retry pill shows in the `error` state when this is set; emits `retry`. */
  retry?: boolean;
}

// Multi-root (v2 / v3 + Load more): attrs go to the <ol> explicitly.
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<TimelineProps>(), {
  items: () => [],
  variant: 'dot',
  sections: () => [],
  entries: () => [],
  groupByDate: false,
  hasMore: false,
  loadMoreLabel: undefined,
  toggleAttachments: false,
  size: 'md',
  tone: 'default',
  density: 'compact',
  node: 'circle',
  timeColumn: undefined,
});

const emit = defineEmits<{
  /** v1: a task checkbox was toggled. */
  (e: 'taskCheckedChange', key: string, checked: boolean): void;
  /** v1: the ↗ action of a task was activated. */
  (e: 'taskAction', key: string): void;
  /** v1 `collapsed`: a section was expanded or collapsed. */
  (e: 'sectionExpandedChange', key: string, expanded: boolean): void;
  /** v2 / v3: "Load more" was activated. */
  (e: 'loadMore'): void;
  /** Retry was pressed in the `error` state. */
  (e: 'retry'): void;
  /** v2 with `toggleAttachments`: an attachment row was toggled. */
  (e: 'attachmentDoneChange', entryKey: string, attachmentKey: string, done: boolean): void;
}>();

const slots = defineSlots<{
  /** Optional dot icon override for an item (overrides the dot indicator).
   *  Receives the item so callers can differentiate icons per row. */
  icon?(props: { item: TimelineItem }): unknown;
  /** `dot`: free content under an item's description, e.g. a list of points
   *  (React `items[].content`). */
  content?(props: { item: TimelineItem }): unknown;
  /** v3: a free node drawn in each event tile in place of the icon (an
   *  avatar, a logo tile, a small dot; React `entries[].node`). */
  node?(props: { entry: TimelineEntry }): unknown;
}>();

/** v2: the time column width as a custom property (also on "Load more"). */
const timeColumnVar = computed(() =>
  props.timeColumn != null
    ? { '--tl-time-col': typeof props.timeColumn === 'number' ? `${props.timeColumn}px` : props.timeColumn }
    : undefined,
);

const t = useMessages(enCommon, enDataTimeline);
const loadMoreText = computed(() => props.loadMoreLabel ?? t('data.timeline.loadMore'));
const uid = useId();
const openState = reactive<Record<string, boolean>>({});
const doneState = reactive<Record<string, boolean>>({});
const checkState = reactive<Record<string, boolean>>({});

const defaultStatus = (t: OrvainTranslate): Partial<Record<TimelineDot, string>> => ({
  success: t('data.timeline.success'),
  warning: t('data.timeline.warning'),
  error: t('data.timeline.error'),
});

/** Default glyph of a `dot` item drawn by its `state`. */
const STATE_GLYPH: Record<TimelineProgressState, IconDefinition> = {
  default: iconTimelineProgressDashed,
  active: iconTimelineProgressDashed,
  'in-progress': iconAlertTriangle,
  error: iconTimelineCancel,
  success: iconTimelineTick,
  disabled: iconMinus,
};

/** Status text read before a v2 entry, so the state is not colour-only. */
const stateStatus = (t: OrvainTranslate): Record<TimelineProgressState, string> => ({
  default: t('data.timeline.upcoming'),
  active: t('data.timeline.current'),
  'in-progress': t('data.timeline.inProgress'),
  error: t('data.timeline.error'),
  success: t('data.timeline.completed'),
  disabled: t('data.timeline.cancelled'),
});

/** The glyph colour of a v2 / v3 node comes from the node's state; a tone picks one when no state is given. */
const TONE_STATE: Record<TimelineEntryTone, TimelineProgressState> = {
  neutral: 'default',
  brand: 'default',
  purple: 'default',
  yellow: 'default',
  success: 'success',
};

/** Node state of a `dot` item without a `state`. */
const DOT_STATE: Record<TimelineDot, TimelineStatusIconState> = {
  default: 'default',
  brand: 'active',
  success: 'success',
  warning: 'in-progress',
  error: 'error',
};
const ICON_STATE: Record<TimelineProgressState, TimelineStatusIconState> = {
  default: 'default',
  active: 'active',
  'in-progress': 'in-progress',
  error: 'error',
  success: 'success',
  disabled: 'cancelled',
};
const nodeState = (entry: TimelineEntry): TimelineProgressState => entry.state ?? TONE_STATE[entry.tone ?? 'neutral'];

/** Inserts a date row before the first entry of each `group`. */
const rows = computed<TimelineEntry[]>(() => {
  if (!props.groupByDate) return props.entries;
  const out: TimelineEntry[] = [];
  let current: string | undefined;
  for (const entry of props.entries) {
    if (entry.kind === 'date') {
      current = undefined;
    } else if (entry.group != null && entry.group !== current) {
      current = entry.group;
      out.push({
        key: `group:${entry.group}`,
        kind: 'date',
        time: entry.group,
        ...(entry.groupDateTime !== undefined && { dateTime: entry.groupDateTime }),
      });
    }
    out.push(entry);
  }
  return out;
});

const statusOf = (item: TimelineItem) =>
  item.statusLabel ?? (item.state ? stateStatus(t)[item.state] : defaultStatus(t)[item.dot ?? 'default']);
const hasTitle = (task: TimelineTask) => task.title != null && task.title !== '';
const listId = (section: TimelineSection) => `${uid}-${section.key}-tasks`;
const isCollapsible = (section: TimelineSection) => section.type === 'collapsed';
const isOpen = (section: TimelineSection) =>
  !isCollapsible(section) ||
  (section.expanded ?? openState[section.key] ?? section.defaultExpanded ?? false);
const v2Status = (entry: TimelineEntry) => entry.statusLabel ?? stateStatus(t)[nodeState(entry)];
const isTooltip = (entry: TimelineEntry) => (entry.content ?? 'tooltip') === 'tooltip';
const hasFiles = (entry: TimelineEntry) => !isTooltip(entry) && !!entry.attachments?.length;
/** The rail runs from each node to the next and stops at the last entry. */
const isLast = (index: number) => index === rows.value.length - 1;
const fileDone = (entry: TimelineEntry, file: TimelineAttachment) =>
  props.toggleAttachments
    ? (doneState[`${entry.key}:${file.key}`] ?? file.done !== false)
    : file.done !== false;
function toggleFile(entry: TimelineEntry, file: TimelineAttachment) {
  const next = !fileDone(entry, file);
  doneState[`${entry.key}:${file.key}`] = next;
  emit('attachmentDoneChange', entry.key, file.key, next);
}
const labelProps = (label: TimelineLabel) => {
  const { key: _key, onClick: _onClick, separator: _separator, ...rest } = label;
  return rest;
};

const isChecked = (task: TimelineTask) => task.checked ?? checkState[task.key] ?? task.defaultChecked ?? false;
function onCheck(task: TimelineTask, next: boolean) {
  if (task.checked === undefined) checkState[task.key] = next;
  emit('taskCheckedChange', task.key, next);
}
const fileItems = (entry: TimelineEntry) =>
  (entry.attachments ?? []).map((f) => ({ id: f.key, name: f.name, fileType: f.fileType ?? 'PDF', done: f.done !== false }));
const actionName = (task: TimelineTask) =>
  hasTitle(task) ? `${task.actionLabel ?? t('data.timeline.open')} ${task.title}` : (task.actionLabel ?? t('data.timeline.open'));
function onAction(task: TimelineTask) {
  task.onAction?.();
  emit('taskAction', task.key);
}
function toggle(section: TimelineSection) {
  const next = !isOpen(section);
  if (section.expanded === undefined) openState[section.key] = next;
  emit('sectionExpandedChange', section.key, next);
}
</script>

<template>
  <TimelineState v-if="state" v-bind="$attrs" :state="state" :retry="retry" @retry="emit('retry')" />
  <ol v-else-if="variant === 'v1'" v-bind="$attrs" :class="clsx(styles.root, styles.v1, density === 'compact' && styles.compact)">
    <li v-for="section in sections" :key="section.key" :class="styles.section">
      <TimeStamp :class="styles.timeBadge" :date-time="section.dateTime">{{ section.time }}</TimeStamp>
      <div :class="styles.block">
        <TimelineConnectorLine :class="styles.connector" />
        <div :class="styles.blockBody">
          <DisclosureRow
            v-if="isCollapsible(section)"
            :class="styles.summary"
            size="lg"
            :title="section.summary?.title"
            :description="section.summary?.description"
            :open="isOpen(section)"
            :controls="listId(section)"
            @open-change="toggle(section)"
          />
          <component
            :is="isCollapsible(section) ? Fold : 'div'"
            v-bind="isCollapsible(section) ? { open: isOpen(section), id: listId(section) } : {}"
          >
            <ul :id="isCollapsible(section) ? undefined : listId(section)" :class="styles.tasks">
              <TaskRow
                v-for="task in section.tasks"
                :key="task.key"
                :title="hasTitle(task) ? task.title : undefined"
                :checkbox-label="hasTitle(task) ? undefined : (task.checkboxLabel ?? t('common.done'))"
                :checkbox="task.checkbox !== false"
                :done="isChecked(task)"
                :due="task.tag"
                @done-change="(next: boolean) => onCheck(task, next)"
              >
                <template v-if="task.description != null" #description>
                  <div :class="section.type === 'text' ? styles.taskText : undefined">
                    <template v-if="Array.isArray(task.description)">
                      <p v-for="(paragraph, i) in task.description" :key="i">{{ paragraph }}</p>
                    </template>
                    <template v-else>{{ task.description }}</template>
                  </div>
                </template>
                <template v-if="task.progress" #badges>
                  <Badge intent="neutral" appearance="soft" size="2xs" pill>
                    <template #leadingIcon>
                      <IconBase :icon="iconTimelineProgressDashed" :size="12" />
                    </template>
                    <span aria-hidden="true"><span :class="styles.progressValue">{{ task.progress.value }}</span>{{ ` / ${task.progress.total}` }}</span>
                    <VisuallyHidden>{{ `${task.progress.value} of ${task.progress.total}` }}</VisuallyHidden>
                  </Badge>
                </template>
                <template v-if="task.href != null || task.onAction != null" #actions>
                  <IconButton
                    shape="round"
                    look="tertiary"
                    intent="brand"
                    size="xs"
                    :aria-label="actionName(task)"
                    :href="task.href ?? undefined"
                    @click="onAction(task)"
                  >
                    <IconBase :icon="iconTimelineArrowUpRight" :size="16" />
                  </IconButton>
                </template>
              </TaskRow>
            </ul>
          </component>
        </div>
      </div>
    </li>
  </ol>

  <template v-else-if="variant === 'v2'">
  <ol v-bind="$attrs" :class="clsx(styles.root, styles.v2)" :style="timeColumnVar">
    <template v-for="(entry, index) in rows" :key="entry.key">
      <li v-if="entry.kind === 'date'" :class="styles.v2Item">
        <TimelineRow :class="styles.v2Row" :icon="iconTimelineCalendar" :last="isLast(index)">
          <template #time><span :class="styles.v2Time" /></template>
          <TimeStamp :class="styles.dateStamp" :date-time="entry.dateTime">{{ entry.time }}</TimeStamp>
        </TimelineRow>
      </li>
      <li v-else :class="styles.v2Item">
        <TimelineRow :class="styles.v2Row" :state="nodeState(entry)" :icon="entry.icon ?? (entry.state === 'default' ? iconClock : undefined)" :last="isLast(index)">
          <template #time>
            <span :class="styles.v2Time"><TimeStamp v-if="entry.time != null" :date-time="entry.dateTime">{{ entry.time }}</TimeStamp></span>
          </template>
          <VisuallyHidden v-if="v2Status(entry)">{{ `${v2Status(entry)}: ` }}</VisuallyHidden>
          <div :class="styles.v2Head">
            <span :class="styles.v2Title">{{ entry.title }}</span>
            <span v-if="!isTooltip(entry) && entry.content !== 'attachment' && entry.subLabel != null" :class="styles.v2Sub">
              <FileTypeIcon type="PDF" :size="18" />
              {{ entry.subLabel }}
            </span>
          </div>
          <template v-if="hasFiles(entry)">
            <ul v-if="toggleAttachments" :class="styles.v2Files">
              <li v-for="file in entry.attachments" :key="file.key">
                <AttachmentRow
                  :name="file.name"
                  :file-type="file.fileType ?? 'PDF'"
                  :done="fileDone(entry, file)"
                  :aria-pressed="fileDone(entry, file)"
                  @click="toggleFile(entry, file)"
                />
              </li>
            </ul>
            <AttachmentList v-else :class="styles.v2Files" :items="fileItems(entry)" />
          </template>
        </TimelineRow>
      </li>
    </template>
  </ol>
  <!-- After the <ol> (not a list item), so the entry count stays right. -->
  <LoadMoreRow v-if="hasMore" :class="styles.loadMore" :style="timeColumnVar" :label="loadMoreText" @click="emit('loadMore')" />
  </template>

  <template v-else-if="variant === 'v3'">
  <ol v-bind="$attrs" :class="clsx(styles.root, styles.v3, node === 'square' && styles.v3Square)">
    <li v-for="(entry, index) in rows" :key="entry.key" :class="styles.v3Row">
      <span :class="styles.v3Rail">
        <TimelineStatusIcon
          appearance="soft"
          :state="ICON_STATE[nodeState(entry)]"
          :icon="entry.icon ?? (entry.kind === 'date' ? iconTimelineCalendar : entry.state === 'default' ? iconClock : undefined)"
          :shape="node === 'square' ? 'square' : 'circle'"
          :size="node === 'square' ? 'sm' : 'md'"
        >
          <slot v-if="entry.kind !== 'date' && slotHasContent(slots.node, { entry })" name="node" :entry="entry" />
        </TimelineStatusIcon>
        <!-- The rail runs on to the next tile and stops at the last entry. -->
        <TimelineConnectorLine v-if="!isLast(index)" :class="styles.railBar" />
      </span>
      <span v-if="entry.kind === 'date'" :class="clsx(styles.v3Body, styles.v3DateWrap)">
        <TimeStamp :date-time="entry.dateTime">{{ entry.time }}</TimeStamp>
      </span>
      <div v-else :class="styles.v3Body">
        <div :class="styles.v3Labels">
          <VisuallyHidden v-if="entry.statusLabel">{{ `${entry.statusLabel}: ` }}</VisuallyHidden>
          <template v-for="(item, i) in entry.labels" :key="i">
            <span v-if="Array.isArray(item)" :class="styles.v3Group">
              <template v-for="(label, j) in item" :key="label.key ?? j">
                <MentionChip v-if="label.type === 'tag'" :name="label.label" :class="label.separator && styles.v3Separator" />
                <LinkChip
                  v-else-if="label.type === 'action'"
                  :label="label.label"
                  :icon="label.icon"
                  :href="label.href"
                  :external="label.external ?? true"
                  :class="label.separator && styles.v3Separator"
                  @click="label.onClick?.($event)"
                />
                <TimelineMessageLabel
                  v-else
                  v-bind="labelProps(label)"
                  :class="label.separator && styles.v3Separator"
                  :type="label.type ?? 'primary'"
                />
              </template>
            </span>
            <template v-else>
              <MentionChip v-if="item.type === 'tag'" :name="item.label" :class="item.separator && styles.v3Separator" />
              <LinkChip
                v-else-if="item.type === 'action'"
                :label="item.label"
                :icon="item.icon"
                :href="item.href"
                :external="item.external ?? true"
                :class="item.separator && styles.v3Separator"
                @click="item.onClick?.($event)"
              />
              <TimelineMessageLabel
                v-else
                v-bind="labelProps(item)"
                :class="item.separator && styles.v3Separator"
                :type="item.type ?? 'primary'"
              />
            </template>
          </template>
        </div>
        <QuoteBlock v-if="entry.quote?.length" :parts="entry.quote" />
      </div>
    </li>
  </ol>
  <!-- After the <ol> (not a list item), so the entry count stays right. -->
  <LoadMoreRow v-if="hasMore" :class="[styles.loadMore, styles.loadMoreV3]" :label="loadMoreText" @click="emit('loadMore')" />
  </template>

  <ol
    v-else
    v-bind="$attrs"
    :class="clsx(styles.root, size === 'sm' && styles.sm, tone === 'quiet' && styles.quiet)"
    :data-size="size === 'sm' ? 'sm' : undefined"
    :data-tone="tone === 'quiet' ? 'quiet' : undefined"
  >
    <li v-for="(item, index) in items" :key="item.key" :class="clsx(styles.item, item.state && styles.stateItem)">
      <TimelineIconWithLine
        v-if="item.state"
        :class="styles.stateNode"
        :size="size === 'sm' ? 'sm' : 'md'"
        :state="tone === 'quiet' ? 'default' : item.state"
        :lines="index === items.length - 1 ? 'none' : 'bottom'"
        :icon="item.stateIcon ?? STATE_GLYPH[item.state]"
      />
      <span v-else :class="styles.dot" aria-hidden="true">
        <TimelineStatusIcon :size="size === 'sm' ? 'sm' : 'md'" :state="tone === 'quiet' ? 'default' : DOT_STATE[item.dot ?? 'default']">
          <slot v-if="slotHasContent(slots.icon, { item })" name="icon" :item="item" />
        </TimelineStatusIcon>
        <TimelineConnectorLine v-if="index !== items.length - 1" :class="styles.railBar" />
      </span>
      <div :class="styles.body">
        <VisuallyHidden v-if="statusOf(item)">{{ `${statusOf(item)}: ` }}</VisuallyHidden>
        <div :class="styles.titleRow">
          <span :class="styles.title">{{ item.title }}</span>
          <span v-if="item.tag != null" :class="styles.tag"><Badge intent="neutral" appearance="soft" size="xs" pill>{{ item.tag }}</Badge></span>
          <span v-if="item.time" :class="styles.time"><TimeStamp>{{ item.time }}</TimeStamp></span>
        </div>
        <p v-if="item.description" :class="styles.desc">{{ item.description }}</p>
        <div v-if="slotHasContent(slots.content, { item })" :class="styles.itemContent"><slot name="content" :item="item" /></div>
      </div>
    </li>
  </ol>
</template>
