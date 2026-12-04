import { forwardRef, Fragment, useId, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import type { OrvainTranslate } from '@orvain/utils';
import { Badge } from '../../../Badge';
import { Checkbox } from '../../../Checkbox';
import { FileTile } from '../../../FileTile';
import { FileTypeIcon, type FileTypeIconType } from '../../../FileTypeIcon';
import { IconBase } from '../../../Icon/IconBase';
import { iconTimelineArrowUpRight, iconTimelineCalendar, iconTimelineCancel, iconTimelineChevronDown, iconTimelineChevronUp, iconTimelineHourglass, iconTimelineProgressDashed, iconTimelineTick, type IconDefinition } from '@orvain/icons';
import { GroupedTimelineBlock, type TimelineQuotePart } from '../GroupedTimelineBlock';
import { TimelineIconWithLine } from '../TimelineIconWithLine';
import { TimelineMessageLabel, type TimelineMessageLabelProps } from '../TimelineMessageLabel';
import { TimelineConnectorLine, type TimelineProgressState } from '../TimelineConnectorLine';
import { TimelineStatusIcon } from '../TimelineStatusIcon';
import { FlatButton } from '../../../FlatButton';
import { IconButton } from '../../../IconButton';
import { Tag } from '../../../Tag';
import { enCommon, enDataTimeline } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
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
  /** Optional dot icon (overrides the dot indicator). */
  icon?: ReactNode;
  dot?: TimelineDot;
  /** Screen-reader status text for the dot (colour alone is not announced).
   *  Defaults to `data.timeline.success` / `warning` / `error` ("Success" / "Warning" / "Error") for those dots; none otherwise.
   *  With `state` it defaults from the state (`data.timeline.completed`, `current`…). */
  statusLabel?: string;
  title: ReactNode;
  description?: ReactNode;
  time?: ReactNode;
  /** Step state: the node and the line below it are drawn by
   *  `TimelineIconWithLine` (as in v2) instead of the dot — for steps, stops
   *  and reasoning. Give every item a state so the nodes line up. */
  state?: TimelineProgressState;
  /** With `state`: the glyph inside the node. Defaults per state (a tick for
   *  `success`, an hourglass for `in-progress`, a cross for `error` / `disabled`). */
  stateIcon?: IconSource;
  /** A small tag after the title, e.g. the time or "In 2 weeks" (a string is
   *  drawn as a `Badge`). */
  tag?: ReactNode;
  /** Free content under the description, e.g. a list of points. */
  content?: ReactNode;
}

/** One "Content Items [1.0]" row inside a v1 section. */
export interface TimelineTask {
  /** Unique across the whole timeline (used by `onTaskCheckedChange`). */
  key: string;
  title?: ReactNode;
  /** Secondary body text (`content`/`list`) or the long text (`text`).
   *  A string array renders one paragraph per entry. */
  description?: ReactNode | string[];
  /** Dark pill tag, e.g. "2 days" (Figma 1st Tag). */
  tag?: ReactNode;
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
  /** Click handler for the ↗ action (renders a button when there is no `href`). */
  onAction?: () => void;
  /** Accessible name prefix of the ↗ action. Default `data.timeline.open` ("Open"). */
  actionLabel?: string;
}

/** A v1 section: a dashed time badge followed by one content block. */
export interface TimelineSection {
  key: string;
  /** Time badge text, e.g. "10:30 AM". */
  time: ReactNode;
  /** Machine-readable time for the `<time>` element. */
  dateTime?: string;
  type?: TimelineBlockType;
  tasks: TimelineTask[];
  /** `collapsed`: the disclosure row, e.g. { title: '3 Tasks', description: 'Click to see details' }. */
  summary?: { title: ReactNode; description?: ReactNode };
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
  /** The file name (plain text: the row is a FileTile, as in Vue). */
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
  time?: ReactNode;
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
  title?: ReactNode;
  /** v2 `info`: the Sub-Label line under the title. */
  subLabel?: ReactNode;
  /** v2 attachments (`attachment` / `info` / `attachment-list`). */
  attachments?: TimelineAttachment[];
  /** Glyph tone: the v3 icon tile, or the v2 node glyph. Default `neutral`. */
  tone?: TimelineEntryTone;
  /** v3 sentence of Message Label Items; an inner array never breaks across lines. */
  labels?: (TimelineLabel | TimelineLabelGroup)[];
  /** v3: a free node drawn in the tile in place of the icon (an avatar, a
   *  logo tile, a small dot). */
  node?: ReactNode;
  /** v3 quote (Multi Content "Tagged Label"). */
  quote?: TimelineQuotePart[];
  /** Date group of the entry, e.g. "Today" or "12 Oct 2026". With `groupByDate`,
   *  a date row is inserted before the first entry of each group. */
  group?: string;
  /** Machine-readable date of `group`, for the inserted `<time>` row. */
  groupDateTime?: string;
}

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  /** Items of the `dot` variant. */
  items?: TimelineItem[];
  /** Default `dot`. */
  variant?: TimelineVariant;
  /** Sections of the `v1` variant. */
  sections?: TimelineSection[];
  /** Entries of the `v2` / `v3` variants. */
  entries?: TimelineEntry[];
  /** v1: fired when a task checkbox is toggled. */
  onTaskCheckedChange?: (key: string, checked: boolean) => void;
  /** v1 `collapsed`: fired when a section is expanded or collapsed. */
  onSectionExpandedChange?: (key: string, expanded: boolean) => void;
  /** v2 / v3: insert a date row (Figma content=Timeline) whenever `entry.group`
   *  changes. Entries keep their order. Default false. */
  groupByDate?: boolean;
  /** v2 / v3: show a "Load more" button after the last entry. */
  hasMore?: boolean;
  /** Label of the "Load more" button. Default `data.timeline.loadMore` ("Load more"). */
  loadMoreLabel?: string;
  /** Fired when "Load more" is activated. */
  onLoadMore?: () => void;
  /** `dot`: density — `md` (default) or `sm` (compact, for cards). */
  size?: TimelineSize;
  /** `dot`: `default` (coloured) or `quiet` (neutral glyphs, no fills, a
   *  hairline connector; the state is still read from the status text). */
  tone?: TimelineTone;
  /** v1: the ↗ action of a task was activated (after the task's own `onAction`). */
  onTaskAction?: (key: string) => void;
  /** v2: attachment rows become toggle buttons (`aria-pressed`) that add and
   *  remove the green check. Default false (static rows). */
  toggleAttachments?: boolean;
  /** v2 with `toggleAttachments`: fired when a row is toggled. */
  onAttachmentDoneChange?: (entryKey: string, attachmentKey: string, done: boolean) => void;
  /** v1: `compact` (default) or `comfortable`. */
  density?: TimelineDensity;
  /** v3: `circle` (default) or `square`. */
  node?: TimelineNodeShape;
  /** v2: width of the time column, e.g. `72` (px) or `'6rem'`. Default 100px. */
  timeColumn?: number | string;
}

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
const groupEntries = (entries: TimelineEntry[]): TimelineEntry[] => {
  const out: TimelineEntry[] = [];
  let current: string | undefined;
  for (const entry of entries) {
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
};

const isParagraphs = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((v) => typeof v === 'string');

export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(
  (
    {
      items = [],
      variant = 'dot',
      sections = [],
      entries = [],
      onTaskCheckedChange,
      onSectionExpandedChange,
      groupByDate = false,
      hasMore = false,
      loadMoreLabel: loadMoreLabelProp,
      onLoadMore,
      size = 'md',
      tone = 'default',
      onTaskAction,
      toggleAttachments = false,
      onAttachmentDoneChange,
      density = 'compact',
      node = 'circle',
      timeColumn,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enCommon, enDataTimeline);
    const loadMoreLabel = loadMoreLabelProp ?? t('data.timeline.loadMore');
    const uid = useId();
    const [openState, setOpenState] = useState<Record<string, boolean>>({});
    const [doneState, setDoneState] = useState<Record<string, boolean>>({});
    const rows = groupByDate ? groupEntries(entries) : entries;
    // Rendered after the <ol> (not a list item), so the entry count stays right.
    const timeColumnVar =
      timeColumn != null
        ? ({ '--tl-time-col': typeof timeColumn === 'number' ? `${timeColumn}px` : timeColumn } as CSSProperties)
        : undefined;
    const loadMore = hasMore ? (
      <div
        className={clsx(styles.loadMore, variant === 'v3' && styles.loadMoreV3)}
        style={variant === 'v2' ? timeColumnVar : undefined}
      >
        <FlatButton pill
          depth="raised"
          variant="secondary"
          intent="neutral"
          size="sm"
          leftIcon={false}
          rightIcon={false}
          {...(onLoadMore ? { onClick: onLoadMore } : {})}
        >
          {loadMoreLabel}
        </FlatButton>
      </div>
    ) : null;

    if (variant === 'v1') {
      const renderTask = (section: TimelineSection, task: TimelineTask, index: number, type: TimelineBlockType) => {
        const titleId = `${uid}-${section.key}-${task.key}-title`;
        const actionId = `${uid}-${section.key}-${task.key}-action`;
        // The hidden "Open" text joins the task title in the action's name.
        const actionGlyph = (
          <>
            <span id={actionId} hidden>{task.actionLabel ?? t('data.timeline.open')}</span>
            <IconBase icon={iconTimelineArrowUpRight} size={24} />
          </>
        );
        const linked = task.href != null || task.onAction != null;
        const hasTitle = task.title != null && task.title !== '';
        return (
          <li key={task.key} className={styles.taskItem}>
            {type === 'list' && index > 0 ? <span className={styles.separator} aria-hidden="true" /> : null}
            <div
              className={clsx(
                styles.task,
                linked && styles.taskLinked,
                task.description == null && task.tag == null && !task.progress && styles.taskSingle,
              )}
            >
              {task.checkbox !== false ? (
                <Checkbox
                  className={styles.taskCheck}
                  checked={task.checked}
                  defaultChecked={task.checked === undefined ? task.defaultChecked : undefined}
                  aria-labelledby={hasTitle ? titleId : undefined}
                  aria-label={hasTitle ? undefined : (task.checkboxLabel ?? t('common.done'))}
                  onChange={(e) => onTaskCheckedChange?.(task.key, e.currentTarget.checked)}
                />
              ) : null}
              <div className={styles.content}>
                {hasTitle ? (
                  <div id={titleId} className={styles.taskTitle}>{task.title}</div>
                ) : null}
                {task.description != null ? (
                  <div className={type === 'text' ? styles.taskText : styles.taskDesc}>
                    {isParagraphs(task.description)
                      ? task.description.map((p, i) => <p key={i}>{p}</p>)
                      : task.description}
                  </div>
                ) : null}
                {task.tag != null || task.progress ? (
                  <div className={styles.meta}>
                    {task.tag != null ? (
                      <Badge intent="neutral" appearance="soft" pill>{task.tag}</Badge>
                    ) : null}
                    {task.progress ? (
                      <Badge
                        intent="neutral"
                        appearance="lighter"
                        type="leftIcon"
                        pill
                        leadingIcon={<IconBase icon={iconTimelineProgressDashed} size={14} />}
                      >
                        <span aria-hidden="true">
                          <span className={styles.progressValue}>{task.progress.value}</span>
                          {` / ${task.progress.total}`}
                        </span>
                        <VisuallyHidden>
                          {`${task.progress.value} of ${task.progress.total}`}
                        </VisuallyHidden>
                      </Badge>
                    ) : null}
                  </div>
                ) : null}
              </div>
              {task.href != null ? (
                <IconButton shape="round"
                  look="tertiary"
                  intent="brand"
                  size="xs"
                  aria-label={task.actionLabel ?? t('data.timeline.open')}
                  className={styles.action}
                  href={task.href}
                  onClick={() => {
                    task.onAction?.();
                    onTaskAction?.(task.key);
                  }}
                  aria-labelledby={hasTitle ? `${actionId} ${titleId}` : actionId}
                >
                  {actionGlyph}
                </IconButton>
              ) : task.onAction != null ? (
                <IconButton shape="round"
                  look="tertiary"
                  intent="brand"
                  size="xs"
                  aria-label={task.actionLabel ?? t('data.timeline.open')}
                  className={styles.action}
                  onClick={() => {
                    task.onAction?.();
                    onTaskAction?.(task.key);
                  }}
                  aria-labelledby={hasTitle ? `${actionId} ${titleId}` : actionId}
                >
                  {actionGlyph}
                </IconButton>
              ) : (
                <span className={clsx(styles.action, styles.actionSpacer)} aria-hidden="true" />
              )}
            </div>
          </li>
        );
      };

      return (
        <ol ref={ref} className={clsx(styles.root, styles.v1, density === 'compact' && styles.compact, className)} style={style} {...rest}>
          {sections.map((section) => {
            const type = section.type ?? 'content';
            const collapsible = type === 'collapsed';
            const open = collapsible
              ? (section.expanded ?? openState[section.key] ?? section.defaultExpanded ?? false)
              : true;
            const toggle = () => {
              if (section.expanded === undefined) {
                setOpenState((s) => ({ ...s, [section.key]: !open }));
              }
              onSectionExpandedChange?.(section.key, !open);
            };
            const summaryId = `${uid}-${section.key}-summary`;
            const listId = `${uid}-${section.key}-tasks`;
            return (
              <li key={section.key} className={styles.section}>
                <time className={styles.timeBadge} dateTime={section.dateTime}>
                  <Tag dashed size="lg" className={styles.timeChip}>
                    {section.time}
                  </Tag>
                </time>
                <div className={styles.block}>
                  <span className={styles.connector} aria-hidden="true" />
                  <div className={styles.blockBody}>
                    {collapsible ? (
                      /* Pointer convenience: the whole row toggles (hit layer); the button
                         is the keyboard / AT control (APG disclosure). */
                      <div className={clsx(styles.task, styles.dropdown, open && styles.dropdownOpen)}>
                        <span className={styles.dropdownHit} aria-hidden="true" onClick={toggle} />
                        <div className={styles.content}>
                          <div id={summaryId} className={styles.taskTitle}>{section.summary?.title}</div>
                          {section.summary?.description != null ? (
                            <div className={styles.dropdownDesc}>{section.summary.description}</div>
                          ) : null}
                        </div>
                        <FlatButton
                          depth="raised"
                          className={styles.dropdownButton!}
                          variant={open ? 'secondary' : 'primary'}
                          intent="neutral"
                          size="xs"
                          pill
                          iconOnly
                          aria-expanded={open}
                          aria-controls={listId}
                          aria-labelledby={summaryId}
                          swapSoloIcon={<IconBase icon={open ? iconTimelineChevronUp : iconTimelineChevronDown} size={12} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggle();
                          }}
                        />
                      </div>
                    ) : null}
                    <ul id={listId} className={styles.tasks} hidden={!open}>
                      {section.tasks.map((task, index) =>
                        renderTask(section, task, index, collapsible ? 'list' : type),
                      )}
                    </ul>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      );
    }

    if (variant === 'v2') {
      const renderFile = (entry: TimelineEntry, file: TimelineAttachment) => {
        const id = `${entry.key}:${file.key}`;
        const done = toggleAttachments ? (doneState[id] ?? file.done !== false) : file.done !== false;
        if (!toggleAttachments) {
          return (
            <li key={file.key} className={styles.v2File}>
              <FileTile
                layout="row"
                className={styles.v2FileRow}
                name={file.name}
                type={file.fileType ?? 'PDF'}
                tick={done ? true : undefined}
                tickLabel={t('common.done')}
              />
            </li>
          );
        }
        return (
          <li key={file.key}>
            {/* The tick slot keeps its width while the tick is off, so the file never shifts. */}
            <FileTile
              layout="row"
              name={file.name}
              type={file.fileType ?? 'PDF'}
              tick={done}
              onClick={() => {
                setDoneState((s) => ({ ...s, [id]: !done }));
                onAttachmentDoneChange?.(entry.key, file.key, !done);
              }}
            />
          </li>
        );
      };
      return (
        <>
        <ol
          ref={ref}
          className={clsx(styles.root, styles.v2, className)}
          style={timeColumnVar ? { ...style, ...timeColumnVar } : style}
          {...rest}
        >
          {rows.map((entry, index) => {
            // The rail runs from each node to the next and stops at the last entry.
            const last = index === rows.length - 1;
            if (entry.kind === 'date') {
              return (
                <li key={entry.key} className={clsx(styles.v2Row, styles.v2Date)}>
                  <span className={styles.v2Time} aria-hidden="true" />
                  <span className={styles.v2Rail}>
                    <time className={styles.v2DateBadge} dateTime={entry.dateTime}>
                      <Badge intent="neutral" appearance="tint" size="xs">{entry.time}</Badge>
                    </time>
                    {last ? null : <TimelineConnectorLine className={styles.railBar} />}
                  </span>
                </li>
              );
            }
            const state = entry.state ?? 'default';
            const content = entry.content ?? 'tooltip';
            const status = entry.statusLabel ?? stateStatus(t)[state];
            const tooltip = content === 'tooltip';
            // Below 420px the time leaves its column and heads the content
            // instead; only one of the two is displayed at a time.
            const time = (cls: string | undefined) =>
              entry.time != null ? <time className={cls} dateTime={entry.dateTime}>{entry.time}</time> : null;
            return (
              <li key={entry.key} className={clsx(styles.v2Row, tooltip && styles.v2Center)}>
                {time(styles.v2Time) ?? <span className={styles.v2Time} />}
                <TimelineIconWithLine
                  className={clsx(styles.v2Icon, TONE_CLASS[entry.tone ?? 'neutral'], state === 'default' && styles.v2IconRest)}
                  state={state}
                  lines={tooltip ? (last ? 'top' : 'both') : last ? 'none' : 'bottom'}
                  icon={entry.icon}
                />
                <div className={styles.v2Body}>
                  {status ? <VisuallyHidden>{`${status}: `}</VisuallyHidden> : null}
                  {tooltip ? null : time(styles.v2TimeInline)}
                  {tooltip ? (
                    <GroupedTimelineBlock content="tooltip" container label={entry.title} />
                  ) : (
                    <div className={styles.v2Attach}>
                      <div className={styles.v2Head}>
                        <span className={styles.v2Title}>{entry.title}</span>
                        {content !== 'attachment' && entry.subLabel != null ? (
                          <span className={styles.v2Sub}>
                            <FileTypeIcon type="PDF" size={18} />
                            {entry.subLabel}
                          </span>
                        ) : null}
                      </div>
                      {entry.attachments?.length ? (
                        <ul
                          className={clsx(
                            styles.v2Files,
                            content === 'attachment-list' && styles.v2FilesList,
                            toggleAttachments && styles.v2FilesToggle,
                          )}
                        >
                          {entry.attachments.map((file) => renderFile(entry, file))}
                        </ul>
                      ) : null}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        {loadMore}
        </>
      );
    }

    if (variant === 'v3') {
      const renderLabel = ({ key, type = 'primary', separator, ...label }: TimelineLabel, i: number) => (
        <TimelineMessageLabel
          key={key ?? i}
          type={type}
          size="md"
          {...label}
          {...(separator ? { className: clsx(label.className, styles.v3Separator) } : {})}
        />
      );
      return (
        <>
        <ol ref={ref} className={clsx(styles.root, styles.v3, node === 'square' && styles.v3Square, className)} style={style} {...rest}>
          {rows.map((entry, index) => {
            const tile = (
              <span className={clsx(styles.v3Rail, TONE_CLASS[entry.tone ?? 'neutral'])}>
                <TimelineStatusIcon
                  appearance="tint"
                  state="default"
                  icon={entry.icon ?? (entry.kind === 'date' ? iconTimelineCalendar : undefined)}
                  {...(node === 'square' ? { shape: 'square' as const, size: 'sm' as const } : {})}
                >
                  {entry.node}
                </TimelineStatusIcon>
                {/* The rail runs on to the next tile and stops at the last entry. */}
                {index === rows.length - 1 ? null : <TimelineConnectorLine className={styles.railBar} />}
              </span>
            );
            if (entry.kind === 'date') {
              return (
                <li key={entry.key} className={clsx(styles.v3Row, styles.v3Date)}>
                  {tile}
                  <span className={styles.v3DateWrap}>
                    <time className={styles.v3DateBadge} dateTime={entry.dateTime}>
                      <Badge intent="neutral" appearance="outlineColored" size="xs" pill>{entry.time}</Badge>
                    </time>
                  </span>
                </li>
              );
            }
            return (
              <li key={entry.key} className={clsx(styles.v3Row, styles.v3Event)}>
                {tile}
                <div className={styles.v3Body}>
                  <div className={styles.v3Labels}>
                    {entry.statusLabel ? <VisuallyHidden>{`${entry.statusLabel}: `}</VisuallyHidden> : null}
                    {entry.labels?.map((item, i) =>
                      Array.isArray(item) ? (
                        <span key={i} className={styles.v3Group}>
                          {item.map(renderLabel)}
                        </span>
                      ) : (
                        <Fragment key={i}>{renderLabel(item, i)}</Fragment>
                      ),
                    )}
                  </div>
                  {entry.quote?.length ? (
                    <GroupedTimelineBlock content="caption" quote={entry.quote} />
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
        {loadMore}
        </>
      );
    }

    return (
      <ol
        ref={ref}
        className={clsx(styles.root, size === 'sm' && styles.sm, tone === 'quiet' && styles.quiet, className)}
        style={style}
        data-size={size === 'sm' ? 'sm' : undefined}
        data-tone={tone === 'quiet' ? 'quiet' : undefined}
        {...rest}
      >
        {items.map((item, index) => {
          const dot = item.dot ?? 'default';
          const status = item.statusLabel ?? (item.state ? stateStatus(t)[item.state] : defaultStatus(t)[dot]);
          const tag =
            item.tag == null ? null : typeof item.tag === 'string' || typeof item.tag === 'number' ? (
              <Badge intent="neutral" appearance="soft" size="xs" pill>{item.tag}</Badge>
            ) : (
              item.tag
            );
          return (
            <li key={item.key} className={clsx(styles.item, item.state && styles.stateItem)}>
              {item.state ? (
                <TimelineIconWithLine
                  className={styles.stateNode}
                  // Quiet: the node keeps its glyph but draws as a resting
                  // (uncoloured) node, so neither it nor its line is filled.
                  state={tone === 'quiet' ? 'default' : item.state}
                  lines={index === items.length - 1 ? 'none' : 'bottom'}
                  icon={item.stateIcon ?? STATE_GLYPH[item.state]}
                />
              ) : (
                <span className={clsx(styles.dot, styles[`dot-${dot}`])} aria-hidden="true">
                  {item.icon}
                </span>
              )}
              <div className={styles.body}>
                {status ? <VisuallyHidden>{`${status}: `}</VisuallyHidden> : null}
                <div className={styles.titleRow}>
                  <span className={styles.title}>{item.title}</span>
                  {tag != null ? <span className={styles.tag}>{tag}</span> : null}
                  {item.time ? <span className={styles.time}>{item.time}</span> : null}
                </div>
                {item.description ? <p className={styles.desc}>{item.description}</p> : null}
                {item.content != null ? <div className={styles.itemContent}>{item.content}</div> : null}
              </div>
            </li>
          );
        })}
      </ol>
    );
  },
);
Timeline.displayName = 'Timeline';
