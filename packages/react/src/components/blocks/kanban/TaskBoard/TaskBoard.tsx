import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import {
  attachTaskBoardDrag,
  createTaskBoardMotion,
  enDataTaskBoard,
  taskBoardAddedFrom,
  taskBoardDoneLabel,
  taskBoardDraftIn,
  taskBoardDraftOut,
  taskBoardDue,
  taskBoardDueChoices,
  taskBoardFlip,
  taskBoardRects,
  TASK_BOARD_PRIORITIES,
  TASK_BOARD_PRIORITY_BARS,
  TaskBoardModel,
  type TaskBoardAddDetail,
  type TaskBoardMoveDetail,
  type TaskBoardStatus,
  type TaskBoardUpdateDetail,
  type TaskBoardColumn,
  type TaskBoardDrag,
  type TaskBoardFilters,
  type TaskBoardMotion,
  type TaskBoardPerson,
  type TaskBoardPriority,
  type TaskBoardRects,
  type TaskBoardTask,
} from '@orvain/utils';
import {
  iconAccordionPlus,
  iconArrowDown,
  iconArrowUp,
  iconCalendar03,
  iconCheckStraight,
  iconChevronDown,
  iconCloseSmall,
  iconFeedUser,
  iconKanbanChatSm,
  iconKanbanLinkSm,
  iconMenuSearch,
  iconMoreHorizontal,
  iconShield,
  iconTag,
  iconTaskStatusDoing,
  iconTaskStatusDone,
  iconTaskStatusReview,
  iconTaskStatusTodo,
  iconUserAdd,
  iconUserCheck,
  type IconDefinition,
} from '@orvain/icons';
import { Avatar, type AvatarProps } from '../../../Avatar';
import { Badge } from '../../../Badge';
import { Divider } from '../../../Divider';
import { StatusIcon } from '../../../StatusIcon';
import { DisclosureRow } from '../../../DisclosureRow';
import { KanbanCard, kanbanCardDragClasses } from '../../../KanbanCard';
import { KanbanAddRow, KanbanColumn, kanbanColumnDragClasses } from '../../../KanbanColumn';
import { AvatarGroup, type AvatarGroupItem, type AvatarGroupSize } from '../../../AvatarGroup';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { Image } from '../../../Image';
import { IconButton } from '../../../IconButton';
import { KbdKey } from '../../../KbdKey';
import { useMessages } from '../../../../internal/useMessages';
import { useIsomorphicLayoutEffect } from '../../../../internal/useIsomorphicLayoutEffect';
import { TaskBoardMenu, type TaskBoardMenuItem } from './TaskBoardMenu';
import { SegmentedControl } from '../../../SegmentedControl';
import { SegmentedProgress, type SegmentedProgressStatus } from '../../../SegmentedProgress';
import { Input } from '../../../Input';
import { BareTextArea } from '../../../BareTextArea';
import { Text } from '../../../Text';
import styles from '@orvain/styles/components/blocks/kanban/TaskBoard/TaskBoard.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { ProgressRing } from '../../../ProgressRing';

/* ── glyphs and faces ── */

const STATUS_ICONS: Record<TaskBoardStatus, IconDefinition> = {
  todo: iconTaskStatusTodo,
  doing: iconTaskStatusDoing,
  review: iconTaskStatusReview,
  done: iconTaskStatusDone,
};

/** Column status: dashed (to do), half (in progress), three-quarter (in review), filled check (done). */
function StatusGlyph({ status }: { status: TaskBoardStatus }) {
  const cls = clsx(
    styles.status,
    status === 'done' && styles.statusDone,
    status === 'doing' && styles.statusDoing,
    status === 'review' && styles.statusReview,
  );
  // The colour comes from the status class (`--tb-status-ink`); the done check is repainted by the stylesheet.
  return <IconBase icon={STATUS_ICONS[status]} size={16} strokeWidth={status === 'done' ? 1.6 : 1.5} color="var(--tb-status-ink)" className={cls} />;
}

/** Three rising bars, lit by priority; `none` draws them hollow. */
function PriorityBars({ priority, className }: { priority: TaskBoardPriority | null; className?: string }) {
  const lit = priority ? TASK_BOARD_PRIORITY_BARS[priority] : 3;
  return (
    <svg className={clsx(styles.bars, !priority && styles.barsNone, className)} viewBox="0 0 14 14" aria-hidden="true">
      <rect x="1.4" y="8" width="2.6" height="4.6" rx="1" />
      <rect x="5.7" y="5" width="2.6" height="7.6" rx="1" {...(lit < 2 && priority ? { 'data-off': '' } : {})} />
      <rect x="10" y="1.8" width="2.6" height="10.8" rx="1" {...(lit < 3 && priority ? { 'data-off': '' } : {})} />
    </svg>
  );
}
const priorityClass = (p: TaskBoardPriority | null | undefined) =>
  p === 'urgent' ? styles.prUrgent : p === 'high' ? styles.prHigh : undefined;

/** A person as an Avatar item: their photo (or persona), else their initials. */
function faceProps(person: TaskBoardPerson): AvatarProps {
  return {
    variant: person.src || person.persona ? 'image' : 'text',
    name: person.name,
    alt: '',
    ...(person.src ? { src: person.src } : {}),
    ...(person.persona ? { persona: person.persona as NonNullable<AvatarProps['persona']> } : {}),
  };
}

/** One face (Avatar): 20 in a menu, 28 on a filter button. */
function Face({ person, size = 24, className }: { person: TaskBoardPerson | undefined; size?: 20 | 24 | 28; className?: string | undefined }) {
  if (!person) return null;
  return <Avatar size={size} {...faceProps(person)} className={clsx(styles.face, className)} />;
}

/** Overlapping faces (AvatarGroup, tight) with a "+n" when there are more than `max`. */
function Faces({
  people,
  max = 3,
  size = 24,
  spread = false,
  label,
  pop,
  className,
  icon,
}: {
  people: (TaskBoardPerson | undefined)[];
  max?: number;
  /** The faces' size on the Avatar ladder: 24 on a card, 20 in a corner, 28 for the team. */
  size?: AvatarGroupSize;
  /** The stack opens a little while its card is hovered or holds focus. */
  spread?: boolean;
  label: string;
  /** Face that just joined: it pops in. */
  pop?: string | null;
  className?: string;
  /** Shown when nobody is assigned. */
  icon?: ReactNode;
}) {
  const list = people.filter(Boolean) as TaskBoardPerson[];
  if (!list.length)
    return (
      <span className={clsx(styles.faces, className)} role="img" aria-label={label}>
        <span className={styles.nobody}>{icon}</span>
      </span>
    );
  return (
    <AvatarGroup
      className={clsx(styles.faces, className)}
      variant="tight"
      size={size}
      spreadOnHover={spread}
      max={list.length > max ? max - 1 : max}
      total={list.length}
      avatars={list.map((p): AvatarGroupItem => ({ ...faceProps(p), id: p.id, ...(p.id === pop ? { className: styles.pop } : {}) }))}
      role="img"
      aria-label={label}
    />
  );
}

/** A number that ticks up when it changes. */
function Tick({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span className={styles.tickWrap}>
      <span className={styles.tick} data-tb-tk={id}>
        {children}
      </span>
    </span>
  );
}

/** Subtask progress as a ring (ink), drawn with the shared ProgressRing. */
function SubtaskRing({ id, done, total, srLabel }: { id: string; done: number; total: number; srLabel: string }) {
  const C = 2 * Math.PI * 6;
  return (
    <span className={styles.ring} data-tb-ring={id} data-c={C} data-f={done / total}>
      <ProgressRing value={done} max={total} size={16} radius={6} strokeWidth={2} />
      <span className={styles.ringNum}>
        <Tick id={`${id}-s`}>{done}</Tick>
        <Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" className={styles.of}>/{total}</Text>
      </span>
      <VisuallyHidden> {srLabel}</VisuallyHidden>
    </span>
  );
}

export type TaskBoardLook = 'refined' | 'pipeline' | 'ink';

export interface TaskBoardOptions {
  /** Board heading ("Sprint 24"). */
  title?: string;
  /** Under or beside the heading ("Nov 3 – Nov 14"). */
  subtitle?: string;
  columns: TaskBoardColumn[];
  /** The tasks, in order within each column. New `tasks` replace the board's. */
  tasks: TaskBoardTask[];
  people?: TaskBoardPerson[];
  /** The signed-in person's id: "Assign to me" and the Mine view. */
  me?: string;
  /** Tags the draft and the tag filter offer (defaults to the tasks' tags). */
  tags?: string[];
  /** ISO day of "today" for the due labels (defaults to the real today). */
  today?: string;
  /** BCP 47 locale for weekday and month names. */
  locale?: string;
  defaultFilters?: Partial<TaskBoardFilters>;
  /** Column shown first on a narrow board. */
  defaultActiveColumn?: string;
  /** Columns folded on a narrow board (ink). */
  defaultCollapsed?: string[];
  /** A card moved (drag, keyboard drop, Move to): the new order of every column. */
  onMove?: (detail: TaskBoardMoveDetail) => void;
  /** A task was added from the draft card. */
  onAdd?: (detail: TaskBoardAddDetail) => void;
  /** A quick action changed a task (assignees, due date, subtasks). */
  onUpdate?: (detail: TaskBoardUpdateDetail) => void;
  onFilterChange?: (filters: TaskBoardFilters) => void;
  className?: string;
}

/** The engine's props: the block's plus which look draws it. */
export interface TaskBoardProps extends TaskBoardOptions {
  look: TaskBoardLook;
}

const NARROW = 520;
/** The pipeline meter (Segmented Progress, labelled): each column's bar in its status colour, striped when over its limit. */
const METER_STATUS: Record<TaskBoardStatus, SegmentedProgressStatus> = { todo: 'pending', doing: 'running', review: 'waiting', done: 'done' };
const METER_COLOR: Record<TaskBoardStatus, string> = { todo: 'var(--tb-m-todo)', doing: 'var(--tb-ink)', review: 'var(--tb-m-review)', done: 'var(--tb-ok)' };
const METER_OVER = 'repeating-linear-gradient(-45deg, var(--tb-warn) 0 5px, var(--tb-warn-2) 5px 10px)';
const icon = (def: Parameters<typeof IconBase>[0]['icon'], size = 16) => <IconBase icon={def} size={size} strokeWidth={1.6} />;

/** The board engine behind TaskBoardBlock, SprintPipelineBlock and TaskBoardInkBlock. */

/** The sliding thumbs follow the pressed segment's rendered box (after a render and when the board is resized). */
function placeThumbs(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>('[data-tb-thumb]').forEach((th) => {
    const on = th.parentElement?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!on || !th.parentElement?.offsetParent) return;
    th.style.width = `${on.offsetWidth}px`;
    th.style.transform = `translateX(${on.offsetLeft}px)`;
  });
}

export function TaskBoard({ look, ...props }: TaskBoardProps) {
  const t = useMessages(enDataTaskBoard);
  const uid = useId().replace(/:/g, '');
  const rootRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState('');
  // cleared first, so the same words twice are read twice
  const liveTimer = useRef<ReturnType<typeof setTimeout>>();
  // A blur or drop handler can still announce after the board is gone: nothing is scheduled then.
  const mounted = useRef(true);
  const announce = (msg: string) => {
    if (!mounted.current) return;
    setLive('');
    clearTimeout(liveTimer.current);
    liveTimer.current = setTimeout(() => setLive(msg), 40);
  };
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(liveTimer.current);
    };
  }, []);
  const callbacks = {
    ...(props.onMove ? { onMove: props.onMove } : {}),
    ...(props.onAdd ? { onAdd: props.onAdd } : {}),
    ...(props.onUpdate ? { onUpdate: props.onUpdate } : {}),
    ...(props.onFilterChange ? { onFilterChange: props.onFilterChange } : {}),
  };
  const shared = {
    ...(props.people ? { people: props.people } : {}),
    ...(props.me ? { me: props.me } : {}),
    ...(props.tags ? { tags: props.tags } : {}),
    ...(props.today ? { today: props.today } : {}),
    ...(props.locale ? { locale: props.locale } : {}),
    t,
    announce,
    ...callbacks,
  };
  const [model] = useState(
    () =>
      new TaskBoardModel({
      columns: props.columns,
      tasks: props.tasks,
      ...(props.defaultFilters ? { filters: props.defaultFilters } : {}),
      ...(props.defaultActiveColumn ? { activeColumn: props.defaultActiveColumn } : {}),
      collapsed: props.defaultCollapsed ?? (look === 'ink' ? [props.columns[props.columns.length - 1]?.id ?? ''] : []),
        ...shared,
      }),
  );
  model.configure(shared);
  useSyncExternalStore(
    (fn) => model.subscribe(fn),
    () => model.rev,
    () => model.rev,
  );

  const seenTasks = useRef(props.tasks);
  const seenColumns = useRef(props.columns);
  useEffect(() => {
    if (props.columns !== seenColumns.current) {
      seenColumns.current = props.columns;
      model.setColumns(props.columns);
    }
    if (props.tasks !== seenTasks.current) {
      seenTasks.current = props.tasks;
      model.setTasks(props.tasks);
    }
  }, [props.tasks, props.columns, model]);

  const mode = look === 'ink' ? 'folds' : 'switcher';
  const [menu, setMenu] = useState<string | null>(null);
  /** The open card menu's items, built when it opens (they act on the board). */
  const [cardItems, setCardItems] = useState<TaskBoardMenuItem[]>([]);
  /** The face that just joined a card pops in. */
  const [lastPop, setLastPop] = useState<{ id: string; person: string } | null>(null);
  const S = model.state;
  model.syncFocus();

  /* ── after-render work: FLIP, focus, thumbs, motion ── */
  const pending = useRef<{ before: TaskBoardRects; dropId?: string | null; from?: DOMRect | null; enter?: string | null } | null>(null);
  const focusReq = useRef<string | null>(null);
  const draftAnim = useRef<{ from: number } | null>(null);
  const addedAnim = useRef<{ id: string; top: number } | null>(null);
  const motion = useRef<TaskBoardMotion | null>(null);
  /** The board by its id: menu actions run this, and they are built while rendering. */
  const board = () => (typeof document === 'undefined' ? null : document.querySelector<HTMLElement>(`[data-tb-root="${uid}"]`));
  const withFlip = (fn: () => void, extra: { dropId?: string | null; from?: DOMRect | null; enter?: string | null } = {}) => {
    pending.current = { before: taskBoardRects(board()), ...extra };
    fn();
  };
  const focusCard = (id: string | null) => {
    if (!id) return;
    focusReq.current = `[data-tb-card="${CSS.escape(id)}"]`;
  };
  const focusSel = (sel: string) => {
    focusReq.current = sel;
  };

  useIsomorphicLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (pending.current) {
      const p = pending.current;
      pending.current = null;
      taskBoardFlip(root, p.before, { dropId: p.dropId ?? null, from: p.from ?? null, land: look === 'ink' ? 'pill' : 'tilt', enter: p.enter ?? null });
    }
    if (draftAnim.current) {
      taskBoardDraftIn(root.querySelector<HTMLElement>('[data-tb-draft]'), draftAnim.current.from);
      draftAnim.current = null;
    }
    if (addedAnim.current) {
      taskBoardAddedFrom(root.querySelector<HTMLElement>(`[data-tb-card="${CSS.escape(addedAnim.current.id)}"]`), addedAnim.current.top);
      addedAnim.current = null;
    }
    if (focusReq.current) {
      const el = root.querySelector<HTMLElement>(focusReq.current);
      focusReq.current = null;
      if (el) {
        el.focus({ preventScroll: false });
        if (el instanceof HTMLTextAreaElement) el.setSelectionRange(el.value.length, el.value.length);
      }
    }
    placeThumbs(root);
    motion.current?.update();
  });


  /* narrow board, motion, pointer drag */
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ro =
      typeof ResizeObserver === 'function'
        ? new ResizeObserver(() => {
            model.setCompact(root.getBoundingClientRect().width < NARROW);
            placeThumbs(root);
          })
        : null;
    ro?.observe(root);
    model.setCompact(root.getBoundingClientRect().width < NARROW && root.getBoundingClientRect().width > 0);
    motion.current = createTaskBoardMotion(root);
    return () => {
      ro?.disconnect();
      motion.current?.destroy();
      motion.current = null;
    };
  }, [model]);

  const dragRef = useRef<TaskBoardDrag | null>(null);
  const dragOptions = () => ({
    classes: {
      ...kanbanCardDragClasses,
      ...kanbanColumnDragClasses,
      layer: clsx(styles.board, styles[look], styles.layer, kanbanCardDragClasses.layer),
      ...(look === 'ink'
        ? {
            pill: { root: styles.pillGhost!, card: styles.pillCard!, label: styles.pillLabel!, on: styles.pillOn!, id: styles.pillId! },
            slot: styles.slot!,
          }
        : {}),
    },
    ...(look === 'ink'
      ? {
          slotLabel: (col: string) => t('data.taskBoard.dropIn', { column: model.columnName(col) }),
          pillText: (id: string) => ({ id: `#${model.state.tasks[id]?.number ?? ''}`, title: model.state.tasks[id]?.title ?? '' }),
        }
      : {}),
    isCompact: () => model.compact,
    canStart: () => !model.lifted,
    onStart: (id: string) => {
      setMenu(null);
      announce(t('data.taskBoard.grabbed', { title: model.state.tasks[id]?.title ?? '' }));
    },
    onDrop: (id: string, col: string, nb: { next: string | null; prev: string | null }, viaSwitch: boolean, ghost: DOMRect) => {
      withFlip(() => model.drop(id, col, nb, mode, viaSwitch), {
        dropId: viaSwitch ? null : id,
        from: viaSwitch ? null : ghost,
        enter: viaSwitch && !model.compact ? id : null,
      });
    },
    onCancel: (id: string) => {
      const task = model.state.tasks[id];
      announce(task ? t('data.taskBoard.stays', { title: task.title, position: model.position(id) }) : t('data.taskBoard.dropCancelled'));
    },
  });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    dragRef.current = attachTaskBoardDrag(root, dragOptions());
    return () => {
      dragRef.current?.destroy();
      dragRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, look]);
  useEffect(() => {
    dragRef.current?.update(dragOptions());
  });

  /* ── menus: one open at a time ── */
  const menuProps = (key: string) => ({ open: menu === key, onOpenChange: (o: boolean) => setMenu(o ? key : null) });
  const toggleMenu = (key: string) => setMenu((m) => (m === key ? null : key));

  /* ── keyboard on a card ── */
  const onCardKeyDown = (e: KeyboardEvent<HTMLElement>, id: string) => {
    if (e.target !== e.currentTarget) return;
    const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    if (model.lifted === id) {
      if (arrows.includes(e.key)) {
        e.preventDefault();
        withFlip(() => model.liftMove(e.key, mode));
        focusCard(id);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        model.dropLifted();
        focusCard(id);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        withFlip(() => model.cancelLift(mode));
        focusCard(id);
      } else if (e.key === 'Tab') e.preventDefault();
      return;
    }
    if ([...arrows, 'Home', 'End'].includes(e.key)) {
      e.preventDefault();
      const to = model.navigate(id, e.key, mode);
      if (to) {
        model.setFocus(to);
        model.touch();
        focusCard(to);
      }
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      model.lift(id);
      focusCard(id);
    } else if ((e.key === 'F10' && e.shiftKey) || e.key === 'ContextMenu') {
      e.preventDefault();
      setCardItems(cardMenu(id, model.columnOf(id)));
      setMenu(`card:${id}`);
    }
  };
  const onCardBlur = (e: FocusEvent<HTMLElement>, id: string) => {
    if (model.lifted !== id) return;
    if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget as Node)) return;
    setTimeout(() => {
      if (model.lifted === id && (document.activeElement as HTMLElement | null)?.dataset?.tbCard !== id) model.releaseLift();
    }, 0);
  };

  /* ── the draft ── */
  const openDraft = (col: string, at: 'top' | 'end', from: 'head' | 'row' | 'new', el?: HTMLElement | null) => {
    setMenu(null);
    const fromH = from === 'row' && el ? el.getBoundingClientRect().height : 0;
    if (model.openDraft(col, at, from, mode)) draftAnim.current = { from: fromH };
    focusSel('[data-tb-draft-title]');
  };
  const closing = useRef(false);
  const closeDraft = (refocus = true) => {
    const d = model.draft;
    if (!d || closing.current) return;
    setMenu(null);
    closing.current = true;
    const el = rootRef.current?.querySelector<HTMLElement>('[data-tb-draft]') ?? null;
    void taskBoardDraftOut(el, d.at === 'end' ? 34 : 0).then(() => {
      closing.current = false;
      if (model.draft !== d) return;
      model.closeDraft(true);
      if (!refocus) return;
      focusSel(
        d.from === 'new' ? '[data-tb-new]' : d.from === 'head' ? `[data-tb-add="${CSS.escape(d.column)}"]` : `[data-tb-addrow="${CSS.escape(d.column)}"]`,
      );
    });
  };
  const addFromDraft = (keep: boolean) => {
    const el = rootRef.current?.querySelector<HTMLElement>('[data-tb-draft]');
    const top = el?.getBoundingClientRect().top ?? 0;
    const before = taskBoardRects(rootRef.current);
    const id = model.addFromDraft(keep);
    if (!id) {
      focusSel('[data-tb-draft-title]');
      return;
    }
    pending.current = { before };
    addedAnim.current = { id, top };
    if (keep) focusSel('[data-tb-draft-title]');
    else focusCard(id);
  };
  const onDraftKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('[role="menu"]')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeDraft();
    } else if (e.key === 'Enter' && !e.shiftKey && (e.target as HTMLElement).matches('[data-tb-draft-title]')) {
      e.preventDefault();
      if (!e.nativeEvent.isComposing) addFromDraft(e.metaKey || e.ctrlKey);
    }
  };
  const onDraftBlur = (e: FocusEvent<HTMLElement>) => {
    if (e.relatedTarget && e.currentTarget.contains(e.relatedTarget as Node)) return;
    setTimeout(() => {
      const d = model.draft;
      if (!d || closing.current) return;
      const a = document.activeElement;
      if (menu || (a && (a.closest('[data-tb-draft]') || a.closest('[role="menu"]')))) return;
      if (!d.title.trim()) closeDraft(false);
    }, 0);
  };

  /* ── helpers ── */
  const total = Object.keys(S.tasks).length;
  const shown = model.shownTotal().shown;
  const filtering = model.filtering();
  const MAC = typeof navigator !== 'undefined' && /Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent);
  const MOD = MAC ? '⌘' : 'Ctrl ';
  const prLabel = (p: TaskBoardPriority) =>
    t(p === 'urgent' ? 'data.taskBoard.priorityUrgent' : p === 'high' ? 'data.taskBoard.priorityHigh' : p === 'medium' ? 'data.taskBoard.priorityMedium' : 'data.taskBoard.priorityLow');
  const personLabel = (p: TaskBoardPerson) => (p.id === model.me ? t('data.taskBoard.you', { name: p.name }) : p.name);
  const facesLabel = (ids: string[]) => (ids.length ? t('data.taskBoard.assignedTo', { names: model.names(ids) }) : t('data.taskBoard.unassigned'));
  const dueChoices = taskBoardDueChoices(model.today, t, model.locale);
  const say = announce;

  const columnSwitch = (col: string, el?: HTMLElement | null) => {
    if (model.compact) {
      model.setActive(col);
      focusSel(`[data-tb-colsel="${CSS.escape(col)}"]`);
      const n = model.visible(col).length;
      say(`${model.columnName(col)}, ${t(n === 1 ? 'data.taskBoard.tasksOne' : 'data.taskBoard.tasksMany', { count: n })}.`);
      return;
    }
    model.setActive(col);
    const ce = rootRef.current?.querySelector<HTMLElement>(`[data-tb-col="${CSS.escape(col)}"]`);
    if (ce && styles.colFlash) {
      ce.classList.remove(styles.colFlash);
      void ce.offsetWidth;
      ce.classList.add(styles.colFlash);
    }
    if (el && styles.flash) {
      el.classList.remove(styles.flash);
      void el.offsetWidth;
      el.classList.add(styles.flash);
    }
    const first = model.visible(col)[0];
    if (first) {
      model.setFocus(first);
      focusCard(first);
    }
  };

  /* ── a card ── */
  const renderCard = (id: string) => {
    const task = S.tasks[id]!;
    const col = model.columnOf(id);
    const done = model.status(col) === 'done';
    const lifted = S.lifted === id;
    const tab = S.focus === id ? 0 : -1;
    const sub = task.subtasks && task.subtasks.total ? task.subtasks : null;
    const who = task.assignees ?? [];
    const mine = !!model.me && who.includes(model.me);
    const titleId = `${uid}-${id}-t`;
    const dot = (k: string) => <i key={k} className={styles.dot} aria-hidden="true" />;

    const metaBits: ReactNode[] = [];
    if (done)
      metaBits.push(
        <StatusIcon key="ok" status="done" className={styles.okCheck} aria-hidden="true" />,
        <span key="id" className={styles.cid}>#{task.number}</span>,
      );
    else {
      metaBits.push(<span key="id" className={styles.cid}>#{task.number}</span>);
      if (task.priority)
        metaBits.push(
          <span key="pr" className={clsx(styles.pr, priorityClass(task.priority))} role="img" aria-label={t('data.taskBoard.priorityLabel', { priority: prLabel(task.priority) })}>
            <PriorityBars priority={task.priority} />
          </span>,
        );
    }
    if (look === 'ink' && task.tag && !done) metaBits.push(<span key="tag" className={styles.metaTag}>{task.tag}</span>);
    if (done) {
      if (task.doneOn) metaBits.push(<span key="due" className={styles.due}>{taskBoardDoneLabel(task.doneOn, model.today, t, model.locale)}</span>);
    } else if (task.due) {
      const d = taskBoardDue(task.due, model.today, t, model.locale);
      metaBits.push(
        <span key="due" className={clsx(styles.due, d.tone === 'late' && styles.dueLate, d.tone === 'soon' && styles.dueSoon)}>
          <span aria-hidden="true">{d.text}</span>
          <VisuallyHidden>{d.label}</VisuallyHidden>
        </span>,
      );
    }
    const meta = (
      <span className={styles.meta}>
        {metaBits.flatMap((b, i) => (i ? [dot(`d${i}`), b] : [b]))}
      </span>
    );
    const faces = (
      <Faces
        people={who.map((w) => model.person(w))}
        size={done || look !== 'refined' ? 20 : 24}
        spread
        label={facesLabel(who)}
        icon={icon(iconFeedUser, 13)}
        pop={lastPop?.id === id ? lastPop.person : null}
      />
    );
    const fraction = sub && !done && (
      <span className={styles.fraction}>
        <Tick id={`${id}-s`}>{sub.done}</Tick>
        <Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" className={styles.of}>/{sub.total}</Text>
        <VisuallyHidden> {t('data.taskBoard.subtasks')}</VisuallyHidden>
      </span>
    );
    const counts = (withLinks: boolean) =>
      done || !(task.comments || (withLinks && task.links)) ? null : (
        <span className={styles.counts}>
          {!!task.comments && (
            <span className={styles.ct}>
              {icon(iconKanbanChatSm, 14)}
              <Tick id={`${id}-c`}>{task.comments}</Tick>
              <VisuallyHidden> {t('data.taskBoard.comments')}</VisuallyHidden>
            </span>
          )}
          {withLinks && !!task.links && (
            <span className={styles.ct}>
              {icon(iconKanbanLinkSm, 14)}
              <Tick id={`${id}-l`}>{task.links}</Tick>
              <VisuallyHidden> {t('data.taskBoard.links')}</VisuallyHidden>
            </span>
          )}
        </span>
      );
    const tags =
      (task.tag || task.kind) && !done ? (
        <span className={styles.tags}>
          {task.tag && (
            <Badge appearance="plain" type="withDot" size="xs" intent="neutral" dotColor="neutral" label={task.tag} />
          )}
          {task.kind && (
            <Badge
              appearance="plain"
              type="withDot"
              size="xs"
              intent="neutral"
              dotColor={task.kind.toLowerCase() === 'bug' ? 'black' : 'neutral'}
              label={task.kind}
            />
          )}
        </span>
      ) : null;
    const why =
      task.blocked && !done ? (
        <p className={styles.why}>
          <Text as="span" size="inherit" weight="semiBold" leading="inherit" tone="inherit" family="inherit" className={styles.blk}>
            {icon(iconShield, 13)}
            {t('data.taskBoard.blocked')}
          </Text>
          <span>{task.blocked}</span>
        </p>
      ) : null;
    const edge =
      sub && !done && look !== 'ink' ? (
        <span className={styles.edge} data-tb-pg={id}>
          {Array.from({ length: sub.total }, (_, i) => (
            <i key={i} {...(i < sub.done ? { 'data-on': '' } : {})} />
          ))}
        </span>
      ) : null;
    const cover = task.cover ? <Image src={task.cover.src} alt={task.cover.alt ?? ''} draggable={false} loading="eager" /> : null;
    const quick = (
      <>
        {model.me && (
          <IconButton
            shape="round"
            size={24}
            icon={mine ? iconUserCheck : iconUserAdd}
            data-kanban-optional=""
            aria-pressed={mine}
            aria-label={t('data.taskBoard.assignMe')}
            tabIndex={tab}
            onClick={() => {
              toggleMe(id);
            }}
          />
        )}
        <span className={styles.quickSlot} data-kanban-optional="">
          <TaskBoardMenu
            {...menuProps(`due:${id}`)}
            label={t('data.taskBoard.dueDateFor', { title: task.title })}
            heading={t('data.taskBoard.due')}
            align="end"
            items={[
              ...dueChoices.map((c) => ({
                key: c.value,
                label: c.label,
                leading: icon(iconCalendar03),
                selected: task.due === c.value,
                onSelect: () => model.setDue(id, c.value),
              })),
              { key: 'none', label: t('data.taskBoard.noDate'), leading: icon(iconCloseSmall), onSelect: () => model.setDue(id, null) },
            ]}
            trigger={
              <IconButton
                shape="round"
                size={24}
                icon={iconCalendar03}
                data-kanban-optional=""
                aria-label={t('data.taskBoard.dueDate')}
                tabIndex={tab}
                onClick={() => toggleMenu(`due:${id}`)}
              />
            }
          />
        </span>
        <TaskBoardMenu
          {...menuProps(`card:${id}`)}
          label={t('data.taskBoard.actionsFor', { title: task.title })}
          heading={`#${task.number ?? ''}`}
          align="end"
          items={menu === `card:${id}` ? cardItems : []}
          trigger={
            <IconButton
              shape="round"
              size={24}
              icon={iconMoreHorizontal}
              aria-label={t('data.taskBoard.actionsFor', { title: task.title })}
              tabIndex={tab}
              onClick={() => {
                setCardItems(cardMenu(id, col));
                toggleMenu(`card:${id}`);
              }}
            />
          }
        />
      </>
    );

    let body: ReactNode;
    if (look === 'pipeline')
      body = (
        <div className={styles.body}>
          <div className={styles.meta1}>
            {meta}
            <span className={styles.metaEnd}>{done ? faces : fraction}</span>
          </div>
          <div className={styles.mid}>
            <p className={styles.title} id={titleId}>{task.title}</p>
            {task.cover && <Image className={styles.thumbImg} src={task.cover.src} alt="" draggable={false} loading="eager" />}
          </div>
          {why}
          {!done && (
            <div className={styles.foot}>
              {tags}
              <span className={styles.footEnd}>
                {counts(false)}
                {faces}
              </span>
            </div>
          )}
        </div>
      );
    else if (look === 'ink')
      body = (
        <div className={styles.body}>
          <div className={styles.meta1}>
            {meta}
            {done && <span className={styles.metaEnd}>{faces}</span>}
          </div>
          <p className={styles.title} id={titleId}>{task.title}</p>
          {why ?? (task.description && !done ? <p className={styles.desc}>{task.description}</p> : null)}
          {!done && (
            <div className={styles.foot}>
              {sub && <SubtaskRing id={id} done={sub.done} total={sub.total} srLabel={t('data.taskBoard.subtasks')} />}
              {counts(true)}
              <span className={styles.footEnd}>{faces}</span>
            </div>
          )}
        </div>
      );
    else
      body = (
        <div className={styles.body}>
          <div className={styles.meta1}>
            {meta}
            <span className={styles.metaEnd}>{done ? faces : counts(true)}</span>
          </div>
          <p className={styles.title} id={titleId}>{task.title}</p>
          {why}
          {!done && (
            <div className={styles.foot}>
              {tags}
              <span className={styles.footEnd}>
                {fraction}
                {faces}
              </span>
            </div>
          )}
        </div>
      );

    return (
      // The card is the focus stop of the APG drag-and-drop keyboard model (Space lifts, arrows move).
      <KanbanCard
        key={id}
        cardId={id}
        className={styles.card}
        surface={look === 'ink' ? 'tinted' : 'raised'}
        lifted={lifted}
        quiet={done}
        blocked={!!task.blocked && !done}
        cover={look !== 'pipeline' ? cover : null}
        actions={quick}
        actionsLabel={t('data.taskBoard.quickActions', { number: task.number ?? '' })}
        edge={edge}
        data-avatar-spread=""
        role="listitem"
        tabIndex={tab}
        aria-labelledby={titleId}
        aria-describedby={`${uid}-help`}
        onKeyDown={(e) => onCardKeyDown(e, id)}
        onFocus={(e) => {
          if (e.target === e.currentTarget && S.focus !== id) model.setFocus(id);
        }}
        onBlur={(e) => onCardBlur(e, id)}
        onClick={(e) => {
          if (!(e.target as HTMLElement).closest('button') && S.focus !== id) model.setFocus(id);
        }}
      >
        {body}
      </KanbanCard>
    );
  };

  const toggleMe = (id: string) => {
    const was = (S.tasks[id]?.assignees ?? []).includes(model.me ?? '');
    setLastPop(was || !model.me ? null : { id, person: model.me });
    model.toggleMe(id);
  };
  const cardMenu = (id: string, col: string): TaskBoardMenuItem[] => {
    const task = S.tasks[id]!;
    const mine = !!model.me && (task.assignees ?? []).includes(model.me);
    const items: TaskBoardMenuItem[] = model.columns
      .filter((c) => c.id !== col)
      .map((c) => ({
        key: `to-${c.id}`,
        label: t('data.taskBoard.moveTo', { column: c.name }),
        leading: <StatusGlyph status={model.status(c.id)} />,
        onSelect: () => {
          withFlip(() => model.moveToColumn(id, c.id, mode));
          focusCard(id);
          return false;
        },
      }));
    items.push(
      { key: 'sep1', kind: 'separator' },
      {
        key: 'top',
        label: t('data.taskBoard.moveTop'),
        leading: icon(iconArrowUp),
        onSelect: () => {
          withFlip(() => model.moveToEdge(id, 'top'));
          focusCard(id);
          return false;
        },
      },
      {
        key: 'bottom',
        label: t('data.taskBoard.moveBottom'),
        leading: icon(iconArrowDown),
        onSelect: () => {
          withFlip(() => model.moveToEdge(id, 'bottom'));
          focusCard(id);
          return false;
        },
      },
    );
    if (model.me)
      items.push(
        { key: 'sep2', kind: 'separator' },
        {
          key: 'me',
          label: t(mine ? 'data.taskBoard.unassignMe' : 'data.taskBoard.assignMe'),
          leading: icon(mine ? iconUserCheck : iconUserAdd),
          onSelect: () => {
            toggleMe(id);
            focusCard(id);
            return false;
          },
        },
      );
    if (task.subtasks && task.subtasks.done < task.subtasks.total && model.status(col) !== 'done')
      items.push({
        key: 'sub',
        label: t('data.taskBoard.completeNext'),
        leading: icon(iconCheckStraight),
        onSelect: () => {
          model.completeSubtask(id);
          focusCard(id);
          return false;
        },
      });
    return items;
  };

  /* ── the draft card ── */
  const renderDraft = (col: TaskBoardColumn) => {
    const d = S.draft!;
    const has = !!d.title.trim();
    const helpId = `${uid}-draft-k`;
    const pick = (k: 'pri' | 'who' | 'due' | 'tag'): { html: ReactNode; label: string; set: boolean; title: string } => {
      if (k === 'pri')
        return {
          html: d.priority ? (
            <span className={clsx(styles.pr, priorityClass(d.priority))}>
              <PriorityBars priority={d.priority} />
            </span>
          ) : (
            <PriorityBars priority={null} />
          ),
          label: t('data.taskBoard.priorityFor', { value: d.priority ? prLabel(d.priority) : t('data.taskBoard.none') }),
          set: !!d.priority,
          title: t('data.taskBoard.priority'),
        };
      if (k === 'who')
        return {
          html: d.assignees.length ? (
            <AvatarGroup
              className={styles.faces}
              variant="tight"
              size={20}
              overlap={5}
              max={3}
              showMore={false}
              avatars={d.assignees.flatMap((w): AvatarGroupItem[] => {
                const p = model.person(w);
                return p ? [{ ...faceProps(p), id: w }] : [];
              })}
              aria-hidden="true"
            />
          ) : (
            <span className={styles.nobody}>{icon(iconFeedUser, 11)}</span>
          ),
          label: d.assignees.length ? t('data.taskBoard.assigneeFor', { value: model.names(d.assignees) }) : t('data.taskBoard.assigneeFor', { value: t('data.taskBoard.none') }),
          set: d.assignees.length > 0,
          title: t('data.taskBoard.assignee'),
        };
      if (k === 'due') {
        const label = d.due ? (dueChoices.find((c) => c.value === d.due)?.label ?? d.due) : t('data.taskBoard.noDate');
        return { html: label, label: t('data.taskBoard.dueFor', { value: d.due ? label : t('data.taskBoard.none') }), set: !!d.due, title: t('data.taskBoard.dueDate') };
      }
      return {
        html: d.tag ?? t('data.taskBoard.noTag'),
        label: t('data.taskBoard.tagFor', { value: d.tag ?? t('data.taskBoard.none') }),
        set: !!d.tag,
        title: t('data.taskBoard.tag'),
      };
    };
    const items = (k: 'pri' | 'who' | 'due' | 'tag'): { label: string; heading: string; items: TaskBoardMenuItem[] } => {
      const back = () => {
        focusSel(`[data-tb-picker="${k}"]`);
        return false as const;
      };
      if (k === 'pri')
        return {
          label: t('data.taskBoard.priorityNew'),
          heading: t('data.taskBoard.priority'),
          items: [
            ...TASK_BOARD_PRIORITIES.map((p) => ({
              key: p,
              label: prLabel(p),
              leading: <span className={clsx(styles.pr, priorityClass(p))}><PriorityBars priority={p} /></span>,
              selected: d.priority === p,
              onSelect: () => {
                model.editDraft({ priority: p });
                return back();
              },
            })),
            {
              key: 'none',
              label: t('data.taskBoard.noPriority'),
              leading: <PriorityBars priority={null} />,
              selected: !d.priority,
              onSelect: () => {
                model.editDraft({ priority: null });
                return back();
              },
            },
          ],
        };
      if (k === 'due')
        return {
          label: t('data.taskBoard.dueDateNew'),
          heading: t('data.taskBoard.due'),
          items: [
            ...dueChoices.map((c) => ({
              key: c.value,
              label: c.label,
              leading: icon(iconCalendar03),
              selected: d.due === c.value,
              onSelect: () => {
                model.editDraft({ due: c.value });
                return back();
              },
            })),
            {
              key: 'none',
              label: t('data.taskBoard.noDate'),
              leading: icon(iconCloseSmall),
              selected: !d.due,
              onSelect: () => {
                model.editDraft({ due: null });
                return back();
              },
            },
          ],
        };
      if (k === 'tag')
        return {
          label: t('data.taskBoard.tagNew'),
          heading: t('data.taskBoard.tag'),
          items: [
            ...model.tags.map((g) => ({
              key: g,
              label: g,
              leading: icon(iconTag),
              selected: d.tag === g,
              onSelect: () => {
                model.editDraft({ tag: g });
                return back();
              },
            })),
            {
              key: 'none',
              label: t('data.taskBoard.noTag'),
              leading: icon(iconCloseSmall),
              selected: !d.tag,
              onSelect: () => {
                model.editDraft({ tag: null });
                return back();
              },
            },
          ],
        };
      return {
        label: t('data.taskBoard.assigneesNew'),
        heading: t('data.taskBoard.assignee'),
        items: model.people.map((p) => ({
          key: p.id,
          label: personLabel(p),
          leading: <Face person={p} size={20} />,
          checkbox: true,
          checked: d.assignees.includes(p.id),
          onSelect: () => model.toggleDraftAssignee(p.id),
        })),
      };
    };
    const picker = (k: 'pri' | 'who' | 'due' | 'tag') => {
      const p = pick(k);
      const m = items(k);
      return (
        <TaskBoardMenu
          key={k}
          {...menuProps(`draft:${k}`)}
          label={m.label}
          heading={m.heading}
          items={m.items}
          trigger={
            <FlatButton
              pill
              variant="tertiary"
              intent="neutral"
              size="2xs"
              leftIcon={false}
              rightIcon={false}
              className={clsx(styles.picker, (k === 'pri' || k === 'who') && styles.pickerTight)}
              data-tb-picker={k}
              aria-label={p.label}
              title={p.title}
              onClick={() => toggleMenu(`draft:${k}`)}
            >
              {p.html}
            </FlatButton>
          }
        />
      );
    };
    return (
      // Enter / Escape from anywhere in the draft card, and a click on its empty space puts the caret in the title.
      <KanbanCard
        draft
        surface={look === 'ink' ? 'tinted' : 'raised'}
        className={clsx(styles.card, styles.draft, has && styles.draftHas)}
        data-tb-draft={col.id}
        role="group"
        aria-label={t('data.taskBoard.draftLabel', { column: col.name })}
        onKeyDown={onDraftKeyDown}
        onBlur={onDraftBlur}
        onClick={(e) => {
          const el = e.target as HTMLElement;
          if (!el.closest('button, textarea, [role="menu"]')) rootRef.current?.querySelector<HTMLTextAreaElement>('[data-tb-draft-title]')?.focus();
        }}
      >
        <div className={styles.body}>
          <BareTextArea
            className={styles.draftTitle}
            inheritFont
            inheritColor
            data-tb-draft-title=""
            minRows={1}
            placeholder={t('data.taskBoard.taskTitle')}
            aria-label={t('data.taskBoard.taskTitle')}
            aria-describedby={helpId}
            autoComplete="off"
            spellCheck
            value={d.title}
            onValueChange={(v) => model.editDraft({ title: v })}
          />
          <div className={styles.pickers} data-tb-draft-row="">
            {(['pri', 'who', 'due', 'tag'] as const).flatMap((k, i) => (i ? [<i key={`d${k}`} className={styles.dot} aria-hidden="true" />, picker(k)] : [picker(k)]))}
          </div>
          <div className={styles.draftActions} data-tb-draft-row="">
            <span className={styles.draftTip} aria-hidden="true">
              <KbdKey size="xs" label={`${MOD}↵`} className={styles.key} />
              {t('data.taskBoard.addAnother')}
            </span>
            <KbdKey interactive label={t('data.taskBoard.keyEsc')} aria-label={t('data.taskBoard.closeDraft')} aria-keyshortcuts="Escape" onClick={() => closeDraft()} />
            <FlatButton
              variant="primary"
              intent="neutral"
              size="2xs"
              pill
              leftIcon={false}
              rightIcon={false}
              className={styles.addButton}
              aria-disabled={!has || undefined}
              aria-keyshortcuts="Enter"
              aria-label={t('data.taskBoard.addTask')}
              onClick={() => addFromDraft(false)}
            >
              <span aria-hidden="true">↵</span> {t('data.taskBoard.add')}
            </FlatButton>
          </div>
          <VisuallyHidden as="p" id={helpId}>
            {t('data.taskBoard.draftHelp', { mod: MAC ? 'Command' : 'Control' })}
          </VisuallyHidden>
        </div>
      </KanbanCard>
    );
  };

  /* ── a column ── */
  const countText = (c: TaskBoardColumn) => {
    const { shown: v, total: n } = model.count(c.id);
    if (look === 'pipeline' && c.limit) {
      if (v === n)
        return (
          <>
            <Tick id={`n-${c.id}`}>{n}</Tick>
            <Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" className={styles.of}>/{c.limit}</Text>
          </>
        );
      return <Tick id={`n-${c.id}`}>{t('data.taskBoard.countOf', { shown: v, total: n })}</Tick>;
    }
    if (v === n) return <Tick id={`n-${c.id}`}>{n}</Tick>;
    return (
      <>
        <Tick id={`n-${c.id}`}>{v}</Tick>
        <Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" className={styles.of}>/{n}</Text>
      </>
    );
  };
  const renderColumn = (c: TaskBoardColumn) => {
    const v = model.visible(c.id);
    const status = model.status(c.id);
    const hidden = S.order[c.id]?.length ?? 0;
    const folded = look === 'ink' && model.compact && S.collapsed.includes(c.id);
    const over = look === 'pipeline' ? model.overLimit(c.id) : 0;
    const headId = `${uid}-h-${c.id}`;
    const draftHere = S.draft && S.draft.column === c.id ? S.draft : null;
    // the count badge remounts to replay its bump when a card arrives or leaves
    const runs = model.countChanges(c.id);
    const bump = runs ? styles.bump : undefined;
    const addTop = (
      <IconButton
        shape="round"
        size={28}
        icon={iconAccordionPlus}
        data-tb-add={c.id}
        aria-label={t('data.taskBoard.addTaskTop', { column: c.name })}
        onClick={(e) => openDraft(c.id, 'top', 'head', e.currentTarget)}
      />
    );
    const columnCount = model.count(c.id);
    const showAll = (
      <FlatButton
        pill
        variant="tertiary"
        intent="neutral"
        size="2xs"
        leftIcon={false}
        rightIcon={false}
        onClick={() => {
          model.clearFilters();
          setQuery('');
        }}
      >
        {t('data.taskBoard.showAll')}
      </FlatButton>
    );
    return (
      <KanbanColumn
        key={c.id}
        columnId={c.id}
        look={look === 'pipeline' ? 'outlined' : look === 'ink' ? 'divided' : 'plain'}
        className={clsx(styles.col, c.id === S.active && styles.colOn, over > 0 && styles.overLimit, folded && styles.folded)}
        {...(folded ? { 'data-tb-drop': c.id } : {})}
        title={c.name}
        titleId={headId}
        headingLevel={4}
        headerClassName={look === 'ink' ? styles.ikHeadCol : styles.colHead}
        glyph={look === 'ink' ? null : <StatusGlyph status={status} />}
        count={
          look === 'ink' ? (
            <>
              <span key={`n${runs}`} className={clsx(styles.ikN, bump)}>
                {countText(c)}
              </span>
              <DisclosureRow
                className={styles.fold}
                size="md"
                inline
                markPosition="start"
                title={c.name}
                meta={countText(c)}
                open={!folded}
                onOpenChange={() => model.toggleCollapsed(c.id)}
              />
            </>
          ) : (
            <span
              key={`n${runs}`}
              className={clsx(styles.count, bump)}
              {...(look === 'pipeline' && c.limit
                ? {
                    'aria-label': t(over ? 'data.taskBoard.columnTasksOver' : 'data.taskBoard.columnTasksLimit', {
                      column: c.name,
                      count: columnCount.shown,
                      limit: c.limit,
                    }),
                    role: 'img',
                  }
                : {})}
            >
              {countText(c)}
            </span>
          )
        }
        headerEnd={addTop}
        summary={
          over > 0 && (
            <p className={styles.limitLine}>
              <i />
              {t('data.taskBoard.overLimitBy', { count: over })}
            </p>
          )
        }
        top={draftHere?.at === 'top' && renderDraft(c)}
        status={status}
        listLabel={c.name}
        listClassName={styles.list}
        empty={v.length ? null : filtering && hidden ? t('data.taskBoard.hidden', { count: hidden }) : t('data.taskBoard.noTasks')}
        emptyAction={!v.length && filtering && hidden ? showAll : null}
        footer={
          draftHere?.at === 'end' ? (
            renderDraft(c)
          ) : (
            <KanbanAddRow className={styles.addRow} columnId={c.id} label={t('data.taskBoard.addTask')} onClick={(e) => openDraft(c.id, 'end', 'row', e.currentTarget)} />
          )
        }
      >
        {v.map(renderCard)}
      </KanbanColumn>
    );
  };

  const cols = (
    <div className={styles.cols} style={{ '--tb-cols': model.columns.length } as CSSProperties}>
      {model.columns.map(renderColumn)}
    </div>
  );

  /* ── filters ── */
  const [query, setQuery] = useState(S.filters.query);
  const queryTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const filterMenu = (k: 'priorities' | 'assignees' | 'tags') => {
    const list = S.filters[k] as string[];
    const counter = (v: string) =>
      Object.values(S.tasks).filter((x) => (k === 'assignees' ? (x.assignees ?? []).includes(v) : k === 'tags' ? x.tag === v : x.priority === v)).length;
    const opts: { v: string; label: string; leading?: ReactNode }[] =
      k === 'priorities'
        ? TASK_BOARD_PRIORITIES.map((p) => ({ v: p, label: prLabel(p), leading: <span className={clsx(styles.pr, priorityClass(p))}><PriorityBars priority={p} /></span> }))
        : k === 'assignees'
          ? model.people.map((p) => ({ v: p.id, label: personLabel(p), leading: <Face person={p} size={20} /> }))
          : model.tags.map((g) => ({ v: g, label: g }));
    const name = t(k === 'priorities' ? 'data.taskBoard.priority' : k === 'assignees' ? 'data.taskBoard.assignee' : 'data.taskBoard.tag');
    const n = list.length;
    return (
      <TaskBoardMenu
        {...menuProps(`filter:${k}`)}
        label={t(k === 'priorities' ? 'data.taskBoard.filterPriority' : k === 'assignees' ? 'data.taskBoard.filterAssignee' : 'data.taskBoard.filterTag')}
        items={opts.map((o) => ({
          key: o.v,
          label: o.label,
          leading: o.leading,
          trailing: <span className={styles.menuCount}>{counter(o.v)}</span>,
          checkbox: true,
          checked: list.includes(o.v),
          onSelect: () => {
            model.toggleFilter(k, o.v);
            model.announceShown();
          },
        }))}
        trigger={
          <FlatButton
            pill
            variant="tertiary"
            intent="neutral"
            size="xs"
            leftIcon={false}
            rightIcon={false}
            swapLeftIcon={
              k === 'priorities' ? (
                <PriorityBars priority="medium" className={styles.filterIcon} />
              ) : (
                <IconBase icon={k === 'assignees' ? iconFeedUser : iconTag} size={16} strokeWidth={1.6} className={styles.filterIcon} />
              )
            }
            swapRightIcon={<IconBase icon={iconChevronDown} size={14} strokeWidth={1.6} className={styles.filterChevron} />}
            className={clsx(styles.filterButton, n > 0 && styles.filterOn)}
            aria-label={n ? t('data.taskBoard.selected', { label: name, count: n }) : name}
            onClick={() => toggleMenu(`filter:${k}`)}
          >
            {name}
            {n > 0 && (
              <Badge key={n} size="2xs" pill intent="black" appearance="fill" type="numberOnly" label={n} className={styles.filterCount} />
            )}
          </FlatButton>
        }
      />
    );
  };

  const hint = S.lifted ? (
    <div className={styles.hintWrap}>
      <div className={styles.hint} aria-hidden="true">
        <span>
          <KbdKey size="xs" label="←" className={styles.key} />
          <KbdKey size="xs" label="→" className={styles.key} /> {t('data.taskBoard.hintColumn')}
        </span>
        <span>
          <KbdKey size="xs" label="↑" className={styles.key} />
          <KbdKey size="xs" label="↓" className={styles.key} /> {t('data.taskBoard.hintReorder')}
        </span>
        <span>
          <KbdKey size="xs" label={t('data.taskBoard.keySpace')} className={styles.key} /> {t('data.taskBoard.hintDrop')}
        </span>
        <span>
          <KbdKey size="xs" label={t('data.taskBoard.keyEsc')} className={styles.key} /> {t('data.taskBoard.hintCancel')}
        </span>
      </div>
    </div>
  ) : null;

  const teamIds = model.people.map((p) => p.id);
  const firstCol = model.columns[0]?.id ?? '';
  const totalLabel = shown === total ? String(total) : t('data.taskBoard.shownOf', { shown, total });

  let shell: ReactNode;
  if (look === 'refined')
    shell = (
      <div className={styles.frame}>
        <div className={styles.head}>
          <div className={styles.heading}>
            {props.title && <h3>{props.title}</h3>}
            <Badge
              size="2xs"
              pill
              intent="neutral"
              appearance="lighterOutline"
              type="numberOnly"
              role="img"
              aria-label={shown === total ? t(total === 1 ? 'data.taskBoard.tasksOne' : 'data.taskBoard.tasksMany', { count: total }) : totalLabel}
              label={
                shown === total ? (
                  total
                ) : (
                  <>
                    {shown}
                    <Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" className={styles.of}>/{total}</Text>
                  </>
                )
              }
            />
          </div>
          {props.subtitle && <span className={styles.sub}>{props.subtitle}</span>}
          <span className={styles.spacer} />
          {teamIds.length > 0 && (
            <Faces
              people={teamIds.map((id) => model.person(id))}
              max={5}
              size={28}
              label={t('data.taskBoard.team', { names: model.names(teamIds) })}
              className={styles.team}
            />
          )}
          <FlatButton
            variant="primary"
            intent="neutral"
            size="xsm"
            pill
            leftIcon={false}
            rightIcon={false}
            swapLeftIcon={icon(iconAccordionPlus)}
            data-tb-new=""
            onClick={(e) => openDraft(firstCol, 'top', 'new', e.currentTarget)}
          >
            {t('data.taskBoard.newTask')}
          </FlatButton>
        </div>
        <div className={styles.filterBar} role="toolbar" aria-label={t('data.taskBoard.filters')}>
          {filterMenu('priorities')}
          <Divider orientation="vertical" className={styles.vsep} />
          {filterMenu('assignees')}
          <Divider orientation="vertical" className={styles.vsep} />
          {filterMenu('tags')}
          {filtering && (
            <FlatButton
              pill
              variant="tertiary"
              intent="neutral"
              size="xs"
              leftIcon={false}
              rightIcon={false}
              swapLeftIcon={<IconBase icon={iconCloseSmall} size={14} strokeWidth={1.6} />}
              className={styles.clear}
              onClick={() => {
                model.clearFilters();
                focusSel(`.${styles.filterButton}`);
              }}
            >
              {t('data.taskBoard.clear')}
            </FlatButton>
          )}
        </div>
        <SegmentedControl
          fullWidth={false}
          className={styles.switcher}
          aria-label={t('data.taskBoard.column')}
          size="40"
          rounded
          labelWhenSelected
          value={S.active}
          items={model.columns.map((c) => {
            const n = model.visible(c.id).length;
            return {
              value: c.id,
              label: c.name,
              icon: <StatusGlyph status={model.status(c.id)} />,
              count: n,
              'aria-label': t('data.taskBoard.columnTasks', { column: c.name, count: n }),
              dataset: { 'tb-colsel': c.id },
            };
          })}
          onValueChange={(v) => columnSwitch(v)}
        />
        {cols}
      </div>
    );
  else if (look === 'pipeline') {
    const done = model.columns.filter((c) => model.status(c.id) === 'done').reduce((a, c) => a + (S.order[c.id]?.length ?? 0), 0);
    const some = S.filters.assignees.length > 0;
    shell = (
      <div className={styles.surface}>
        <div className={styles.plHead}>
          <div>
            {props.title && <h3>{props.title}</h3>}
            <div className={styles.plSub}>
              {props.subtitle && <>{props.subtitle} · </>}
              <b>{t('data.taskBoard.doneOf', { done, total })}</b> {t('data.taskBoard.doneSuffix')}
            </div>
          </div>
          <span className={styles.spacer} />
          <div className={styles.plFilters}>
            <div className={clsx(styles.people, some && styles.peopleSome)} role="group" aria-label={t('data.taskBoard.filterAssignee')}>
              {model.people.map((p) => (
                <IconButton
                  key={p.id}
                  size={36}
                  shape="round"
                  className={styles.personButton}
                  aria-pressed={S.filters.assignees.includes(p.id)}
                  aria-label={p.name}
                  onClick={() => {
                    model.toggleFilter('assignees', p.id);
                    const sel = model.state.filters.assignees;
                    say(sel.length ? t('data.taskBoard.showingFor', { names: model.names(sel) }) : t('data.taskBoard.showingEveryone'));
                  }}
                >
                  <Face person={p} size={28} />
                </IconButton>
              ))}
            </div>
            <FlatButton
              variant="secondary"
              intent="neutral"
              size="xsm"
              pill
              leftIcon={false}
              rightIcon={false}
              swapLeftIcon={
                <span className={styles.prUrgent} style={{ display: 'contents' }}>
                  <PriorityBars priority="urgent" />
                </span>
              }
              pressed={S.filters.urgentOnly}
              onClick={() => {
                model.setFilters({ urgentOnly: !S.filters.urgentOnly });
                say(t(model.state.filters.urgentOnly ? 'data.taskBoard.showingUrgent' : 'data.taskBoard.showingAll'));
              }}
            >
              {t('data.taskBoard.urgentOnly')}
            </FlatButton>
          </div>
        </div>
        <SegmentedProgress
          appearance="labelled"
          className={styles.meter}
          label={t('data.taskBoard.boardShape')}
          data-tb-meter=""
          highlight={S.active}
          segments={model.columns.map((c) => {
            const { shown: v, total: n } = model.count(c.id);
            const over = model.overLimit(c.id);
            const status = model.status(c.id);
            return {
              key: c.id,
              status: METER_STATUS[status],
              weight: Math.max(n, 0.35),
              color: over > 0 ? METER_OVER : METER_COLOR[status],
              dataset: { 'tb-colsel': c.id, 'tb-over': over > 0 ? 'true' : 'false' },
              description: c.limit
                ? t(over ? 'data.taskBoard.columnTasksOver' : 'data.taskBoard.columnTasksLimit', { column: c.name, count: n, limit: c.limit })
                : t('data.taskBoard.columnTasks', { column: c.name, count: n }),
              caption: (
                <>
                  <StatusGlyph status={status} />
                  <span className={styles.meterName}>{c.name}</span>
                  <b className={styles.meterCount}>
                    {v === n ? (
                      <>
                        {n}
                        {c.limit ? <Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" className={styles.limit}>/{c.limit}</Text> : null}
                      </>
                    ) : c.limit ? (
                      t('data.taskBoard.countOfLimit', { shown: v, total: n, limit: c.limit })
                    ) : (
                      <>
                        {v}
                        <Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" className={styles.limit}>/{n}</Text>
                      </>
                    )}
                  </b>
                </>
              ),
            };
          })}
          onSegmentClick={(col) => columnSwitch(col, rootRef.current?.querySelector<HTMLElement>(`[data-tb-meter] [data-tb-colsel="${CSS.escape(col)}"]`))}
        />
        {cols}
      </div>
    );
  } else
    shell = (
      <div className={styles.surface}>
        <div className={styles.ikHead}>
          <div className={styles.ikTitle}>
            {props.title && <h3>{props.title}</h3>}
            <span className={styles.ikCount}>
              {shown === total
                ? t(total === 1 ? 'data.taskBoard.tasksOne' : 'data.taskBoard.tasksMany', { count: total })
                : t('data.taskBoard.tasksOf', { shown, total })}
            </span>
          </div>
          <span className={styles.spacer} />
          <Input
            size={36}
            pill
            className={styles.field}
            leadingIcon={icon(iconMenuSearch, 15)}
            type="search"
            value={query}
            placeholder={t('data.taskBoard.filterTasks')}
            aria-label={t('data.taskBoard.filterTasksLabel')}
            autoComplete="off"
            onChange={(e) => {
              setQuery(e.target.value);
              model.setFilters({ query: e.target.value.trim() });
              clearTimeout(queryTimer.current);
              queryTimer.current = setTimeout(() => model.announceShown(), 500);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape' && query) {
                e.preventDefault();
                setQuery('');
                model.setFilters({ query: '' });
              }
            }}
          />
          <SegmentedControl
            size="2xs"
            pill
            fullWidth={false}
            aria-label={t('data.taskBoard.show')}
            items={(['all', 'mine', 'urgent'] as const).map((v) => ({ value: v, label: t(`data.taskBoard.${v}`) }))}
            value={S.filters.view}
            onValueChange={(v) => {
              const view = v as 'all' | 'mine' | 'urgent';
              model.setFilters({ view });
              model.announceShown(t(`data.taskBoard.${view}`));
            }}
          />
        </div>
        {cols}
      </div>
    );

  return (
    <div
      ref={rootRef}
      data-tb-root={uid}
      className={clsx(styles.board, styles[look], props.className)}
      role="region"
      aria-label={props.title ?? t('data.taskBoard.board')}
    >
      {shell}
      {hint}
      <VisuallyHidden as="p" id={`${uid}-help`}>
        {t('data.taskBoard.help')}
      </VisuallyHidden>
      <VisuallyHidden live="assertive" role={null}>
        {live}
      </VisuallyHidden>
    </div>
  );
}
