/** Shared test-case titles for packages/{react,vue}/src/__tests__/MessageComposer.test.*. */
export const textArea2 = {
  name: 'MessageComposer',
  submitOnEnter: 'submitOnEnter={false} keeps Enter for a new line and does not submit',
  mentionsShared: 'mentions still tint @Name through the shared token mirror (aria-hidden)',
} as const;
