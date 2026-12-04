/** Shared test-case titles for packages/{react,vue}/src/__tests__/SharedItemsWave2b.test.* (the shared items the table, context menu and data blocks draw with). */
export const sharedItemsWave2b = {
  name: 'Shared items (tables, context menus, data)',
  ring: 'ProgressRing: a track and a round-capped arc, offset by the part still to go',
  ringComplete: 'ProgressRing: marks the arc complete at the full value, and an empty max shows an empty ring',
  ringWidths: 'ProgressRing: the track takes its own width, and the radius defaults to the box less the stroke',
  ringFraction: 'progressRingFraction: value over max, clamped to 0 and 1, 0 when max is 0',
} as const;
