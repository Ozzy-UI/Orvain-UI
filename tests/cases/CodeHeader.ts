/** Shared test-case titles for packages/{react,vue}/src/__tests__/CodeHeader.test.* (the bar on top of a code view). */
export const codeHeader = {
  name: 'CodeHeader',
  parts: 'shows the file name and icon, a soft language badge and the diff stat',
  copy: 'a Copy button copies the text, then reads Copied; without `copy` there is no button',
  views: 'two or more views draw a switch that reports the picked view; one view draws none',
} as const;
