import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

/** The class that carries the board's size vars (`--kb-col`, `--kb-card-cover`, `--kb-face`, `--kb-face-menu`, `--kb-menu-min`, `--kb-edge`). Put it on the board's root. */
export const kanbanRootClass = styles.root!;

/** KanbanBoardRoot: a `div` that carries the size vars, for a board that has no root of its own to put the class on. */
export const KanbanBoardRoot = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function KanbanBoardRoot({ className, ...rest }, ref) {
  return <div ref={ref} className={clsx(kanbanRootClass, className)} {...rest} />;
});
