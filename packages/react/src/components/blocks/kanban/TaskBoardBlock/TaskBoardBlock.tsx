import { TaskBoard, type TaskBoardOptions } from '../TaskBoard';

export type TaskBoardBlockProps = TaskBoardOptions;

/**
 * Task board: a grey frame of white cards under one filter bar (priority, assignee, tag); on a phone the columns become a label-on-active switch.
 *
 * Tasks are data in (`tasks`, `columns`, `people`) and changes out (`onMove`,
 * `onAdd`, `onUpdate`, `onFilterChange`). Drag a card with the mouse or by
 * its grip on touch; from the keyboard Space picks it up, the arrows move it,
 * Space drops and Escape cancels; its ⋯ menu has Move to as well.
 */
export function TaskBoardBlock(props: TaskBoardBlockProps) {
  return <TaskBoard {...props} look="refined" />;
}
