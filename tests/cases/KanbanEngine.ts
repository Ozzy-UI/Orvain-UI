/** Shared test-case titles for packages/{react,vue}/src/__tests__/KanbanEngine.test.* (Kanban Card, Kanban Column, Kanban Add Row). */
export const kanbanEngine = {
  name: 'Kanban engine parts',
  cardSurface: 'KanbanCard draws its content on a card, takes the surface class (one corner) and carries the id the drag code moves',
  cardPadded: 'KanbanCard pads its content in a body only when asked',
  cardStates: 'KanbanCard marks the quiet, lifted, blocked and draft states on the element',
  cardActions: 'KanbanCard puts the quick actions in a named group with a touch grip, at the top or the bottom, and draws no group without actions',
  cardSlots: 'KanbanCard draws the cover first and the edge last, hidden from screen readers',
  cardForm: 'KanbanCard can be a form that submits',
  columnHeading: 'KanbanColumn is a section named by its heading, with the glyph, the count and the header actions',
  columnList: 'KanbanColumn lists its cards in a named list that carries the column id and status for the drag code',
  columnEmpty: 'KanbanColumn shows the empty line and its action only when asked',
  columnLooks: 'KanbanColumn takes its look class, draws the count as a soft badge and one dot between the empty line and its action',
  columnSlots: 'KanbanColumn draws the summary and the top above the list and the footer under it',
  addRow: 'KanbanAddRow is a button with the words, the column id, a click and a centred option',
  dragClasses: 'the drag class names come from the card and the column sheets',
} as const;
