/** Case titles shared by the React and Vue BlockBodyState tests. */
export const blockBodyState = {
  loading: 'loading shows the skeleton list with the asked rows',
  empty: 'empty shows the block copy and its picture',
  error: 'error shows the shared "Couldn\'t load" with a Retry pill that runs onRetry',
  errorCopy: 'error takes its own title and text, and has no pill when not retryable',
} as const;
