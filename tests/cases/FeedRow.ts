/** Shared test-case titles for packages/{react,vue}/src/__tests__/FeedRow.test.* (Feed Row). */
export const feedRow = {
  name: 'Feed Row',
  anatomy: 'FeedRow draws the face, the sentence, the second line, the quote and the time with a still dot',
  unread: 'FeedRow marks an unread row and sets its first line in ink',
  meta: 'FeedRow puts the time and the dot in the first line, or in the corner with a gutter for the text',
  dotButton: 'FeedRow makes the dot a named button that is not a tab stop and reports a press',
  file: 'FeedRow shows the file as a File Tile: still by default, a button outside the tab order when pressing is handled',
  actions: 'FeedRow puts its actions in a named tray at the corner, in the gutter or in the middle, and can pin it',
  looks: 'FeedRow takes its look, selected and compact classes, passes role and tabindex to the row and folds two faces',
} as const;
