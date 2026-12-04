import { defineComponent, h, type PropType, type VNode, type VNodeChild } from 'vue';
import { clsx } from 'clsx';
import {
  TASK_BOARD_PRIORITY_BARS,
  type TaskBoardPerson,
  type TaskBoardPriority,
  type TaskBoardStatus,
} from '@orvain/utils';
import { iconTaskStatusDoing, iconTaskStatusDone, iconTaskStatusReview, iconTaskStatusTodo, type IconDefinition } from '@orvain/icons';
import Avatar from '../../../Avatar/Avatar.vue';
import type { AvatarProps } from '../../../Avatar';
import IconBase from '../../../Icon/IconBase.vue';
import ProgressRing from '../../../ProgressRing/ProgressRing.vue';
import { VisuallyHidden } from '../../../VisuallyHidden';
import type { PersonaId } from '../../../Avatar/personas';
import AvatarGroup from '../../../AvatarGroup/AvatarGroup.vue';
import type { AvatarGroupItem, AvatarGroupSize } from '../../../AvatarGroup';
import styles from '@orvain/styles/components/blocks/kanban/TaskBoard/TaskBoard.module.css';

const STATUS_ICONS: Record<TaskBoardStatus, IconDefinition> = {
  todo: iconTaskStatusTodo,
  doing: iconTaskStatusDoing,
  review: iconTaskStatusReview,
  done: iconTaskStatusDone,
};

/** Column status: dashed (to do), half (in progress), three-quarter (in review), filled check (done). */
export const StatusGlyph = defineComponent({
  name: 'TaskBoardStatusGlyph',
  props: { status: { type: String as PropType<TaskBoardStatus>, required: true } },
  setup(props) {
    return () => {
      const s = props.status;
      // The colour comes from the status class (`--tb-status-ink`); the done check is repainted by the stylesheet.
      return h(IconBase, {
        icon: STATUS_ICONS[s],
        size: 16,
        strokeWidth: s === 'done' ? 1.6 : 1.5,
        color: 'var(--tb-status-ink)',
        class: clsx(styles.status, s === 'done' && styles.statusDone, s === 'doing' && styles.statusDoing, s === 'review' && styles.statusReview),
      });
    };
  },
});

/** Three rising bars, lit by priority; `null` draws them hollow. */
export const PriorityBars = defineComponent({
  name: 'TaskBoardPriorityBars',
  props: {
    priority: { type: String as PropType<TaskBoardPriority | null>, default: null },
    extraClass: { type: String, default: undefined },
  },
  setup(props) {
    return () => {
      const p = props.priority;
      const lit = p ? TASK_BOARD_PRIORITY_BARS[p] : 3;
      const off = (n: number) => (p && lit < n ? { 'data-off': '' } : {});
      return h('svg', { class: clsx(styles.bars, !p && styles.barsNone, props.extraClass), viewBox: '0 0 14 14', 'aria-hidden': 'true' }, [
        h('rect', { x: 1.4, y: 8, width: 2.6, height: 4.6, rx: 1 }),
        h('rect', { x: 5.7, y: 5, width: 2.6, height: 7.6, rx: 1, ...off(2) }),
        h('rect', { x: 10, y: 1.8, width: 2.6, height: 10.8, rx: 1, ...off(3) }),
      ]);
    };
  },
});
export const priorityClass = (p: TaskBoardPriority | null | undefined) =>
  p === 'urgent' ? styles.prUrgent : p === 'high' ? styles.prHigh : undefined;

/** A person as an Avatar item: their photo (or persona), else their initials. */
export const faceProps = (p: TaskBoardPerson): AvatarProps => ({
  variant: p.src || p.persona ? 'image' : 'text',
  name: p.name,
  alt: '',
  ...(p.src ? { src: p.src } : {}),
  ...(p.persona ? { persona: p.persona as PersonaId } : {}),
});

/** One face (Avatar): 20 in a menu, 28 on a filter button. */
export const Face = defineComponent({
  name: 'TaskBoardFace',
  props: {
    person: { type: Object as PropType<TaskBoardPerson | undefined>, default: undefined },
    size: { type: Number as PropType<20 | 24 | 28>, default: 24 },
    extraClass: { type: String, default: undefined },
  },
  setup(props) {
    return () => {
      const p = props.person;
      if (!p) return null;
      return h(Avatar, { size: props.size, ...faceProps(p), class: clsx(styles.face, props.extraClass) });
    };
  },
});

/** Overlapping faces (AvatarGroup, tight) with a "+n" when there are more than `max`. */
export const Faces = defineComponent({
  name: 'TaskBoardFaces',
  props: {
    people: { type: Array as PropType<(TaskBoardPerson | undefined)[]>, required: true },
    max: { type: Number, default: 3 },
    /** The faces' size on the Avatar ladder: 24 on a card, 20 in a corner, 28 for the team. */
    size: { type: Number as PropType<AvatarGroupSize>, default: 24 },
    /** The stack opens a little while its card is hovered or holds focus. */
    spread: { type: Boolean, default: false },
    label: { type: String, required: true },
    pop: { type: String as PropType<string | null>, default: null },
    extraClass: { type: String, default: undefined },
  },
  setup(props, { slots }) {
    return () => {
      const list = props.people.filter(Boolean) as TaskBoardPerson[];
      const attrs = { class: clsx(styles.faces, props.extraClass), role: 'img', 'aria-label': props.label };
      if (!list.length) return h('span', attrs, [h('span', { class: styles.nobody }, slots.icon?.())]);
      return h(AvatarGroup, {
        ...attrs,
        variant: 'tight',
        size: props.size,
        spreadOnHover: props.spread,
        max: list.length > props.max ? props.max - 1 : props.max,
        total: list.length,
        avatars: list.map((p): AvatarGroupItem => ({ ...faceProps(p), ...(p.id === props.pop ? { class: styles.pop } : {}) }) as AvatarGroupItem),
      });
    };
  },
});

/** A number that ticks up when it changes. */
export const Tick = defineComponent({
  name: 'TaskBoardTick',
  props: { id: { type: String, required: true } },
  setup(props, { slots }) {
    return () => h('span', { class: styles.tickWrap }, [h('span', { class: styles.tick, 'data-tb-tk': props.id }, slots.default?.())]);
  },
});

/** Subtask progress as a ring (ink), drawn with the shared ProgressRing. */
export const SubtaskRing = defineComponent({
  name: 'TaskBoardSubtaskRing',
  props: {
    id: { type: String, required: true },
    done: { type: Number, required: true },
    total: { type: Number, required: true },
    srLabel: { type: String, required: true },
  },
  setup(props) {
    return () => {
      const C = 2 * Math.PI * 6;
      return h('span', { class: styles.ring, 'data-tb-ring': props.id, 'data-c': C, 'data-f': props.done / props.total }, [
        h(ProgressRing, { value: props.done, max: props.total, size: 16, radius: 6, strokeWidth: 2 }),
        h('span', { class: styles.ringNum }, [h(Tick, { id: `${props.id}-s` }, () => props.done), h('span', { class: styles.of }, `/${props.total}`)]),
        h(VisuallyHidden, null, () => ` ${props.srLabel}`),
      ]);
    };
  },
});

/** Renders a vnode (or a function returning one) handed over as data. */
export const Render = defineComponent({
  name: 'TaskBoardRender',
  props: { node: { type: [Object, Function, String, Number, Array] as PropType<VNodeChild | (() => VNodeChild)>, default: null } },
  setup(props) {
    return () => {
      const n = props.node;
      return (typeof n === 'function' ? (n as () => VNodeChild)() : n) as VNode;
    };
  },
});
