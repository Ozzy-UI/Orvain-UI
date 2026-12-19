<script setup lang="ts">
import ChartState from '../../../Chart/ChartState.vue';
import Text from '../../../Text/Text.vue';
import { computed, h, nextTick, onBeforeUnmount, onMounted, onUpdated, ref, useId, watch } from 'vue';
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
  TaskBoardModel,
  type TaskBoardAddDetail,
  type TaskBoardColumn,
  type TaskBoardDrag,
  type TaskBoardDragOptions,
  type TaskBoardFilters,
  type TaskBoardMotion,
  type TaskBoardMoveDetail,
  type TaskBoardPerson,
  type TaskBoardPriority,
  type TaskBoardRects,
  type TaskBoardStatus,
  type TaskBoardTask,
  type TaskBoardUpdateDetail,
} from '@orvain/utils';
import {
  iconAccordionPlus,
  iconArrowDown,
  iconArrowUp,
  iconCalendar03,
  iconCheckStraight,
  iconCloseSmall,
  iconFeedUser,
  iconKanbanChatSm,
  iconKanbanLinkSm,
  iconMenuSearch,
  iconMoreHorizontal,
  iconTag,
  iconUserAdd,
  iconUserCheck,
} from '@orvain/icons';
import Badge from '../../../Badge/Badge.vue';
import StatusIcon from '../../../StatusIcon/StatusIcon.vue';
import DisclosureRow from '../../../DisclosureRow/DisclosureRow.vue';
import { KanbanCard, kanbanCardDragClasses } from '../../../KanbanCard';
import ScrollFade from '../../../ScrollFade/ScrollFade.vue';
import { KanbanAddRow, KanbanColumn, kanbanColumnDragClasses } from '../../../KanbanColumn';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import Image from '../../../Image/Image.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import KbdKey from '../../../KbdKey/KbdKey.vue';
import { useMessages } from '../../../../internal/useMessages';
import { Faces, PriorityBars, StatusGlyph, SubtaskRing, Tick, priorityClass } from './TaskBoardParts';
import AvatarGroup from '../../../AvatarGroup/AvatarGroup.vue';
import type { AvatarGroupItem } from '../../../AvatarGroup';
import {
  KanbanDraftCard,
  KanbanFace,
  KanbanFilterButton,
  KanbanKeyHint,
  KanbanMenu,
  KanbanSkeletonCard,
  kanbanFaceProps,
  kanbanFilterRowClass,
  kanbanRootClass,
  type KanbanMenuItem,
} from '../KanbanParts';
import SegmentedControl from '../../../SegmentedControl/SegmentedControl.vue';
import SegmentedProgress, { type SegmentedProgressSegment, type SegmentedProgressStatus } from '../../../SegmentedProgress/SegmentedProgress.vue';
import Input from '../../../Input/Input.vue';
import styles from '@orvain/styles/components/blocks/kanban/TaskBoard/TaskBoard.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';
const QUERY_MS = 500;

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
  /** Skeleton cards in every column while the tasks load; the board is read-only until it clears. */
  loading?: boolean;
  /** The block's state: loading draws skeleton cards; empty and error replace the columns (the header and filters stay). `loading` is the same as state="loading". */
  state?: 'ready' | 'loading' | 'empty' | 'error';
}

/** The engine's props: the block's plus which look draws it. */
export interface TaskBoardProps extends TaskBoardOptions {
  look: TaskBoardLook;
}

/** The board engine behind TaskBoardBlock, SprintPipelineBlock and TaskBoardInkBlock. */
const props = withDefaults(defineProps<TaskBoardProps>(), {
  title: undefined,
  subtitle: undefined,
  people: undefined,
  me: undefined,
  tags: undefined,
  today: undefined,
  locale: undefined,
  defaultFilters: undefined,
  defaultActiveColumn: undefined,
  defaultCollapsed: undefined,
  loading: false,
});
const emit = defineEmits<{
  retry: [];
  move: [detail: TaskBoardMoveDetail];
  add: [detail: TaskBoardAddDetail];
  update: [detail: TaskBoardUpdateDetail];
  filterChange: [filters: TaskBoardFilters];
}>();

const t = useMessages(enDataTaskBoard);
const uid = useId();
const rootRef = ref<HTMLDivElement | null>(null);
const live = ref('');
let liveTimer: ReturnType<typeof setTimeout> | undefined;
const announce = (msg: string) => {
  live.value = '';
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => (live.value = msg), 40);
};
const shared = () => ({
  ...(props.people ? { people: props.people } : {}),
  ...(props.me ? { me: props.me } : {}),
  ...(props.tags ? { tags: props.tags } : {}),
  ...(props.today ? { today: props.today } : {}),
  ...(props.locale ? { locale: props.locale } : {}),
  t,
  announce,
  onMove: (d: TaskBoardMoveDetail) => emit('move', d),
  onAdd: (d: TaskBoardAddDetail) => emit('add', d),
  onUpdate: (d: TaskBoardUpdateDetail) => emit('update', d),
  onFilterChange: (f: TaskBoardFilters) => emit('filterChange', f),
});
const model = new TaskBoardModel({
  columns: props.columns,
  tasks: props.tasks,
  ...(props.defaultFilters ? { filters: props.defaultFilters } : {}),
  ...(props.defaultActiveColumn ? { activeColumn: props.defaultActiveColumn } : {}),
  collapsed: props.defaultCollapsed ?? (props.look === 'ink' ? [props.columns[props.columns.length - 1]?.id ?? ''] : []),
  ...shared(),
});
const rev = ref(0);
const unsubscribe = model.subscribe(() => {
  rev.value++;
});
watch(
  () => [props.people, props.me, props.tags, props.today, props.locale],
  () => model.configure(shared()),
);
watch(
  () => props.columns,
  (c) => model.setColumns(c),
);
watch(
  () => props.tasks,
  (list) => model.setTasks(list),
);

const mode = computed(() => (props.look === 'ink' ? 'folds' : 'switcher') as 'folds' | 'switcher');
/** Read inside the template: every model read re-runs when `rev` bumps. */
const S = computed(() => {
  void rev.value;
  model.syncFocus();
  return model.state;
});

/* ── after-render work: FLIP, focus, thumbs, motion ── */
let pending: { before: TaskBoardRects; dropId?: string | null; from?: DOMRect | null; enter?: string | null } | null = null;
let focusReq: string | null = null;
let draftAnim: { from: number } | null = null;
let addedAnim: { id: string; top: number } | null = null;
let motion: TaskBoardMotion | null = null;
const esc = (s: string) => (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(s) : s);
const withFlip = (fn: () => void, extra: { dropId?: string | null; from?: DOMRect | null; enter?: string | null } = {}) => {
  pending = { before: taskBoardRects(rootRef.value), ...extra };
  fn();
};
const focusCard = (id: string | null) => {
  if (id) focusReq = `[data-tb-card="${esc(id)}"]`;
};
const focusSel = (sel: string) => {
  focusReq = sel;
};
const afterRender = () => {
  const root = rootRef.value;
  if (!root) return;
  if (pending) {
    const p = pending;
    pending = null;
    taskBoardFlip(root, p.before, { dropId: p.dropId ?? null, from: p.from ?? null, enter: p.enter ?? null });
  }
  if (draftAnim) {
    taskBoardDraftIn(root.querySelector<HTMLElement>('[data-tb-draft]'), draftAnim.from);
    draftAnim = null;
  }
  if (addedAnim) {
    taskBoardAddedFrom(root.querySelector<HTMLElement>(`[data-tb-card="${esc(addedAnim.id)}"]`), addedAnim.top);
    addedAnim = null;
  }
  if (focusReq) {
    const el = root.querySelector<HTMLElement>(focusReq);
    focusReq = null;
    if (el) {
      el.focus();
      if (el instanceof HTMLTextAreaElement) el.setSelectionRange(el.value.length, el.value.length);
    }
  }
  motion?.update();
};
onUpdated(afterRender);

/* ── menus: one open at a time ── */
const menu = ref<string | null>(null);
const setMenu = (key: string | null) => (menu.value = key);
const toggleMenu = (key: string) => (menu.value = menu.value === key ? null : key);
const onMenuChange = (key: string, o: boolean) => (menu.value = o ? key : null);

/* narrow board, motion, pointer drag */
let ro: ResizeObserver | null = null;
let drag: TaskBoardDrag | null = null;
/** The Kanban Column slot a draft card sits in: above the list, or under it in place of the add row. */
const draftSlot = (at: 'top' | 'end') => (at === 'top' ? 'top' : 'footer');
const dragOptions = (): TaskBoardDragOptions => ({
  classes: {
    ...kanbanCardDragClasses,
    ...kanbanColumnDragClasses,
    layer: clsx(styles.board, styles[props.look], styles.layer, kanbanCardDragClasses.layer),
  },
  isCompact: () => model.compact,
  canStart: () => !model.lifted,
  onStart: (id) => {
    setMenu(null);
    announce(t('data.taskBoard.grabbed', { title: model.state.tasks[id]?.title ?? '' }));
  },
  onDrop: (id, col, nb, viaSwitch, ghost) => {
    withFlip(() => model.drop(id, col, nb, mode.value, viaSwitch), {
      dropId: viaSwitch ? null : id,
      from: viaSwitch ? null : ghost,
      enter: viaSwitch && !model.compact ? id : null,
    });
  },
  onCancel: (id) => {
    const task = model.state.tasks[id];
    announce(task ? t('data.taskBoard.stays', { title: task.title, position: model.position(id) }) : t('data.taskBoard.dropCancelled'));
  },
});
onMounted(() => {
  const root = rootRef.value;
  if (!root) return;
  const measure = () => {
    const w = root.getBoundingClientRect().width;
    if (w > 0) model.setCompact(w < 520);
  };
  ro = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
  ro?.observe(root);
  measure();
  motion = createTaskBoardMotion(root);
  drag = attachTaskBoardDrag(root, dragOptions());
  afterRender();
});
onUpdated(() => drag?.update(dragOptions()));
onBeforeUnmount(() => {
  ro?.disconnect();
  clearTimeout(liveTimer);
  motion?.destroy();
  drag?.destroy();
  unsubscribe();
  clearTimeout(liveTimer);
});

/* ── keyboard on a card ── */
function onCardKeydown(e: KeyboardEvent, id: string) {
  if (e.target !== e.currentTarget) return;
  const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  if (model.lifted === id) {
    if (arrows.includes(e.key)) {
      e.preventDefault();
      withFlip(() => model.liftMove(e.key, mode.value));
      focusCard(id);
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      model.dropLifted();
      focusCard(id);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      withFlip(() => model.cancelLift(mode.value));
      focusCard(id);
    } else if (e.key === 'Tab') e.preventDefault();
    return;
  }
  if ([...arrows, 'Home', 'End'].includes(e.key)) {
    e.preventDefault();
    const to = model.navigate(id, e.key, mode.value);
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
    setMenu(`card:${id}`);
  }
}
function onCardBlur(e: FocusEvent, id: string) {
  if (model.lifted !== id) return;
  const cur = e.currentTarget as HTMLElement;
  if (e.relatedTarget && cur.contains(e.relatedTarget as Node)) return;
  setTimeout(() => {
    if (model.lifted === id && (document.activeElement as HTMLElement | null)?.dataset?.tbCard !== id) model.releaseLift();
  }, 0);
}
function onCardFocus(e: FocusEvent, id: string) {
  if (e.target === e.currentTarget && model.state.focus !== id) model.setFocus(id);
}
function onCardClick(e: MouseEvent, id: string) {
  if (!(e.target as HTMLElement).closest('button') && model.state.focus !== id) model.setFocus(id);
}

/* ── the draft ── */
function openDraft(col: string, at: 'top' | 'end', from: 'head' | 'row' | 'new', el?: HTMLElement | null) {
  setMenu(null);
  const fromH = from === 'row' && el ? el.getBoundingClientRect().height : 0;
  if (model.openDraft(col, at, from, mode.value)) draftAnim = { from: fromH };
  focusSel('[data-tb-draft-title]');
  void nextTick(afterRender);
}
let closing = false;
function closeDraft(refocus = true) {
  const d = model.draft;
  if (!d || closing) return;
  setMenu(null);
  closing = true;
  const el = rootRef.value?.querySelector<HTMLElement>('[data-tb-draft]') ?? null;
  void taskBoardDraftOut(el, d.at === 'end' ? 34 : 0).then(() => {
    closing = false;
    if (model.draft !== d) return;
    model.closeDraft(true);
    if (!refocus) return;
    focusSel(d.from === 'new' ? '[data-tb-new]' : d.from === 'head' ? `[data-tb-add="${esc(d.column)}"]` : `[data-tb-addrow="${esc(d.column)}"]`);
  });
}
function addFromDraft(keep: boolean) {
  const el = rootRef.value?.querySelector<HTMLElement>('[data-tb-draft]');
  const top = el?.getBoundingClientRect().top ?? 0;
  const before = taskBoardRects(rootRef.value);
  const id = model.addFromDraft(keep);
  if (!id) {
    focusSel('[data-tb-draft-title]');
    void nextTick(afterRender);
    return;
  }
  pending = { before };
  addedAnim = { id, top };
  if (keep) focusSel('[data-tb-draft-title]');
  else focusCard(id);
}
function onDraftKeydown(e: KeyboardEvent) {
  if ((e.target as HTMLElement).closest('[role="menu"]')) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    closeDraft();
  } else if (e.key === 'Enter' && !e.shiftKey && (e.target as HTMLElement).matches('[data-tb-draft-title]')) {
    e.preventDefault();
    if (!e.isComposing) addFromDraft(e.metaKey || e.ctrlKey);
  }
}
function onDraftFocusout(e: FocusEvent) {
  const cur = e.currentTarget as HTMLElement;
  if (e.relatedTarget && cur.contains(e.relatedTarget as Node)) return;
  setTimeout(() => {
    const d = model.draft;
    if (!d || closing) return;
    const a = document.activeElement;
    if (menu.value || (a && (a.closest('[data-tb-draft]') || a.closest('[role="menu"]')))) return;
    if (!d.title.trim()) closeDraft(false);
  }, 0);
}
function onDraftClick(e: MouseEvent) {
  const el = e.target as HTMLElement;
  if (!el.closest('button, textarea, [role="menu"]')) rootRef.value?.querySelector<HTMLTextAreaElement>('[data-tb-draft-title]')?.focus();
}

/* ── helpers ── */
const MAC = typeof navigator !== 'undefined' && /Mac|iP(hone|ad|od)/.test(navigator.platform || navigator.userAgent);
const MOD = MAC ? '⌘' : 'Ctrl ';
const prLabel = (p: TaskBoardPriority) =>
  t(p === 'urgent' ? 'data.taskBoard.priorityUrgent' : p === 'high' ? 'data.taskBoard.priorityHigh' : p === 'medium' ? 'data.taskBoard.priorityMedium' : 'data.taskBoard.priorityLow');
const personLabel = (p: TaskBoardPerson) => (p.id === model.me ? t('data.taskBoard.you', { name: p.name }) : p.name);
const facesLabel = (ids: string[]) => (ids.length ? t('data.taskBoard.assignedTo', { names: model.names(ids) }) : t('data.taskBoard.unassigned'));
const dueChoices = computed(() => {
  void rev.value;
  return taskBoardDueChoices(model.today, t, model.locale);
});
const totals = computed(() => {
  void rev.value;
  return model.shownTotal();
});
const filtering = computed(() => {
  void rev.value;
  return model.filtering();
});
const icon = (def: Parameters<typeof h>[1] extends never ? never : unknown, size = 16) =>
  h(IconBase, { icon: def as never, size, strokeWidth: 1.6 });
const bars = (p: TaskBoardPriority | null) =>
  p ? h('span', { class: clsx(styles.pr, priorityClass(p)) }, [h(PriorityBars, { priority: p })]) : h(PriorityBars, { priority: null });
const face = (p: TaskBoardPerson) => h(KanbanFace, { person: p, size: 24 });
/** The draft's assignees as AvatarGroup items. */
const draftFaces = (ids: readonly string[]): AvatarGroupItem[] =>
  ids.flatMap((w) => {
    const p = model.person(w);
    return p ? [kanbanFaceProps(p) as AvatarGroupItem] : [];
  });

function columnSwitch(col: string) {
  if (model.compact) {
    model.setActive(col);
    focusSel(`[data-tb-colsel="${esc(col)}"]`);
    const n = model.visible(col).length;
    announce(`${model.columnName(col)}, ${t(n === 1 ? 'data.taskBoard.tasksOne' : 'data.taskBoard.tasksMany', { count: n })}.`);
    return;
  }
  model.setActive(col);
  const first = model.visible(col)[0];
  if (first) {
    model.setFocus(first);
    focusCard(first);
  }
}

/* ── card data the template reads ── */
function toggleMe(id: string) {
  model.toggleMe(id);
}
function cardView(id: string) {
  const task = model.state.tasks[id]!;
  const col = model.columnOf(id);
  const done = model.status(col) === 'done';
  const sub = task.subtasks && task.subtasks.total ? task.subtasks : null;
  const who = task.assignees ?? [];
  const due = !done && task.due ? taskBoardDue(task.due, model.today, t, model.locale) : null;
  return {
    task,
    col,
    done,
    sub,
    who,
    mine: !!model.me && who.includes(model.me),
    lifted: model.state.lifted === id,
    tab: model.state.focus === id ? 0 : -1,
    titleId: `${uid}-${id}-t`,
    due,
    doneLabel: done && task.doneOn ? taskBoardDoneLabel(task.doneOn, model.today, t, model.locale) : null,
    people: who.map((w) => model.person(w)),
  };
}
function cardMenu(id: string, col: string): KanbanMenuItem[] {
  const task = model.state.tasks[id]!;
  const mine = !!model.me && (task.assignees ?? []).includes(model.me);
  const items: KanbanMenuItem[] = model.columns
    .filter((c) => c.id !== col)
    .map((c) => ({
      key: `to-${c.id}`,
      label: t('data.taskBoard.moveTo', { column: c.name }),
      leading: () => h(StatusGlyph, { status: model.status(c.id) }),
      onSelect: () => {
        withFlip(() => model.moveToColumn(id, c.id, mode.value));
        focusCard(id);
        return false;
      },
    }));
  items.push(
    {
      key: 'top',
      label: t('data.taskBoard.moveTop'),
      leading: () => icon(iconArrowUp),
      onSelect: () => {
        withFlip(() => model.moveToEdge(id, 'top'));
        focusCard(id);
        return false;
      },
    },
    {
      key: 'bottom',
      label: t('data.taskBoard.moveBottom'),
      leading: () => icon(iconArrowDown),
      onSelect: () => {
        withFlip(() => model.moveToEdge(id, 'bottom'));
        focusCard(id);
        return false;
      },
    },
  );
  if (model.me)
    items.push(
      {
        key: 'me',
        label: t(mine ? 'data.taskBoard.unassignMe' : 'data.taskBoard.assignMe'),
        leading: () => icon(mine ? iconUserCheck : iconUserAdd),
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
      leading: () => icon(iconCheckStraight),
      onSelect: () => {
        model.completeSubtask(id);
        focusCard(id);
        return false;
      },
    });
  return items;
}
function dueMenu(id: string): KanbanMenuItem[] {
  const task = model.state.tasks[id]!;
  return [
    ...dueChoices.value.map((c) => ({
      key: c.value,
      label: c.label,
      leading: () => icon(iconCalendar03),
      selected: task.due === c.value,
      onSelect: () => model.setDue(id, c.value),
    })),
    { key: 'none', label: t('data.taskBoard.noDate'), leading: () => icon(iconCloseSmall), onSelect: () => model.setDue(id, null) },
  ];
}

/* ── the draft's pickers ── */
type PickKey = 'pri' | 'who' | 'due' | 'tag';
const PICKS: PickKey[] = ['pri', 'who', 'due', 'tag'];
function pickView(k: PickKey) {
  const d = model.state.draft!;
  if (k === 'pri')
    return {
      label: t('data.taskBoard.priorityFor', { value: d.priority ? prLabel(d.priority) : t('data.taskBoard.none') }),
      set: !!d.priority,
      title: t('data.taskBoard.priority'),
    };
  if (k === 'who')
    return {
      label: t('data.taskBoard.assigneeFor', { value: d.assignees.length ? model.names(d.assignees) : t('data.taskBoard.none') }),
      set: d.assignees.length > 0,
      title: t('data.taskBoard.assignee'),
    };
  if (k === 'due') {
    const label = d.due ? (dueChoices.value.find((c) => c.value === d.due)?.label ?? d.due) : t('data.taskBoard.noDate');
    return { label: t('data.taskBoard.dueFor', { value: d.due ? label : t('data.taskBoard.none') }), set: !!d.due, title: t('data.taskBoard.dueDate'), text: label };
  }
  return { label: t('data.taskBoard.tagFor', { value: d.tag ?? t('data.taskBoard.none') }), set: !!d.tag, title: t('data.taskBoard.tag'), text: d.tag ?? t('data.taskBoard.noTag') };
}
function pickMenu(k: PickKey): { label: string; heading: string; items: KanbanMenuItem[] } {
  const d = model.state.draft!;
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
          leading: () => bars(p),
          selected: d.priority === p,
          onSelect: () => {
            model.editDraft({ priority: p });
            return back();
          },
        })),
        {
          key: 'none',
          label: t('data.taskBoard.noPriority'),
          leading: () => bars(null),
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
        ...dueChoices.value.map((c) => ({
          key: c.value,
          label: c.label,
          leading: () => icon(iconCalendar03),
          selected: d.due === c.value,
          onSelect: () => {
            model.editDraft({ due: c.value });
            return back();
          },
        })),
        {
          key: 'none',
          label: t('data.taskBoard.noDate'),
          leading: () => icon(iconCloseSmall),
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
          leading: () => icon(iconTag),
          selected: d.tag === g,
          onSelect: () => {
            model.editDraft({ tag: g });
            return back();
          },
        })),
        {
          key: 'none',
          label: t('data.taskBoard.noTag'),
          leading: () => icon(iconCloseSmall),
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
      leading: () => face(p),
      checkbox: true,
      checked: d.assignees.includes(p.id),
      onSelect: () => model.toggleDraftAssignee(p.id),
    })),
  };
}

/* ── columns ── */
function columnView(c: TaskBoardColumn) {
  const { shown, total } = model.count(c.id);
  const over = props.look === 'pipeline' ? model.overLimit(c.id) : 0;
  return {
    c,
    status: model.status(c.id),
    visible: model.visible(c.id),
    shown,
    total,
    folded: props.look === 'ink' && model.compact && model.state.collapsed.includes(c.id),
    over,
    headId: `${uid}-h-${c.id}`,
    draft: model.state.draft && model.state.draft.column === c.id ? model.state.draft : null,
    limited: props.look === 'pipeline' && !!c.limit,
    countLabel:
      props.look === 'pipeline' && c.limit
        ? t(over ? 'data.taskBoard.columnTasksOver' : 'data.taskBoard.columnTasksLimit', { column: c.name, count: shown, limit: c.limit })
        : undefined,
  };
}
const columnViews = computed(() => {
  void rev.value;
  return model.columns.map(columnView);
});

/* ── filters ── */
const query = ref(model.state.filters.query);
let queryTimer: ReturnType<typeof setTimeout> | undefined;
function onQuery(e: Event) {
  const v = (e.target as HTMLInputElement).value;
  query.value = v;
  model.setFilters({ query: v.trim() });
  clearTimeout(queryTimer);
  queryTimer = setTimeout(() => model.announceShown(), QUERY_MS);
}
function onQueryKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && query.value) {
    e.preventDefault();
    query.value = '';
    model.setFilters({ query: '' });
  }
}
function showAll() {
  model.clearFilters();
  query.value = '';
}
type FilterKind = 'priorities' | 'assignees' | 'tags';
/** Loading: two or three placeholder cards per column. */
const skeletonCount = (colId: string) => 2 + (model.columns.findIndex((c) => c.id === colId) % 2);
const FILTERS: FilterKind[] = ['priorities', 'assignees', 'tags'];
function filterName(k: FilterKind) {
  return t(k === 'priorities' ? 'data.taskBoard.priority' : k === 'assignees' ? 'data.taskBoard.assignee' : 'data.taskBoard.tag');
}
function filterMenu(k: FilterKind): KanbanMenuItem[] {
  const list = model.state.filters[k] as string[];
  const counter = (v: string) =>
    Object.values(model.state.tasks).filter((x) => (k === 'assignees' ? (x.assignees ?? []).includes(v) : k === 'tags' ? x.tag === v : x.priority === v)).length;
  const opts =
    k === 'priorities'
      ? TASK_BOARD_PRIORITIES.map((p) => ({ v: p as string, label: prLabel(p), leading: () => bars(p) }))
      : k === 'assignees'
        ? model.people.map((p) => ({ v: p.id, label: personLabel(p), leading: () => face(p) }))
        : model.tags.map((g) => ({ v: g, label: g, leading: undefined }));
  return opts.map((o) => ({
    key: o.v,
    label: o.label,
    ...(o.leading ? { leading: o.leading } : {}),
    trailing: String(counter(o.v)),
    checkbox: true,
    checked: list.includes(o.v),
    onSelect: () => {
      model.toggleFilter(k, o.v);
      model.announceShown();
    },
  }));
}
function clearAll() {
  model.clearFilters();
  focusSel('[role="toolbar"] [aria-haspopup="menu"]');
}
function togglePerson(id: string) {
  model.toggleFilter('assignees', id);
  const sel = model.state.filters.assignees;
  announce(sel.length ? t('data.taskBoard.showingFor', { names: model.names(sel) }) : t('data.taskBoard.showingEveryone'));
}
function toggleUrgent() {
  model.setFilters({ urgentOnly: !model.state.filters.urgentOnly });
  announce(t(model.state.filters.urgentOnly ? 'data.taskBoard.showingUrgent' : 'data.taskBoard.showingAll'));
}
const VIEWS = ['all', 'mine', 'urgent'] as const;
function setView(v: (typeof VIEWS)[number]) {
  model.setFilters({ view: v });
  model.announceShown(t(`data.taskBoard.${v}`));
}
const doneCount = computed(() => {
  void rev.value;
  return model.columns.filter((c) => model.status(c.id) === 'done').reduce((a, c) => a + (model.state.order[c.id]?.length ?? 0), 0);
});
/** The pipeline meter (Segmented Progress, labelled): each column's bar in its status colour, the warning colour when over its limit. */
const METER_STATUS: Record<TaskBoardStatus, SegmentedProgressStatus> = { todo: 'pending', doing: 'running', review: 'waiting', done: 'done' };
const METER_COLOR: Record<TaskBoardStatus, string> = { todo: 'var(--tb-m-todo)', doing: 'var(--tb-ink)', review: 'var(--tb-m-review)', done: 'var(--tb-ok)' };
const METER_OVER = 'var(--tb-warn)';
const meterViews = computed(() => {
  void rev.value;
  return model.columns.map((c) => {
    const { shown, total } = model.count(c.id);
    const over = model.overLimit(c.id);
    return {
      c,
      shown,
      total,
      over,
      status: model.status(c.id),
      label: c.limit
        ? t(over ? 'data.taskBoard.columnTasksOver' : 'data.taskBoard.columnTasksLimit', { column: c.name, count: total, limit: c.limit })
        : t('data.taskBoard.columnTasks', { column: c.name, count: total }),
    };
  });
});
/** A meter segment switches to its column. */
function meterSwitch(col: string) {
  columnSwitch(col);
}
const meterSegments = computed<SegmentedProgressSegment[]>(() =>
  meterViews.value.map((mv) => ({
    key: mv.c.id,
    status: METER_STATUS[mv.status],
    weight: Math.max(mv.total, 0.35),
    color: mv.over > 0 ? METER_OVER : METER_COLOR[mv.status],
    dataset: { 'tb-colsel': mv.c.id, 'tb-over': mv.over > 0 ? 'true' : 'false' },
    description: mv.label,
  })),
);
const tasksLabel = (n: number) => t(n === 1 ? 'data.taskBoard.tasksOne' : 'data.taskBoard.tasksMany', { count: n });
const firstCol = computed(() => model.columns[0]?.id ?? '');
const teamIds = computed(() => {
  void rev.value;
  return model.people.map((p) => p.id);
});
const isLoading = computed(() => props.loading || props.state === 'loading');
const boardState = computed(() => (props.state === 'error' || props.state === 'empty' ? props.state : null));
</script>

<template>
  <div
    ref="rootRef"
    :class="[styles.board, kanbanRootClass, styles[look]]"
    role="region"
    :aria-label="title ?? t('data.taskBoard.board')"
    :aria-busy="isLoading || undefined"
    :data-rev="S && rev"
  >
    <div :class="look === 'refined' ? styles.frame : styles.surface">
      <!-- ══ Task board (refined) ══ -->
      <template v-if="look === 'refined'">
      <div :class="styles.head">
        <div :class="styles.heading">
          <h3 v-if="title">{{ title }}</h3>
          <Badge
            size="2xs"
            pill
            intent="neutral"
            appearance="soft"
            type="numberOnly"
            role="img"
            :aria-label="totals.shown === totals.total ? tasksLabel(totals.total) : t('data.taskBoard.shownOf', totals)"
          >
            <template v-if="totals.shown === totals.total">{{ totals.total }}</template>
            <template v-else
              >{{ totals.shown }}<Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" :class="styles.of">/{{ totals.total }}</Text></template
            >
          </Badge>
        </div>
        <span v-if="subtitle" :class="styles.sub">{{ subtitle }}</span>
        <span :class="styles.spacer" />
        <Faces
          v-if="teamIds.length"
          :people="teamIds.map((id) => model.person(id))"
          :max="5"
          :size="24"
          :label="t('data.taskBoard.team', { names: model.names(teamIds) })"
          :extra-class="styles.team"
        />
        <FlatButton
          variant="primary"
          intent="neutral"
          size="xsm"
          pill
          :left-icon="false"
          :right-icon="false"
          data-tb-new=""
          :disabled="isLoading"
          @click="(e: MouseEvent) => openDraft(firstCol, 'top', 'new', e.currentTarget as HTMLElement)"
        >
          <template #swapLeftIcon><IconBase :icon="iconAccordionPlus" :size="16" :stroke-width="1.6" /></template>
          {{ t('data.taskBoard.newTask') }}
        </FlatButton>
      </div>
      <ScrollFade :class="[styles.filterBar, kanbanFilterRowClass]" orientation="horizontal" :size="24" role="toolbar" :aria-label="t('data.taskBoard.filters')">
        <template v-for="k in FILTERS" :key="k">
          <KanbanFilterButton
            :open="menu === `filter:${k}`"
            :label="filterName(k)"
            :count="S.filters[k].length"
            :button-label="S.filters[k].length ? t('data.taskBoard.selected', { label: filterName(k), count: S.filters[k].length }) : filterName(k)"
            :menu-label="t(k === 'priorities' ? 'data.taskBoard.filterPriority' : k === 'assignees' ? 'data.taskBoard.filterAssignee' : 'data.taskBoard.filterTag')"
            :items="filterMenu(k)"
            @open-change="(o: boolean) => onMenuChange(`filter:${k}`, o)"
          >
            <template #icon>
              <PriorityBars v-if="k === 'priorities'" priority="medium" :extra-class="styles.filterIcon" />
              <IconBase v-else :icon="k === 'assignees' ? iconFeedUser : iconTag" :size="16" :stroke-width="1.6" :class="styles.filterIcon" />
            </template>
          </KanbanFilterButton>
        </template>
        <FlatButton v-if="filtering" pill variant="tertiary" intent="neutral" size="xs" :left-icon="false" :right-icon="false" :class="styles.clear" @click="clearAll">
          <template #swapLeftIcon><IconBase :icon="iconCloseSmall" :size="14" :stroke-width="1.6" /></template>
          {{ t('data.taskBoard.clear') }}
        </FlatButton>
      </ScrollFade>
      <SegmentedControl
        :class="styles.switcher"
        :aria-label="t('data.taskBoard.column')"
        size="40"
        rounded
        label-when-selected
        :model-value="S.active"
        :items="
          columnViews.map((cv) => ({
            value: cv.c.id,
            label: cv.c.name,
            count: cv.shown,
            'aria-label': t('data.taskBoard.columnTasks', { column: cv.c.name, count: cv.shown }),
            dataset: { 'tb-colsel': cv.c.id },
          }))
        "
        @update:model-value="(v: string) => columnSwitch(v)"
      >
        <template #icon="{ item }"><StatusGlyph :status="model.status(item.value)" /></template>
      </SegmentedControl>
      </template>

      <!-- ══ Sprint pipeline ══ -->
      <template v-else-if="look === 'pipeline'">
      <div :class="styles.plHead">
        <div>
          <h3 v-if="title">{{ title }}</h3>
          <div :class="styles.plSub">
            <template v-if="subtitle">{{ subtitle }} · </template><b>{{ t('data.taskBoard.doneOf', { done: doneCount, total: totals.total }) }}</b>
            {{ t('data.taskBoard.doneSuffix') }}
          </div>
        </div>
        <span :class="styles.spacer" />
        <div :class="styles.plFilters">
          <div
            :class="[styles.people, S.filters.assignees.length > 0 && styles.peopleSome]"
            role="group"
            :aria-label="t('data.taskBoard.filterAssignee')"
          >
            <IconButton
              v-for="p in model.people"
              :key="p.id"
              :size="36"
              shape="round"
              :class="styles.personButton"
              :aria-pressed="S.filters.assignees.includes(p.id)"
              :aria-label="p.name"
              @click="togglePerson(p.id)"
            >
              <KanbanFace :person="p" :size="24" :class="styles.face" />
            </IconButton>
          </div>
          <FlatButton
            variant="secondary"
            intent="neutral"
            size="xsm"
            pill
            :left-icon="false"
            :right-icon="false"
            :pressed="S.filters.urgentOnly"
            @click="toggleUrgent"
          >
            <template #swapLeftIcon><PriorityBars priority="urgent" :extra-class="styles.prUrgent" /></template>
            {{ t('data.taskBoard.urgentOnly') }}
          </FlatButton>
        </div>
      </div>
      <SegmentedProgress
        appearance="labelled"
        :class="styles.meter"
        :label="t('data.taskBoard.boardShape')"
        data-tb-meter=""
        :highlight="S.active"
        :segments="meterSegments"
        @segment-click="meterSwitch"
      >
        <template #caption="{ segment }">
          <template v-for="mv in meterViews.filter((m) => m.c.id === segment.key)" :key="mv.c.id">
            <StatusGlyph :status="mv.status" />
            <span :class="styles.meterName">{{ mv.c.name }}</span>
            <b :class="styles.meterCount">
              <template v-if="mv.shown === mv.total"
                >{{ mv.total }}<Text v-if="mv.c.limit" as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" :class="styles.limit">/{{ mv.c.limit }}</Text></template
              >
              <template v-else-if="mv.c.limit">{{
                t('data.taskBoard.countOfLimit', { shown: mv.shown, total: mv.total, limit: mv.c.limit })
              }}</template>
              <template v-else
                >{{ mv.shown }}<Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" :class="styles.limit">/{{ mv.total }}</Text></template
              >
            </b>
          </template>
        </template>
      </SegmentedProgress>
      </template>

      <!-- ══ Task board, ink ══ -->
      <template v-else>
      <div :class="styles.ikHead">
        <div :class="styles.ikTitle">
          <h3 v-if="title">{{ title }}</h3>
          <span :class="styles.ikCount">{{
            totals.shown === totals.total ? tasksLabel(totals.total) : t('data.taskBoard.tasksOf', totals)
          }}</span>
        </div>
        <span :class="styles.spacer" />
        <!-- eslint-disable-next-line vuejs-accessibility/label-has-for -- the filter input inside is the label's control -->
        <Input
          :size="36"
          pill
          :class="styles.field"
          type="search"
          :model-value="query"
          :placeholder="t('data.taskBoard.filterTasks')"
          :aria-label="t('data.taskBoard.filterTasksLabel')"
          autocomplete="off"
          @input="onQuery"
          @keydown="onQueryKeydown"
        >
          <template #leadingIcon><IconBase :icon="iconMenuSearch" :size="15" :stroke-width="1.6" /></template>
        </Input>
        <SegmentedControl
          size="2xs"
          pill
          :full-width="false"
          :aria-label="t('data.taskBoard.show')"
          :items="VIEWS.map((v) => ({ value: v, label: t(`data.taskBoard.${v}`) }))"
          :model-value="S.filters.view"
          @update:model-value="(v: string) => setView(v as (typeof VIEWS)[number])"
        />
      </div>
      </template>

      <ChartState v-if="boardState" family="table" illustration="tasks-filled-floor" :state="boardState" height="var(--orvain-chart-layout-state-height-xl)" :retry="boardState === 'error'" @retry="emit('retry')" />
      <div v-else :class="styles.cols" :style="{ '--tb-cols': columnViews.length }">
        <KanbanColumn
          v-for="cv in columnViews"
          :key="cv.c.id"
          :column-id="cv.c.id"
          :look="look === 'pipeline' ? 'outlined' : look === 'ink' ? 'divided' : 'plain'"
          :class="[styles.col, cv.c.id === S.active && styles.colOn, cv.folded && styles.folded]"
          :data-tb-drop="cv.folded ? cv.c.id : undefined"
          :title="cv.c.name"
          :title-id="cv.headId"
          :heading-level="4"
          :header-class-name="look === 'ink' ? styles.ikHeadCol : styles.colHead"
          :status="cv.status"
          :list-label="cv.c.name"
          :list-class-name="styles.list"
        >
          <template v-if="look !== 'ink'" #glyph><StatusGlyph :status="cv.status" /></template>
          <template v-if="!isLoading" #count>
            <template v-if="look === 'ink'">
              <Badge :class="styles.ikN" size="2xs" pill intent="neutral" appearance="soft" type="numberOnly">
                <template v-if="cv.shown === cv.total"><Tick :id="`n-${cv.c.id}`">{{ cv.total }}</Tick></template>
                <template v-else
                  ><Tick :id="`n-${cv.c.id}`">{{ cv.shown }}</Tick><Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" :class="styles.of">/{{ cv.total }}</Text></template
                >
              </Badge>
              <DisclosureRow :class="styles.fold" size="md" inline mark-position="start" :title="cv.c.name" :open="!cv.folded" @update:open="model.toggleCollapsed(cv.c.id)">
                <template #meta>
                  <template v-if="cv.shown === cv.total">{{ cv.total }}</template>
                  <template v-else
                    >{{ cv.shown }}<Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" :class="styles.of">/{{ cv.total }}</Text></template
                  >
                </template>
              </DisclosureRow>
            </template>
            <Badge
              v-else
              size="2xs"
              pill
              intent="neutral"
              appearance="soft"
              type="numberOnly"
              :role="cv.countLabel ? 'img' : undefined"
              :aria-label="cv.countLabel"
            >
              <template v-if="cv.limited && cv.shown === cv.total"
                ><Tick :id="`n-${cv.c.id}`">{{ cv.total }}</Tick><Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" :class="styles.of">/{{ cv.c.limit }}</Text></template
              >
              <template v-else-if="cv.limited"
                ><Tick :id="`n-${cv.c.id}`">{{ t('data.taskBoard.countOf', { shown: cv.shown, total: cv.total }) }}</Tick></template
              >
              <template v-else-if="cv.shown === cv.total"><Tick :id="`n-${cv.c.id}`">{{ cv.total }}</Tick></template>
              <template v-else
                ><Tick :id="`n-${cv.c.id}`">{{ cv.shown }}</Tick><Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" :class="styles.of">/{{ cv.total }}</Text></template
              >
            </Badge>
          </template>
          <template v-if="!isLoading" #headerEnd>
            <IconButton
              shape="round"
              :size="28"
              :icon="iconAccordionPlus"
              :data-tb-add="cv.c.id"
              :aria-label="t('data.taskBoard.addTaskTop', { column: cv.c.name })"
              @click="(e: MouseEvent) => openDraft(cv.c.id, 'top', 'head', e.currentTarget as HTMLElement)"
            />
          </template>
          <template v-if="cv.over > 0" #summary>
            <p :class="styles.limitLine">{{ t('data.taskBoard.overLimitBy', { count: cv.over }) }}</p>
          </template>
          <template v-if="cv.draft" #[draftSlot(cv.draft.at)]>
            <!-- the draft: a card you type into; Enter / Escape from anywhere in it, a click on its empty space puts the caret in the title -->
            <KanbanDraftCard
              :column-id="cv.c.id"
              :label="t('data.taskBoard.draftLabel', { column: cv.c.name })"
              :surface="look === 'ink' ? 'tinted' : 'raised'"
              :class="styles.card"
              :title="cv.draft.title"
              :title-placeholder="t('data.taskBoard.taskTitle')"
              :can-add="!!cv.draft.title.trim()"
              :add-label="t('data.taskBoard.add')"
              :add-aria-label="t('data.taskBoard.addTask')"
              add-key="↵"
              :esc-label="t('data.taskBoard.keyEsc')"
              :close-label="t('data.taskBoard.closeDraft')"
              :help="t('data.taskBoard.draftHelp', { mod: '{mod}' })"
              @title-change="(v: string) => model.editDraft({ title: v })"
              @add="addFromDraft"
              @close="closeDraft()"
              @keydown="onDraftKeydown"
              @focusout="onDraftFocusout"
              @click="onDraftClick"
            >
              <template #tip><KbdKey size="xs" :label="`${MOD}↵`" />{{ t('data.taskBoard.addAnother') }}</template>
            <div :class="styles.pickers" data-tb-draft-row="">
              <template v-for="(k, i) in PICKS" :key="k">
                <i v-if="i" :class="styles.dot" aria-hidden="true" />
                <KanbanMenu
                  :open="menu === `draft:${k}`"
                  :label="pickMenu(k).label"
                  :heading="pickMenu(k).heading"
                  :items="pickMenu(k).items"
                  @open-change="(o: boolean) => onMenuChange(`draft:${k}`, o)"
                >
                  <template #trigger>
                    <FlatButton
                      pill
                      variant="tertiary"
                      intent="neutral"
                      size="2xs"
                      :left-icon="false"
                      :right-icon="false"
                      :class="[styles.picker, (k === 'pri' || k === 'who') && styles.pickerTight]"
                      :data-tb-picker="k"
                      :aria-label="pickView(k).label"
                      :title="pickView(k).title"
                      @click="toggleMenu(`draft:${k}`)"
                    >
                      <template v-if="k === 'pri'">
                        <span v-if="cv.draft.priority" :class="[styles.pr, priorityClass(cv.draft.priority)]"
                          ><PriorityBars :priority="cv.draft.priority"
                        /></span>
                        <PriorityBars v-else :priority="null" />
                      </template>
                      <template v-else-if="k === 'who'">
                        <AvatarGroup
                          v-if="cv.draft.assignees.length"
                          :class="styles.faces"
                          variant="tight"
                          :size="20"
                          :overlap="5"
                          :max="3"
                          :show-more="false"
                          :avatars="draftFaces(cv.draft.assignees)"
                          aria-hidden="true"
                        />
                        <span v-else :class="styles.nobody"><IconBase :icon="iconFeedUser" :size="11" :stroke-width="1.6" /></span>
                      </template>
                      <template v-else>{{ pickView(k).text }}</template>
                    </FlatButton>
                  </template>
                </KanbanMenu>
              </template>
            </div>
            </KanbanDraftCard>
          </template>
          <template v-if="!isLoading && (!cv.draft || cv.draft.at === 'top')" #footer>
            <KanbanAddRow
              :class="styles.addRow"
              :column-id="cv.c.id"
              :label="t('data.taskBoard.addTask')"
              @click="(e: MouseEvent) => openDraft(cv.c.id, 'end', 'row', e.currentTarget as HTMLElement)"
            />
          </template>
          <template v-if="!isLoading && !cv.visible.length" #empty>{{ filtering && cv.total ? t('data.taskBoard.hidden', { count: cv.total }) : t('data.taskBoard.noTasks') }}</template>
          <template v-if="!isLoading && !cv.visible.length && filtering && cv.total" #emptyAction>
            <FlatButton pill variant="tertiary" intent="neutral" size="2xs" :left-icon="false" :right-icon="false" @click="showAll">{{ t('data.taskBoard.showAll') }}</FlatButton>
          </template>
          <template v-if="isLoading">
            <KanbanSkeletonCard v-for="n in skeletonCount(cv.c.id)" :key="`sk${n}`" :class="styles.card" />
          </template>
          <KanbanCard
            v-for="v in (isLoading ? [] : cv.visible).map(cardView)"
            :key="v.task.id"
            :card-id="v.task.id"
            :class="styles.card"
            :surface="look === 'ink' ? 'tinted' : 'raised'"
            :lifted="v.lifted"
            :quiet="v.done"
            :blocked="!!v.task.blocked && !v.done"
            :actions-label="t('data.taskBoard.quickActions', { number: v.task.number ?? '' })"
            data-avatar-spread=""
            role="listitem"
            :tabindex="v.tab"
            :aria-labelledby="v.titleId"
            :aria-describedby="`${uid}-help`"
            @keydown="(e: KeyboardEvent) => onCardKeydown(e, v.task.id)"
            @focus="(e: FocusEvent) => onCardFocus(e, v.task.id)"
            @blur="(e: FocusEvent) => onCardBlur(e, v.task.id)"
            @click="(e: MouseEvent) => onCardClick(e, v.task.id)"
          >
            <template v-if="look !== 'pipeline' && v.task.cover" #cover>
              <Image :src="v.task.cover.src" :alt="v.task.cover.alt ?? ''" draggable="false" loading="eager" />
            </template>
            <div :class="styles.body">
              <div :class="styles.meta1">
                <span :class="styles.meta">
                  <template v-if="v.done">
                    <StatusIcon status="done" :class="styles.okCheck" aria-hidden="true" />
                    <span :class="styles.cid">#{{ v.task.number }}</span>
                  </template>
                  <template v-else>
                    <span :class="styles.cid">#{{ v.task.number }}</span>
                    <template v-if="v.task.priority">
                      <i :class="styles.dot" aria-hidden="true" />
                      <span
                        :class="[styles.pr, priorityClass(v.task.priority)]"
                        role="img"
                        :aria-label="t('data.taskBoard.priorityLabel', { priority: prLabel(v.task.priority) })"
                        ><PriorityBars :priority="v.task.priority"
                      /></span>
                    </template>
                    <template v-if="look === 'ink' && v.task.tag">
                      <i :class="styles.dot" aria-hidden="true" />
                      <span :class="styles.metaTag">{{ v.task.tag }}</span>
                    </template>
                  </template>
                  <template v-if="v.doneLabel">
                    <i :class="styles.dot" aria-hidden="true" />
                    <span :class="styles.due">{{ v.doneLabel }}</span>
                  </template>
                  <template v-if="v.due">
                    <i :class="styles.dot" aria-hidden="true" />
                    <span :class="[styles.due, v.due.tone === 'late' && styles.dueLate, v.due.tone === 'soon' && styles.dueSoon]"
                      ><span aria-hidden="true">{{ v.due.text }}</span><VisuallyHidden>{{ v.due.label }}</VisuallyHidden></span
                    >
                  </template>
                </span>
                <span v-if="look !== 'ink' || v.done" :class="styles.metaEnd">
                  <Faces v-if="v.done" :people="v.people" :size="20" spread :label="facesLabel(v.who)" 
                    ><template #icon><IconBase :icon="iconFeedUser" :size="13" :stroke-width="1.6" /></template
                  ></Faces>
                  <span v-else-if="look === 'pipeline' && v.sub" :class="styles.fraction"
                    ><Tick :id="`${v.task.id}-s`">{{ v.sub.done }}</Tick><Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" :class="styles.of">/{{ v.sub.total }}</Text><VisuallyHidden>{{ ' ' + t('data.taskBoard.subtasks') }}</VisuallyHidden></span
                  >
                  <span v-else-if="look === 'refined' && (v.task.comments || v.task.links)" :class="styles.counts">
                    <span v-if="v.task.comments" :class="styles.ct"
                      ><IconBase :icon="iconKanbanChatSm" :size="14" :stroke-width="1.6" /><Tick :id="`${v.task.id}-c`">{{
                        v.task.comments
                      }}</Tick
                      ><VisuallyHidden>{{ ' ' + t('data.taskBoard.comments') }}</VisuallyHidden></span
                    >
                    <span v-if="v.task.links" :class="styles.ct"
                      ><IconBase :icon="iconKanbanLinkSm" :size="14" :stroke-width="1.6" /><Tick :id="`${v.task.id}-l`">{{
                        v.task.links
                      }}</Tick
                      ><VisuallyHidden>{{ ' ' + t('data.taskBoard.links') }}</VisuallyHidden></span
                    >
                  </span>
                </span>
              </div>
              <div v-if="look === 'pipeline'" :class="styles.mid">
                <p :id="v.titleId" :class="styles.title">{{ v.task.title }}</p>
                <Image v-if="v.task.cover" :class="styles.thumbImg" :src="v.task.cover.src" alt="" draggable="false" loading="eager" />
              </div>
              <p v-else :id="v.titleId" :class="styles.title">{{ v.task.title }}</p>
              <p v-if="v.task.blocked && !v.done" :class="styles.why">
                <Badge appearance="soft" pill size="2xs" intent="warning" :label="t('data.taskBoard.blocked')" :class="styles.blk" />
                <span>{{ v.task.blocked }}</span>
              </p>
              <p v-else-if="look === 'ink' && v.task.description && !v.done" :class="styles.desc">{{ v.task.description }}</p>
              <div v-if="!v.done" :class="styles.foot">
                <template v-if="look === 'ink'">
                  <SubtaskRing v-if="v.sub" :id="v.task.id" :done="v.sub.done" :total="v.sub.total" :sr-label="t('data.taskBoard.subtasks')" />
                </template>
                <span v-else-if="v.task.tag || v.task.kind" :class="styles.tags">
                  <Badge v-if="v.task.tag" appearance="soft" pill size="xs" intent="neutral" :label="v.task.tag" />
                  <Badge v-if="v.task.kind" appearance="soft" pill size="xs" intent="neutral" :label="v.task.kind" />
                </span>
                <span v-if="look === 'ink' && (v.task.comments || v.task.links)" :class="styles.counts">
                  <span v-if="v.task.comments" :class="styles.ct"
                    ><IconBase :icon="iconKanbanChatSm" :size="14" :stroke-width="1.6" /><Tick :id="`${v.task.id}-c`">{{
                      v.task.comments
                    }}</Tick
                    ><VisuallyHidden>{{ ' ' + t('data.taskBoard.comments') }}</VisuallyHidden></span
                  >
                  <span v-if="v.task.links" :class="styles.ct"
                    ><IconBase :icon="iconKanbanLinkSm" :size="14" :stroke-width="1.6" /><Tick :id="`${v.task.id}-l`">{{
                      v.task.links
                    }}</Tick
                    ><VisuallyHidden>{{ ' ' + t('data.taskBoard.links') }}</VisuallyHidden></span
                  >
                </span>
                <span :class="styles.footEnd">
                  <span v-if="look === 'refined' && v.sub" :class="styles.fraction"
                    ><Tick :id="`${v.task.id}-s`">{{ v.sub.done }}</Tick><Text as="span" size="inherit" weight="medium" leading="inherit" tone="inherit" family="inherit" :class="styles.of">/{{ v.sub.total }}</Text><VisuallyHidden>{{ ' ' + t('data.taskBoard.subtasks') }}</VisuallyHidden></span
                  >
                  <span v-if="look === 'pipeline' && v.task.comments" :class="styles.counts"
                    ><span :class="styles.ct"
                      ><IconBase :icon="iconKanbanChatSm" :size="14" :stroke-width="1.6" /><Tick :id="`${v.task.id}-c`">{{
                        v.task.comments
                      }}</Tick
                      ><VisuallyHidden>{{ ' ' + t('data.taskBoard.comments') }}</VisuallyHidden></span
                    ></span
                  >
                  <Faces :people="v.people" :size="20" spread :label="facesLabel(v.who)" 
                    ><template #icon><IconBase :icon="iconFeedUser" :size="13" :stroke-width="1.6" /></template
                  ></Faces>
                </span>
              </div>
            </div>
            <template #actions>
              <IconButton
                v-if="model.me"
                shape="round"
                :size="24"
                :icon="v.mine ? iconUserCheck : iconUserAdd"
                data-kanban-optional=""
                :aria-pressed="v.mine"
                :aria-label="t('data.taskBoard.assignMe')"
                :tabindex="v.tab"
                @click="toggleMe(v.task.id)"
              />
              <span :class="styles.quickSlot" data-kanban-optional="">
                <KanbanMenu
                  :open="menu === `due:${v.task.id}`"
                  :label="t('data.taskBoard.dueDateFor', { title: v.task.title })"
                  :heading="t('data.taskBoard.due')"
                  align="end"
                  :items="menu === `due:${v.task.id}` ? dueMenu(v.task.id) : []"
                  @open-change="(o: boolean) => onMenuChange(`due:${v.task.id}`, o)"
                >
                  <template #trigger>
                    <IconButton
                      shape="round"
                      :size="24"
                      :icon="iconCalendar03"
                      data-kanban-optional=""
                      :aria-label="t('data.taskBoard.dueDate')"
                      :tabindex="v.tab"
                      @click="toggleMenu(`due:${v.task.id}`)"
                    />
                  </template>
                </KanbanMenu>
              </span>
              <KanbanMenu
                :open="menu === `card:${v.task.id}`"
                :label="t('data.taskBoard.actionsFor', { title: v.task.title })"
                :heading="`#${v.task.number ?? ''}`"
                align="end"
                :items="menu === `card:${v.task.id}` ? cardMenu(v.task.id, v.col) : []"
                @open-change="(o: boolean) => onMenuChange(`card:${v.task.id}`, o)"
              >
                <template #trigger>
                  <IconButton
                    shape="round"
                    :size="24"
                    :icon="iconMoreHorizontal"
                    :aria-label="t('data.taskBoard.actionsFor', { title: v.task.title })"
                    :tabindex="v.tab"
                    @click="toggleMenu(`card:${v.task.id}`)"
                  />
                </template>
              </KanbanMenu>
            </template>
            <template v-if="look !== 'ink' && v.sub && !v.done" #edge>
              <span :class="styles.edge" :data-tb-pg="v.task.id"><i v-for="n in v.sub.total" :key="n" :data-on="n <= v.sub.done ? '' : undefined" /></span>
            </template>
          </KanbanCard>
        </KanbanColumn>
      </div>
    </div>

    <KanbanKeyHint
      v-if="S.lifted"
      :column="t('data.taskBoard.hintColumn')"
      :reorder="t('data.taskBoard.hintReorder')"
      :drop="t('data.taskBoard.hintDrop')"
      :cancel="t('data.taskBoard.hintCancel')"
      :key-space="t('data.taskBoard.keySpace')"
      :key-esc="t('data.taskBoard.keyEsc')"
    />
    <VisuallyHidden :id="`${uid}-help`" as="p">{{ t('data.taskBoard.help') }}</VisuallyHidden>
    <VisuallyHidden live="assertive" :role="null">{{ live }}</VisuallyHidden>
  </div>
</template>
