/** Shared test-case titles for packages/{react,vue}/src/__tests__/InlineCode.test.* (the code chip inside a sentence). */
export const inlineCode = {
  name: 'InlineCode',
  renders: 'renders a <code> chip with its text and no size class by default',
  sizes: 'xs, sm and md add their size class',
  passThrough: 'keeps the class and attributes it is given',
} as const;
