<script setup lang="ts">
import { computed, reactive, useId } from 'vue';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import Badge from '../../../Badge/Badge.vue';
import Checkbox from '../../../Checkbox/Checkbox.vue';
import FileTile from '../../../FileTile/FileTile.vue';
import FileTypeIcon, { type FileTypeIconType } from '../../../FileTypeIcon/FileTypeIcon.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { iconTimelineArrowUpRight, iconTimelineCalendar, iconTimelineCancel, iconTimelineChevronDown, iconTimelineChevronUp, iconTimelineHourglass, iconTimelineProgressDashed, iconTimelineTick, type IconDefinition } from '@orvain/icons';
import GroupedTimelineBlock, { type TimelineQuotePart } from '../GroupedTimelineBlock/GroupedTimelineBlock.vue';
import TimelineIconWithLine from '../TimelineIconWithLine/TimelineIconWithLine.vue';
import TimelineMessageLabel, { type TimelineMessageLabelProps } from '../TimelineMessageLabel/TimelineMessageLabel.vue';
import TimelineConnectorLine, { type TimelineProgressState } from '../TimelineConnectorLine/TimelineConnectorLine.vue';
import TimelineStatusIcon from '../TimelineStatusIcon/TimelineStatusIcon.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import Tag from '../../../Tag/Tag.vue';
import { enCommon, enDataTimeline } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { slotHasContent } from '../../../../internal/slotContent';
import styles from '@orvain/styles/components/blocks/data/Timeline/Timeline.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export type TimelineDot = 'default' | 'brand' | 'success' | 'warning' | 'error';

/** Layout of the timeline.
 *  - `dot` (default): the generic dot list (`items`).
 *  - `v1`: Figma "Timeline [v1]" (7235:11700), time badges + content blocks (`sections`).
 *  - `v2`: Figma "Content Items for Timeline v2 [1.0]" (7249:1233) rows (`entries`).
 *  - `v3`: Figma "Content Items for Timeline v3 [1.0]" (7252:4360) rows (`entries`). */
export type TimelineVariant = 'dot' | 'v1' | 'v2' | 'v3';

/** Figma "Overall Content Type [1.0]" types used by Timeline [v1].
 *  - `content`: title + secondary description (Type=Content).
 *  - `list`: rows separated by dashed dividers (Type=List).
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

/** v1 density: `compact` (default, the Day checklist look: 32px time chip,
 *  12px task rows) or `comfortable` (the Figma 37px chip and 16px rows). */
export type TimelineDensity = 'compact' | 'comfortable';

/** v3 node: the Figma 32px `circle` tile or a 24px rounded `square` on a 1px
 *  rail (the Timeline Events look). */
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
  /** Dark pill tag, e.g. "2 days" (Figma 1st Tag). */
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
export interface TimelineLabel extends Omit<TimelineMessageLabelProps, 'size'> {
  key?: string;
  /** `action`: click handler. */
  onClick?: (event: MouseEvent) => void;
  /** A "·" style separator: dropped when the timeline is narrower than 420px,
   *  where the sentence wraps anyway. */
  separator?: boolean;
}

/** Labels that wrap as one unit (e.g. an avatar and its name, or "·" and the time). */
export type TimelineLabelGroup = TimelineLabel[];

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
  /** Glyph tone: the v3 icon tile, or the v2 node glyph. Default `neutral`. */
  tone?: TimelineEntryTone;
  /** v3 sentence of Message Label Items; an inner array never breaks across lines. */
  labels?: (TimelineLabel | TimelineLabelGroup)[];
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
  /** v2: width of the time column, e.g. `72` (px) or `'6rem'`. Default 100px. */
  timeColumn?: number | string;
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

const defaultStatus = (t: OrvainTranslate): Partial<Record<TimelineDot, string>> => ({
  success: t('data.timeline.success'),
  warning: t('data.timeline.warning'),
  error: t('data.timeline.error'),
});

/** Default glyph of a `dot` item drawn by its `state`. */
const STATE_GLYPH: Record<TimelineProgressState, IconDefinition> = {
  default: iconTimelineProgressDashed,
  active: iconTimelineProgressDashed,
  'in-progress': iconTimelineHourglass,
  error: iconTimelineCancel,
  success: iconTimelineTick,
  disabled: iconTimelineCancel,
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

const TONE_CLASS: Record<TimelineEntryTone, string | undefined> = {
  neutral: undefined,
  brand: styles.toneBrand,
  purple: styles.tonePurple,
  yellow: styles.toneYellow,
  success: styles.toneSuccess,
};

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
const titleId = (section: TimelineSection, task: TimelineTask) => `${uid}-${section.key}-${task.key}-title`;
const actionId = (section: TimelineSection, task: TimelineTask) => `${uid}-${section.key}-${task.key}-action`;
const actionLabelledby = (section: TimelineSection, task: TimelineTask) =>
  hasTitle(task) ? `${actionId(section, task)} ${titleId(section, task)}` : actionId(section, task);
const summaryId = (section: TimelineSection) => `${uid}-${section.key}-summary`;
const listId = (section: TimelineSection) => `${uid}-${section.key}-tasks`;
const isCollapsible = (section: TimelineSection) => section.type === 'collapsed';
const isOpen = (section: TimelineSection) =>
  !isCollapsible(section) ||
  (section.expanded ?? openState[section.key] ?? section.defaultExpanded ?? false);
const taskType = (section: TimelineSection): TimelineBlockType =>
  isCollapsible(section) ? 'list' : (section.type ?? 'content');
const v2Status = (entry: TimelineEntry) => entry.statusLabel ?? stateStatus(t)[entry.state ?? 'default'];
const isTooltip = (entry: TimelineEntry) => (entry.content ?? 'tooltip') === 'tooltip';
/** The rail runs from each node to the next and stops at the last entry. */
const isLast = (index: number) => index === rows.value.length - 1;
const v2Lines = (entry: TimelineEntry, index: number) =>
  isTooltip(entry) ? (isLast(index) ? 'top' : 'both') : isLast(index) ? 'none' : 'bottom';
const isSingleLine = (task: TimelineTask) => task.description == null && task.tag == null && !task.progress;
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

function onCheck(task: TimelineTask, event: Event) {
  emit('taskCheckedChange', task.key, (event.target as HTMLInputElement).checked);
}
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
  <ol v-if="variant === 'v1'" v-bind="$attrs" :class="clsx(styles.root, styles.v1, density === 'compact' && styles.compact)">
    <li v-for="section in sections" :key="section.key" :class="styles.section">
      <time :class="styles.timeBadge" :datetime="section.dateTime">
        <Tag dashed size="lg" :class="styles.timeChip">{{ section.time }}</Tag>
      </time>
      <div :class="styles.block">
        <span :class="styles.connector" aria-hidden="true" />
        <div :class="styles.blockBody">
          <!-- Pointer convenience: the whole row toggles (hit layer); the button
               is the keyboard / AT control (APG disclosure). -->
          <div
            v-if="isCollapsible(section)"
            :class="clsx(styles.task, styles.dropdown, isOpen(section) && styles.dropdownOpen)"
          >
            <span :class="styles.dropdownHit" aria-hidden="true" @click="toggle(section)" />
            <div :class="styles.content">
              <div :id="summaryId(section)" :class="styles.taskTitle">{{ section.summary?.title }}</div>
              <div v-if="section.summary?.description != null" :class="styles.dropdownDesc">
                {{ section.summary.description }}
              </div>
            </div>
            <FlatButton
              depth="raised"
              :class="styles.dropdownButton"
              :variant="isOpen(section) ? 'secondary' : 'primary'"
              intent="neutral"
              size="xs"
              pill
              icon-only
              :aria-expanded="isOpen(section) ? 'true' : 'false'"
              :aria-controls="listId(section)"
              :aria-labelledby="summaryId(section)"
              @click.stop="toggle(section)"
            >
              <template #swapSoloIcon>
                <IconBase :icon="isOpen(section) ? iconTimelineChevronUp : iconTimelineChevronDown" :size="12" />
              </template>
            </FlatButton>
          </div>
          <ul :id="listId(section)" :class="styles.tasks" :hidden="!isOpen(section)">
            <li v-for="(task, index) in section.tasks" :key="task.key" :class="styles.taskItem">
              <span
                v-if="taskType(section) === 'list' && index > 0"
                :class="styles.separator"
                aria-hidden="true"
              />
              <div
                :class="clsx(
                  styles.task,
                  (task.href != null || task.onAction != null) && styles.taskLinked,
                  isSingleLine(task) && styles.taskSingle,
                )"
              >
                <Checkbox
                  v-if="task.checkbox !== false"
                  :class="styles.taskCheck"
                  :checked="task.checked ?? task.defaultChecked ?? false"
                  :aria-labelledby="hasTitle(task) ? titleId(section, task) : undefined"
                  :aria-label="hasTitle(task) ? undefined : (task.checkboxLabel ?? t('common.done'))"
                  @change="onCheck(task, $event)"
                />
                <div :class="styles.content">
                  <div v-if="hasTitle(task)" :id="titleId(section, task)" :class="styles.taskTitle">
                    {{ task.title }}
                  </div>
                  <div
                    v-if="task.description != null"
                    :class="taskType(section) === 'text' ? styles.taskText : styles.taskDesc"
                  >
                    <template v-if="Array.isArray(task.description)">
                      <p v-for="(paragraph, i) in task.description" :key="i">{{ paragraph }}</p>
                    </template>
                    <template v-else>{{ task.description }}</template>
                  </div>
                  <div v-if="task.tag != null || task.progress" :class="styles.meta">
                    <Badge v-if="task.tag != null" intent="neutral" appearance="soft" pill>{{ task.tag }}</Badge>
                    <Badge
                      v-if="task.progress"
                      intent="neutral"
                      appearance="lighter"
                      type="leftIcon"
                      pill
                    >
                      <template #leadingIcon>
                        <IconBase :icon="iconTimelineProgressDashed" :size="14" />
                      </template>
                      <span aria-hidden="true"><span :class="styles.progressValue">{{ task.progress.value }}</span>{{ ` / ${task.progress.total}` }}</span>
                      <VisuallyHidden>{{ `${task.progress.value} of ${task.progress.total}` }}</VisuallyHidden>
                    </Badge>
                  </div>
                </div>
                <IconButton v-if="task.href != null || task.onAction != null"
                  shape="round"
                  look="tertiary"
                  intent="brand"
                  size="xs"
                  :aria-label="task.actionLabel ?? t('data.timeline.open')"
                  :class="styles.action"
                  :href="task.href ?? undefined"
                  :aria-labelledby="actionLabelledby(section, task)"
                  @click="onAction(task)"
                >
                    <!-- The hidden "Open" text joins the task title in the action's name. -->
                    <span :id="actionId(section, task)" hidden>{{ task.actionLabel ?? t('data.timeline.open') }}</span>
                    <IconBase :icon="iconTimelineArrowUpRight" :size="24" />
                </IconButton>
                <span v-else :class="clsx(styles.action, styles.actionSpacer)" aria-hidden="true" />
              </div>
            </li>
          </ul>
        </div>
      </div>
    </li>
  </ol>

  <template v-else-if="variant === 'v2'">
  <ol v-bind="$attrs" :class="clsx(styles.root, styles.v2)" :style="timeColumnVar">
    <template v-for="(entry, index) in rows" :key="entry.key">
      <li v-if="entry.kind === 'date'" :class="clsx(styles.v2Row, styles.v2Date)">
        <span :class="styles.v2Time" aria-hidden="true" />
        <span :class="styles.v2Rail">
          <time :class="styles.v2DateBadge" :datetime="entry.dateTime">
            <Badge intent="neutral" appearance="tint" size="xs">{{ entry.time }}</Badge>
          </time>
          <TimelineConnectorLine v-if="!isLast(index)" :class="styles.railBar" />
        </span>
      </li>
      <li v-else :class="clsx(styles.v2Row, isTooltip(entry) && styles.v2Center)">
        <time v-if="entry.time != null" :class="styles.v2Time" :datetime="entry.dateTime">{{ entry.time }}</time>
        <span v-else :class="styles.v2Time" />
        <TimelineIconWithLine
          :class="clsx(styles.v2Icon, TONE_CLASS[entry.tone ?? 'neutral'], (entry.state ?? 'default') === 'default' && styles.v2IconRest)"
          :state="entry.state ?? 'default'"
          :lines="v2Lines(entry, index)"
          :icon="entry.icon"
        />
        <div :class="styles.v2Body">
          <VisuallyHidden v-if="v2Status(entry)">{{ `${v2Status(entry)}: ` }}</VisuallyHidden>
          <!-- Below 420px the time leaves its column and heads the content
               instead; only one of the two is displayed at a time. -->
          <time
            v-if="!isTooltip(entry) && entry.time != null"
            :class="styles.v2TimeInline"
            :datetime="entry.dateTime"
          >{{ entry.time }}</time>
          <GroupedTimelineBlock
            v-if="isTooltip(entry)"
            content="tooltip"
            container
            :label="entry.title"
          />
          <div v-else :class="styles.v2Attach">
            <div :class="styles.v2Head">
              <span :class="styles.v2Title">{{ entry.title }}</span>
              <span v-if="entry.content !== 'attachment' && entry.subLabel != null" :class="styles.v2Sub">
                <FileTypeIcon type="PDF" :size="18" />
                {{ entry.subLabel }}
              </span>
            </div>
            <ul
              v-if="entry.attachments?.length"
              :class="clsx(
                styles.v2Files,
                entry.content === 'attachment-list' && styles.v2FilesList,
                toggleAttachments && styles.v2FilesToggle,
              )"
            >
              <template v-if="toggleAttachments">
                <li v-for="file in entry.attachments" :key="file.key">
                  <!-- The tick slot keeps its width while the tick is off, so the file never shifts. -->
                  <FileTile
                    layout="row"
                    :name="file.name"
                    :type="file.fileType ?? 'PDF'"
                    :tick="fileDone(entry, file)"
                    @click="toggleFile(entry, file)"
                  />
                </li>
              </template>
              <template v-else>
                <li v-for="file in entry.attachments" :key="file.key" :class="styles.v2File">
                  <FileTile
                    layout="row"
                    :class="styles.v2FileRow"
                    :name="file.name"
                    :type="file.fileType ?? 'PDF'"
                    :tick="file.done !== false ? true : undefined"
                    :tick-label="t('common.done')"
                  />
                </li>
              </template>
            </ul>
          </div>
        </div>
      </li>
    </template>
  </ol>
  <!-- After the <ol> (not a list item), so the entry count stays right. -->
  <div v-if="hasMore" :class="styles.loadMore" :style="timeColumnVar">
      <FlatButton pill
        depth="raised"
        variant="secondary"
        intent="neutral"
        size="sm"
        :left-icon="false"
        :right-icon="false"
        @click="emit('loadMore')"
      >
        {{ loadMoreText }}
      </FlatButton>
  </div>
  </template>

  <template v-else-if="variant === 'v3'">
  <ol v-bind="$attrs" :class="clsx(styles.root, styles.v3, node === 'square' && styles.v3Square)">
    <li
      v-for="(entry, index) in rows"
      :key="entry.key"
      :class="clsx(styles.v3Row, entry.kind === 'date' ? styles.v3Date : styles.v3Event)"
    >
      <span :class="clsx(styles.v3Rail, TONE_CLASS[entry.tone ?? 'neutral'])">
        <TimelineStatusIcon
          v-if="slots.node && entry.kind !== 'date'"
          appearance="tint"
          state="default"
          :icon="entry.icon"
          :shape="node === 'square' ? 'square' : 'circle'"
          :size="node === 'square' ? 'sm' : 'md'"
        >
          <slot name="node" :entry="entry" />
        </TimelineStatusIcon>
        <TimelineStatusIcon
          v-else
          appearance="tint"
          state="default"
          :icon="entry.icon ?? (entry.kind === 'date' ? iconTimelineCalendar : undefined)"
          :shape="node === 'square' ? 'square' : 'circle'"
          :size="node === 'square' ? 'sm' : 'md'"
        />
        <!-- The rail runs on to the next tile and stops at the last entry. -->
        <TimelineConnectorLine v-if="!isLast(index)" :class="styles.railBar" />
      </span>
      <span v-if="entry.kind === 'date'" :class="styles.v3DateWrap">
        <time :class="styles.v3DateBadge" :datetime="entry.dateTime">
          <Badge intent="neutral" appearance="outlineColored" size="xs" pill>{{ entry.time }}</Badge>
        </time>
      </span>
      <div v-else :class="styles.v3Body">
        <div :class="styles.v3Labels">
          <VisuallyHidden v-if="entry.statusLabel">{{ `${entry.statusLabel}: ` }}</VisuallyHidden>
          <template v-for="(item, i) in entry.labels" :key="i">
            <span v-if="Array.isArray(item)" :class="styles.v3Group">
              <TimelineMessageLabel
                v-for="(label, j) in item"
                :key="label.key ?? j"
                v-bind="labelProps(label)"
                :class="label.separator && styles.v3Separator"
                :type="label.type ?? 'primary'"
                size="md"
                @click="label.onClick?.($event)"
              />
            </span>
            <TimelineMessageLabel
              v-else
              v-bind="labelProps(item)"
              :class="item.separator && styles.v3Separator"
              :type="item.type ?? 'primary'"
              size="md"
              @click="item.onClick?.($event)"
            />
          </template>
        </div>
        <GroupedTimelineBlock v-if="entry.quote?.length" content="caption" :quote="entry.quote" />
      </div>
    </li>
  </ol>
  <!-- After the <ol> (not a list item), so the entry count stays right. -->
  <div v-if="hasMore" :class="[styles.loadMore, styles.loadMoreV3]">
      <FlatButton pill
        depth="raised"
        variant="secondary"
        intent="neutral"
        size="sm"
        :left-icon="false"
        :right-icon="false"
        @click="emit('loadMore')"
      >
        {{ loadMoreText }}
      </FlatButton>
  </div>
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
        :state="tone === 'quiet' ? 'default' : item.state"
        :lines="index === items.length - 1 ? 'none' : 'bottom'"
        :icon="item.stateIcon ?? STATE_GLYPH[item.state]"
      />
      <span v-else :class="clsx(styles.dot, styles[`dot-${item.dot ?? 'default'}`])" aria-hidden="true">
        <slot name="icon" :item="item" />
      </span>
      <div :class="styles.body">
        <VisuallyHidden v-if="statusOf(item)">{{ `${statusOf(item)}: ` }}</VisuallyHidden>
        <div :class="styles.titleRow">
          <span :class="styles.title">{{ item.title }}</span>
          <span v-if="item.tag != null" :class="styles.tag"><Badge intent="neutral" appearance="soft" size="xs" pill>{{ item.tag }}</Badge></span>
          <span v-if="item.time != null" :class="styles.time">{{ item.time }}</span>
        </div>
        <p v-if="item.description != null" :class="styles.desc">{{ item.description }}</p>
        <div v-if="slotHasContent(slots.content, { item })" :class="styles.itemContent"><slot name="content" :item="item" /></div>
      </div>
    </li>
  </ol>
</template>
