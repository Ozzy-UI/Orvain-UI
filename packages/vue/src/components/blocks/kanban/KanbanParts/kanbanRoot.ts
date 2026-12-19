import styles from '@orvain/styles/components/blocks/kanban/KanbanParts/KanbanParts.module.css';

/** The class that carries the board's size vars (`--kb-col`, `--kb-card-cover`, `--kb-face`, `--kb-face-menu`, `--kb-menu-min`, `--kb-edge`). Put it on the board's root. */
export const kanbanRootClass = styles.root!;
/** The class of the row that holds the filter buttons (wraps; scrolls sideways on a phone). */
export const kanbanFilterRowClass = styles.filterRow!;
